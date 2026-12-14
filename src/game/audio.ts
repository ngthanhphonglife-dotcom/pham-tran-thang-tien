import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

export type BgmTrackId = 'dawn' | 'prologue' | 'village';
export type AmbienceTrackId = 'valley' | 'bamboo';
export type HeroAudioId = 'diep_van_sinh' | 'to_mien' | 'lam_thanh_dao' | 'tham_mac';

const BGM_URLS: Record<BgmTrackId, string> = {
  dawn: './audio/bgm_dawn_village.m4a',
  prologue: './audio/bgm_prologue_story.m4a',
  village: './audio/bgm_thanh_khe.m4a',
};

const AMB_URLS: Record<AmbienceTrackId, string> = {
  valley: './audio/amb_valley_morning.m4a',
  bamboo: './audio/amb_bamboo_grove.m4a',
};

interface ActiveLoop {
  id: string;
  source: AudioBufferSourceNode;
  gain: GainNode;
}

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmBus: GainNode | null = null;
  private ambBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;

  private bufferCache = new Map<string, AudioBuffer>();
  private loadingPromises = new Map<string, Promise<AudioBuffer | null>>();

  private activeBgm: ActiveLoop | null = null;
  private activeAmb: ActiveLoop | null = null;
  private desiredBgm: BgmTrackId | null = null;
  private desiredAmb: AmbienceTrackId | null = null;

  private musicEnabled = true;
  private sfxEnabled = true;
  private unlocked = false;
  private unlockBound = false;
  private lastTypeTick = 0;

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      const ctx = new Ctx();
      const master = ctx.createGain();
      const bgmBus = ctx.createGain();
      const ambBus = ctx.createGain();
      const sfxBus = ctx.createGain();

      master.gain.value = 1.0;
      bgmBus.gain.value = this.musicEnabled ? 0.44 : 0.0;
      ambBus.gain.value = this.musicEnabled ? 0.52 : 0.0;
      sfxBus.gain.value = this.sfxEnabled ? 0.85 : 0.0;

      bgmBus.connect(master);
      ambBus.connect(master);
      sfxBus.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.bgmBus = bgmBus;
      this.ambBus = ambBus;
      this.sfxBus = sfxBus;
      this.createNoiseBuffer(ctx);
      this.bindLifecycle();
      return ctx;
    } catch {
      return null;
    }
  }

  private createNoiseBuffer(ctx: AudioContext): void {
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = Math.random() * 2 - 1;
    }
    this.noiseBuf = buf;
  }

  private bindLifecycle(): void {
    if (this.unlockBound) return;
    this.unlockBound = true;

    const handleUnlock = () => {
      this.unlock();
    };
    window.addEventListener('pointerdown', handleUnlock, { capture: true, passive: true });
    window.addEventListener('touchstart', handleUnlock, { capture: true, passive: true });
    window.addEventListener('click', handleUnlock, { capture: true, passive: true });
    window.addEventListener('keydown', handleUnlock, { capture: true, passive: true });

    // Cleanly pause audio when iOS app goes to background and resume on foreground
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) {
        if (this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      } else if (this.unlocked) {
        this.ctx.resume().catch(() => {});
      }
    });
  }

  /**
   * Call once on app boot to bind iOS unlock listeners & pre-fetch initial dawn soundtrack.
   */
  init(musicOn: boolean, sfxOn: boolean): void {
    this.musicEnabled = musicOn;
    this.sfxEnabled = sfxOn;
    this.bindLifecycle();
    // Try immediate unlock (succeeds on permissive webviews; otherwise unlocks on first touch)
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running') {
      this.unlocked = true;
    }
    // Preload dawn & valley right away so first tap starts music instantaneously
    void this.loadBuffer(BGM_URLS.dawn);
    void this.loadBuffer(AMB_URLS.valley);
  }

  /**
   * Must be called inside/on any user gesture to unlock iOS WKWebView AudioContext cleanly.
   */
  unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state !== 'running') {
      ctx.resume().then(() => {
        this.onUnlocked(ctx);
      }).catch(() => {});
    } else {
      this.onUnlocked(ctx);
    }

    // Play a 1-sample silent buffer — classic iOS WebKit audio hardware unlock
    if (!this.unlocked) {
      try {
        const silent = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silent;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // ignore
      }
    }
  }

  private onUnlocked(ctx: AudioContext): void {
    if (this.unlocked && ctx.state === 'running') {
      // Ensure desired tracks are running if music is enabled
      if (this.musicEnabled) {
        if (this.desiredBgm && (!this.activeBgm || this.activeBgm.id !== this.desiredBgm)) {
          void this.startBgmLoop(this.desiredBgm);
        }
        if (this.desiredAmb && (!this.activeAmb || this.activeAmb.id !== this.desiredAmb)) {
          void this.startAmbLoop(this.desiredAmb);
        }
      }
      return;
    }
    if (ctx.state !== 'running') return;
    this.unlocked = true;
    this.syncBusGains(0.25);
    if (this.musicEnabled) {
      if (this.desiredBgm) void this.startBgmLoop(this.desiredBgm);
      if (this.desiredAmb) void this.startAmbLoop(this.desiredAmb);
    }
  }

  private syncBusGains(rampSec = 0.25): void {
    const ctx = this.ctx;
    if (!ctx || !this.bgmBus || !this.ambBus || !this.sfxBus) return;
    const now = ctx.currentTime;
    const bgmTarget = this.musicEnabled ? 0.44 : 0.0;
    const ambTarget = this.musicEnabled ? 0.52 : 0.0;
    const sfxTarget = this.sfxEnabled ? 0.85 : 0.0;

    this.bgmBus.gain.cancelScheduledValues(now);
    this.bgmBus.gain.setValueAtTime(this.bgmBus.gain.value, now);
    this.bgmBus.gain.linearRampToValueAtTime(bgmTarget, now + rampSec);

    this.ambBus.gain.cancelScheduledValues(now);
    this.ambBus.gain.setValueAtTime(this.ambBus.gain.value, now);
    this.ambBus.gain.linearRampToValueAtTime(ambTarget, now + rampSec);

    this.sfxBus.gain.cancelScheduledValues(now);
    this.sfxBus.gain.setValueAtTime(this.sfxBus.gain.value, now);
    this.sfxBus.gain.linearRampToValueAtTime(sfxTarget, now + 0.08);
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    this.syncBusGains(0.3);
    if (enabled) {
      this.unlock();
      if (this.desiredBgm && (!this.activeBgm || this.activeBgm.id !== this.desiredBgm)) {
        void this.startBgmLoop(this.desiredBgm);
      }
      if (this.desiredAmb && (!this.activeAmb || this.activeAmb.id !== this.desiredAmb)) {
        void this.startAmbLoop(this.desiredAmb);
      }
    }
  }

  setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    this.syncBusGains(0.08);
    if (enabled) this.unlock();
  }

  isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  /**
   * Smoothly transitions BGM and environmental ambience for the active screen / story scene.
   */
  setSceneAudio(bgm: BgmTrackId, amb: AmbienceTrackId): void {
    const bgmChanged = this.desiredBgm !== bgm;
    const ambChanged = this.desiredAmb !== amb;
    this.desiredBgm = bgm;
    this.desiredAmb = amb;

    // Warm buffer cache asynchronously
    void this.loadBuffer(BGM_URLS[bgm]);
    void this.loadBuffer(AMB_URLS[amb]);

    if (!this.musicEnabled) return;
    if (this.ctx && this.ctx.state === 'running') {
      this.unlocked = true;
      if (bgmChanged || !this.activeBgm) void this.startBgmLoop(bgm);
      if (ambChanged || !this.activeAmb) void this.startAmbLoop(amb);
    }
  }

  private async loadBuffer(url: string): Promise<AudioBuffer | null> {
    const cached = this.bufferCache.get(url);
    if (cached) return cached;
    const inflight = this.loadingPromises.get(url);
    if (inflight) return inflight;

    const p = (async () => {
      try {
        const ctx = this.ensureContext();
        if (!ctx) return null;
        const resp = await fetch(url);
        if (!resp.ok) return null;
        const arr = await resp.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        this.bufferCache.set(url, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.loadingPromises.delete(url);
      }
    })();

    this.loadingPromises.set(url, p);
    return p;
  }

  private async startBgmLoop(id: BgmTrackId): Promise<void> {
    if (this.activeBgm && this.activeBgm.id === id) return;
    const buf = await this.loadBuffer(BGM_URLS[id]);
    if (!buf || this.desiredBgm !== id || !this.ctx || !this.bgmBus || this.ctx.state !== 'running') return;
    if (this.activeBgm && this.activeBgm.id === id) return;

    const now = this.ctx.currentTime;
    const fadeSec = 0.85;

    if (this.activeBgm) {
      const old = this.activeBgm;
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setValueAtTime(old.gain.gain.value, now);
      old.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      window.setTimeout(() => {
        try {
          old.source.stop();
          old.source.disconnect();
          old.gain.disconnect();
        } catch {
          // ignore
        }
      }, fadeSec * 1000 + 80);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(1.0, now + fadeSec);
    src.connect(gain);
    gain.connect(this.bgmBus);
    src.start(now);

    this.activeBgm = { id, source: src, gain };
  }

  private async startAmbLoop(id: AmbienceTrackId): Promise<void> {
    if (this.activeAmb && this.activeAmb.id === id) return;
    const buf = await this.loadBuffer(AMB_URLS[id]);
    if (!buf || this.desiredAmb !== id || !this.ctx || !this.ambBus || this.ctx.state !== 'running') return;
    if (this.activeAmb && this.activeAmb.id === id) return;

    const now = this.ctx.currentTime;
    const fadeSec = 0.85;

    if (this.activeAmb) {
      const old = this.activeAmb;
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setValueAtTime(old.gain.gain.value, now);
      old.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      window.setTimeout(() => {
        try {
          old.source.stop();
          old.source.disconnect();
          old.gain.disconnect();
        } catch {
          // ignore
        }
      }, fadeSec * 1000 + 80);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(1.0, now + fadeSec);
    src.connect(gain);
    gain.connect(this.ambBus);
    src.start(now);

    this.activeAmb = { id, source: src, gain };
  }

  /* =========================================================
     CRAFTED MUSICAL & CHARACTER SFX (ZERO-LATENCY WEBAUDIO)
     ========================================================= */

  private readySfx(): { ctx: AudioContext; out: GainNode; now: number } | null {
    if (!this.sfxEnabled) return null;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return null;
    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
    }
    return { ctx, out: this.sfxBus, now: ctx.currentTime };
  }

  private playPluck(
    ctx: AudioContext,
    out: GainNode,
    freq: number,
    startTime: number,
    dur: number,
    vol: number,
    bright = 2400,
  ): void {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(bright, startTime);
    filt.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.3), startTime + dur * 0.75);
    filt.Q.value = 1.6;

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    const g2 = ctx.createGain();
    g2.gain.value = 0.22;

    osc1.connect(filt);
    osc2.connect(g2);
    g2.connect(filt);
    filt.connect(g);
    g.connect(out);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + dur + 0.02);
    osc2.stop(startTime + dur + 0.02);
  }

  private playChime(
    ctx: AudioContext,
    out: GainNode,
    freq: number,
    startTime: number,
    dur: number,
    vol: number,
  ): void {
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g1 = ctx.createGain();
    const g2 = ctx.createGain();

    o1.type = 'sine';
    o2.type = 'sine';
    o1.frequency.setValueAtTime(freq, startTime);
    o2.frequency.setValueAtTime(freq * 2.756, startTime);

    g1.gain.setValueAtTime(0.0001, startTime);
    g1.gain.linearRampToValueAtTime(vol, startTime + 0.006);
    g1.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    g2.gain.setValueAtTime(0.0001, startTime);
    g2.gain.linearRampToValueAtTime(vol * 0.28, startTime + 0.005);
    g2.gain.exponentialRampToValueAtTime(0.0001, startTime + dur * 0.42);

    o1.connect(g1);
    o2.connect(g2);
    g1.connect(out);
    g2.connect(out);

    o1.start(startTime);
    o2.start(startTime);
    o1.stop(startTime + dur + 0.02);
    o2.stop(startTime + dur * 0.45 + 0.02);
  }

  private playNoiseSweep(
    ctx: AudioContext,
    out: GainNode,
    startTime: number,
    dur: number,
    fStart: number,
    fMid: number,
    fEnd: number,
    vol: number,
    q = 2.4,
  ): void {
    if (!this.noiseBuf) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.Q.value = q;
    filt.frequency.setValueAtTime(fStart, startTime);
    filt.frequency.exponentialRampToValueAtTime(fMid, startTime + dur * 0.42);
    filt.frequency.exponentialRampToValueAtTime(fEnd, startTime + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + dur * 0.28);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    src.connect(filt);
    filt.connect(g);
    g.connect(out);
    src.start(startTime);
    src.stop(startTime + dur + 0.02);
  }

  /**
   * Signature character SFX matching each hero's personality & martial/magical specialty!
   */
  playHeroSfx(heroId: HeroAudioId, kind: 'select' | 'celebrate' | 'tap' = 'celebrate'): void {
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    const scale = kind === 'tap' ? 0.88 : 1.0;

    if (heroId === 'diep_van_sinh') {
      // Palm-fan breeze whoosh + sparkling emerald Mysterious Seed pentatonic shimmer
      this.playNoiseSweep(ctx, out, now, 0.26, 420, 1480, 480, 0.20 * scale, 2.0);
      const notes = [587.33, 739.99, 880.0, 1174.66]; // D5 F#5 A5 D6
      notes.forEach((hz, i) => {
        this.playChime(ctx, out, hz, now + 0.05 + i * 0.06, 0.55, 0.13 * scale);
      });
    } else if (heroId === 'to_mien') {
      // Resonant Guqin (Cổ Cầm) silk-string 4-note arpeggio
      const notes = [293.66, 369.99, 440.0, 587.33, 739.99]; // D4 F#4 A4 D5 F#5
      notes.forEach((hz, i) => {
        this.playPluck(ctx, out, hz, now + i * 0.068, 1.05, 0.18 * scale, 2800);
      });
    } else if (heroId === 'lam_thanh_dao') {
      // Playful jade herb-bell tinkle + cheerful lighthearted "hihi" double-chime bounce
      const notes = [659.25, 880.0, 987.77, 1318.51]; // E5 A5 B5 E6
      notes.forEach((hz, i) => {
        this.playChime(ctx, out, hz, now + i * 0.055, 0.48, 0.14 * scale);
      });
      this.playChime(ctx, out, 1479.98, now + 0.24, 0.55, 0.10 * scale);
    } else {
      // Thẩm Thanh Y: Crisp sword-sheath "shing!" + swift wind slice + noble martial bell
      this.playNoiseSweep(ctx, out, now, 0.22, 1600, 5200, 1800, 0.18 * scale, 4.5);
      this.playChime(ctx, out, 1760, now + 0.02, 0.34, 0.10 * scale);
      this.playPluck(ctx, out, 293.66, now + 0.06, 0.75, 0.16 * scale, 3400);
      this.playChime(ctx, out, 440.0, now + 0.08, 0.65, 0.13 * scale);
    }
  }

  /** Cozy carved-wood UI clack (VI|EN, Settings, Back, Skip, Close) */
  playUiWoodClick(): void {
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(640, now);
    o.frequency.exponentialRampToValueAtTime(340, now + 0.045);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    o.connect(g);
    g.connect(out);
    o.start(now);
    o.stop(now + 0.075);
  }

  /** Auspicious golden-jade confirmation chime (Start, Continue, Enter World, Enter Village) */
  playUiJadeConfirm(): void {
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    this.playChime(ctx, out, 587.33, now, 0.55, 0.16);
    this.playChime(ctx, out, 880.0, now + 0.085, 0.68, 0.17);
    this.playChime(ctx, out, 1174.66, now + 0.17, 0.85, 0.14);
  }

  /** Ascending lotus-bloom shimmer on Màn 1 loading bar (stage 1..4) */
  playLotusBloom(stage: number): void {
    const r = this.readySfx();
    if (!r || !this.unlocked) return;
    const { ctx, out, now } = r;
    const freqs = [587.33, 659.25, 739.99, 880.0];
    const hz = freqs[Math.max(0, Math.min(3, stage - 1))];
    this.playChime(ctx, out, hz, now, 0.52, 0.11);
    if (stage >= 4) {
      this.playChime(ctx, out, 1174.66, now + 0.09, 0.75, 0.13);
    }
  }

  /** Soft parchment scroll turn + delicate bamboo chime on Màn 4 transitions */
  playPrologueScroll(): void {
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    this.playNoiseSweep(ctx, out, now, 0.22, 600, 1900, 750, 0.12, 1.8);
    this.playChime(ctx, out, 739.99, now + 0.04, 0.5, 0.11);
    this.playChime(ctx, out, 1174.66, now + 0.11, 0.55, 0.09);
  }

  /** Subtle warm bamboo-brush tap while Màn 4 story dialogue types out */
  playTypewriterTick(): void {
    const r = this.readySfx();
    if (!r || !this.unlocked) return;
    const tMs = performance.now();
    if (tMs - this.lastTypeTick < 68) return;
    this.lastTypeTick = tMs;
    const { ctx, out, now } = r;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(760 + Math.random() * 140, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
    o.connect(g);
    g.connect(out);
    o.start(now);
    o.stop(now + 0.032);
  }

  /** Màn 5: Spirit Qi orb pickup sparkle */
  playQiPickup(): void {
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    const base = 659.25 + (Math.random() - 0.5) * 70;
    this.playChime(ctx, out, base, now, 0.35, 0.12);
    this.playChime(ctx, out, base * 1.5, now + 0.05, 0.42, 0.09);
  }

  /** Màn 5: Qinggong wind-dash whoosh */
  playDashWhoosh(): void {
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    this.playNoiseSweep(ctx, out, now, 0.24, 380, 1850, 460, 0.22, 1.9);
  }

  /** Màn 5: Meditation singing-bowl bell */
  playMeditateBell(active: boolean): void {
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    this.playChime(ctx, out, active ? 528.0 : 396.0, now, 1.15, 0.18);
  }

  /** Màn 5: Open village landmark/NPC scroll */
  playInteractChime(): void {
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    this.playPluck(ctx, out, 587.33, now, 0.48, 0.14, 2400);
    this.playChime(ctx, out, 880.0, now + 0.06, 0.45, 0.10);
  }

  /** Màn 5 Combat: Signature Normal & Ultimate SFX tailored to each of the 4 heroes! */
  playHeroAttack(heroId: HeroAudioId, isUltimate: boolean): void {
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    if (heroId === 'diep_van_sinh') {
      // Bamboo fan wind slash / swirling tempest
      this.playNoiseSweep(ctx, out, now, isUltimate ? 0.58 : 0.2, 520, isUltimate ? 2800 : 1950, 420, isUltimate ? 0.28 : 0.19, 2.2);
      this.playPluck(ctx, out, isUltimate ? 659.25 : 587.33, now + 0.02, 0.35, 0.14, 2600);
      if (isUltimate) {
        this.playChime(ctx, out, 880, now + 0.12, 0.55, 0.14);
        this.playNoiseSweep(ctx, out, now + 0.18, 0.45, 900, 3200, 500, 0.22, 1.8);
      }
    } else if (heroId === 'to_mien') {
      // Celestial Guqin chord wave / Nine-Heavens arpeggio
      const notes = isUltimate ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [587.33, 880.0];
      notes.forEach((hz, i) => {
        this.playPluck(ctx, out, hz, now + i * (isUltimate ? 0.055 : 0.03), isUltimate ? 0.85 : 0.42, isUltimate ? 0.15 : 0.14, 3400);
      });
      if (isUltimate) this.playChime(ctx, out, 1567.98, now + 0.24, 0.78, 0.14);
    } else if (heroId === 'lam_thanh_dao') {
      // Crisp jade spirit petal dart / blooming lotus healing nova
      this.playChime(ctx, out, 880, now, 0.32, 0.13);
      this.playChime(ctx, out, 1174.66, now + 0.04, 0.36, 0.11);
      if (isUltimate) {
        this.playChime(ctx, out, 587.33, now + 0.06, 0.9, 0.16);
        this.playChime(ctx, out, 1318.5, now + 0.14, 0.75, 0.14);
        this.playNoiseSweep(ctx, out, now + 0.05, 0.42, 1200, 3400, 900, 0.14, 2.4);
      }
    } else {
      // Thẩm Thanh Y: razor frost sword slash / myriad sword rain
      this.playNoiseSweep(ctx, out, now, isUltimate ? 0.48 : 0.18, 1200, 4200, 900, isUltimate ? 0.26 : 0.2, 3.0);
      this.playChime(ctx, out, isUltimate ? 1318.5 : 1046.5, now + 0.01, isUltimate ? 0.6 : 0.26, 0.16);
      if (isUltimate) {
        [1567.98, 1174.66, 1760, 1396.91].forEach((hz, i) => {
          this.playChime(ctx, out, hz, now + 0.09 + i * 0.075, 0.45, 0.13);
        });
      }
    }
  }

  /** Màn 5 Combat: Crisp impact thud + harmonic spark on hitting an enemy */
  playEnemyHit(isCrit = false): void {
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = isCrit ? 'sawtooth' : 'triangle';
    o.frequency.setValueAtTime(isCrit ? 320 : 210, now);
    o.frequency.exponentialRampToValueAtTime(68, now + 0.095);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(isCrit ? 0.2 : 0.15, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    o.connect(g);
    g.connect(out);
    o.start(now);
    o.stop(now + 0.12);
    if (isCrit) {
      this.playChime(ctx, out, 1174.66, now + 0.015, 0.32, 0.11);
    }
  }

  /** Màn 5 Combat: Spirit beast dissolution / grand Boss victory chord */
  playEnemyDefeat(isBoss = false): void {
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    if (isBoss) {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((hz, i) => {
        this.playChime(ctx, out, hz, now + i * 0.075, 0.95, 0.17);
      });
      this.playNoiseSweep(ctx, out, now, 0.5, 400, 2400, 600, 0.2, 1.5);
    } else {
      this.playChime(ctx, out, 659.25, now, 0.42, 0.14);
      this.playChime(ctx, out, 987.77, now + 0.07, 0.52, 0.14);
    }
  }

  /** Màn 5: 2nd Active Skill (Tâm Pháp Hộ Thể) crystalline barrier + resonance chime */
  playSpiritWard(): void {
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    this.playNoiseSweep(ctx, out, now, 0.34, 480, 2600, 720, 0.18, 2.0);
    this.playChime(ctx, out, 528.0, now, 0.72, 0.16);
    this.playChime(ctx, out, 792.0, now + 0.06, 0.68, 0.15);
    this.playChime(ctx, out, 1056.0, now + 0.12, 0.85, 0.13);
  }

  /** Màn 5: Heavenly Tribulation Lightning (Đột Phá Độ Kiếp) deep thunder crack + sacred bell! */
  playTribulationThunder(): void {
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    // Crackling lightning strike burst
    this.playNoiseSweep(ctx, out, now, 0.75, 2400, 180, 90, 0.34, 1.2);
    this.playNoiseSweep(ctx, out, now + 0.14, 0.65, 1800, 120, 70, 0.26, 1.1);
    // Deep heavenly rumble oscillator
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.85);
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.linearRampToValueAtTime(0.22, now + 0.02);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    sub.connect(sg);
    sg.connect(out);
    sub.start(now);
    sub.stop(now + 0.92);
    // Ascending celestial ascension chimes after lightning clears
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((hz, i) => {
      this.playChime(ctx, out, hz, now + 0.18 + i * 0.08, 1.1, 0.14);
    });
  }

  /** Backward-compatible gentle tone helper */
  playTone(
    enabled: boolean,
    freq: number,
    dur = 0.12,
    type: OscillatorType = 'sine',
    vol = 0.055,
  ): void {
    if (!enabled) return;
    const r = this.readySfx();
    if (!r) return;
    const { ctx, out, now } = r;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + dur);
  }
}

export const audioEngine = new GameAudioEngine();

export function playTone(
  enabled: boolean,
  freq: number,
  dur = 0.12,
  type: OscillatorType = 'sine',
  vol = 0.055,
): void {
  audioEngine.playTone(enabled, freq, dur, type, vol);
}

export function hapticLight(): void {
  Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
}

export function hapticSuccess(): void {
  Haptics.notification({ type: NotificationType.Success }).catch(() => {});
}

export function hapticWarning(): void {
  Haptics.notification({ type: NotificationType.Warning }).catch(() => {});
}
