import './style.css';
import { CHARACTERS, CharacterDef, REALMS, bi, fmt } from './game/data';
import { audioEngine, hapticLight, hapticSuccess, playTone, type HeroAudioId } from './game/audio';
import { SceneMode, WorldStage } from './game/titleStage';
import { VirtualJoystick } from './game/joystick';
import { INTERACTABLES, InteractableDef, WORLD_H, WORLD_W, ZONES } from './game/villageData';
import { VillageHudState } from './game/villageWorld';
import { LoadingScene } from './game/loadingScene';
import { TitleScene } from './game/titleScene';
import { SelectScene } from './game/selectScene';
import { PrologueScene } from './game/prologueScene';
import { Lang, UI_TEXT, getLang, setLang, t } from './game/i18n';

interface PlayerProfile {
  characterId: CharacterDef['id'];
  daoHieu: string;
  realm: number;
  qi: number;
  stones: number;
  stamina: number;
  music?: boolean;
  sound: boolean;
  haptics: boolean;
  posX?: number;
  posY?: number;
}

const PROFILE_KEY = 'pttt_phase1_profile';
const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

let profile: PlayerProfile | null = loadProfile();
let musicEnabled = profile ? (profile.music ?? true) : true;
let soundEnabled = profile ? profile.sound : true;
let hapticsEnabled = profile ? (profile.haptics ?? true) : true;
let selectedIdx = 0;
let prologueStep = 0;
let activeScreen: SceneMode = 'loading';
let stage: WorldStage;
let titleScene: TitleScene | null = null;
let selectScene: SelectScene | null = null;
let prologueScene: PrologueScene | null = null;
let prologueTypeTimer: number | null = null;
let prologueFullText = '';
let prologueTyping = false;
let joystick: VirtualJoystick;
let activeInteractable: InteractableDef | null = null;
let lastZoneId = '';
let lastNearbyId = '';
let posSaveAccum = 0;

function loadProfile(): PlayerProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PlayerProfile;
  } catch {
    return null;
  }
}

function saveProfile(): void {
  if (!profile) return;
  profile.music = musicEnabled;
  profile.sound = soundEnabled;
  profile.haptics = hapticsEnabled;
  const v = stage?.getVillage();
  if (v && activeScreen === 'hub') {
    const pos = v.getPosition();
    profile.posX = pos.x;
    profile.posY = pos.y;
  }
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

function tapHaptic(): void {
  if (hapticsEnabled) hapticLight();
}

function okHaptic(): void {
  if (hapticsEnabled) hapticSuccess();
}

function applyLanguage(): void {
  const lang = getLang();
  document.documentElement.lang = lang;

  // Highlight active lang buttons everywhere
  document.querySelectorAll<HTMLButtonElement>('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  // Loading Screen (Màn 1) — plaque uses hand-painted bilingual artwork (m1_ui_plaque_full.png)
  const enterBtn = $<HTMLButtonElement>('btn-loading-enter');
  if (!enterBtn.disabled) {
    $('loading-btn-label').textContent = t(UI_TEXT.tapToEnter);
  }

  // Title Screen (Màn 2) — plaque uses m1_ui_plaque_full.png; buttons are bilingual
  $('lbl-continue').textContent = t(UI_TEXT.btnContinue);
  $('lbl-start-new').textContent = t(UI_TEXT.btnStartNew);

  // Character Select (Màn 3)
  $('lbl-select-header').textContent = t(UI_TEXT.selectHeader);
  $('lbl-back-title').textContent = t(UI_TEXT.btnBackTitle);
  $('lbl-stat-linh').textContent = t(UI_TEXT.statLinh);
  $('lbl-stat-duoc').textContent = t(UI_TEXT.statDuoc);
  $('lbl-stat-vo').textContent = t(UI_TEXT.statVo);
  $('lbl-stat-cam').textContent = t(UI_TEXT.statCam);
  $('lbl-dao-hieu').textContent = t(UI_TEXT.daoHieuLabel);
  $<HTMLInputElement>('input-dao-hieu').placeholder = t(UI_TEXT.daoHieuPlaceholder);
  $('lbl-enter-world').textContent = t(UI_TEXT.btnEnterWorld);

  // Prologue
  $('lbl-skip-prologue').textContent = t(UI_TEXT.btnSkipPrologue);
  const proHint = document.querySelector<HTMLElement>('.prologue-hint');
  if (proHint) proHint.textContent = t(UI_TEXT.prologueHint);
  prologueScene?.setLang(getLang());

  // HUD & Modals
  $('lbl-minimap-title').textContent = t(UI_TEXT.minimapTitle);
  $('dash-label').textContent = t(UI_TEXT.dashLabel);
  $('btn-interact-cancel').textContent = t(UI_TEXT.btnLeave);
  $('lbl-settings-title').textContent = t(UI_TEXT.settingsTitle);
  $('lbl-setting-lang').textContent = t(UI_TEXT.settingLang);
  $('lbl-setting-music').textContent = t(UI_TEXT.settingMusic);
  $('lbl-setting-sound').textContent = t(UI_TEXT.settingSound);
  $('lbl-setting-haptics').textContent = t(UI_TEXT.settingHaptics);
  $('lbl-setting-switch').textContent = t(UI_TEXT.settingSwitchChar);
  $('btn-hub-title').textContent = t(UI_TEXT.btnChooseChar);
  $('btn-reset-save').textContent = t(UI_TEXT.btnResetSave);
  $('lbl-rotate-title').textContent = t(UI_TEXT.rotateTitle);
  $('lbl-rotate-desc').textContent = t(UI_TEXT.rotateDesc);
  $('btn-dismiss-rotate').textContent = t(UI_TEXT.btnDismissRotate);

  // Refresh dynamic screen contents
  lastZoneId = '';
  lastNearbyId = '';
  renderTitleScreen();
  if (activeScreen === 'select') selectCharacter(selectedIdx, false);
  if (activeScreen === 'prologue') renderPrologue(true);
  if (activeScreen === 'hub') {
    renderHub();
    stage?.getVillage()?.refreshLanguage();
  }
  if (activeInteractable) {
    openInteractModal(activeInteractable, false);
  }
}

function showScreen(screen: SceneMode): void {
  activeScreen = screen;
  $('screen-title').classList.toggle('active', screen === 'title');
  $('screen-select').classList.toggle('active', screen === 'select');
  $('screen-prologue').classList.toggle('active', screen === 'prologue');
  $('screen-hub').classList.toggle('active', screen === 'hub');
  stage.setMode(screen);
  joystick?.reset();

  if (screen === 'loading' || screen === 'title' || screen === 'select') {
    audioEngine.setSceneAudio('dawn', 'valley');
  } else if (screen === 'prologue') {
    audioEngine.setSceneAudio('prologue', prologueStep === 1 ? 'bamboo' : 'valley');
  } else if (screen === 'hub') {
    audioEngine.setSceneAudio('village', 'valley');
  }

  if (screen === 'title') {
    titleScene?.start();
    renderTitleScreen();
  } else {
    titleScene?.stop();
  }

  if (screen === 'select') {
    selectScene?.start();
    selectCharacter(selectedIdx, false);
  } else {
    selectScene?.stop();
  }

  if (screen === 'prologue' && profile) {
    const char = CHARACTERS.find((c) => c.id === profile!.characterId) || CHARACTERS[0];
    prologueScene?.setHero(char.id);
    prologueScene?.setLang(getLang());
    prologueScene?.setStep(prologueStep, true);
    prologueScene?.start();
    renderPrologue(false);
  } else {
    prologueScene?.stop();
    if (prologueTypeTimer !== null) {
      window.clearInterval(prologueTypeTimer);
      prologueTypeTimer = null;
      prologueTyping = false;
    }
  }

  if (screen === 'hub' && profile) {
    const char = CHARACTERS.find((c) => c.id === profile!.characterId) || CHARACTERS[0];
    stage.enterVillage(profile.characterId, char.sprite, profile.daoHieu, profile.posX, profile.posY);
    stage.getVillage()?.refreshLanguage();
    renderHub();
  }
}

function renderTitleScreen(): void {
  const contBtn = $('btn-continue');
  contBtn.style.display = 'inline-flex';
  if (profile) {
    contBtn.classList.remove('no-save');
    const realmName = bi(REALMS[profile.realm]?.name || REALMS[0].name);
    $('continue-meta').textContent = `${profile.daoHieu} · ${realmName}`;
  } else {
    contBtn.classList.add('no-save');
    $('continue-meta').textContent = '';
  }
}

function renderRoster(): void {
  const roster = $('char-roster');
  roster.innerHTML = '';
  CHARACTERS.forEach((c, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'roster-card' + (idx === selectedIdx ? ' selected' : '');
    btn.innerHTML = `
      <div class="roster-thumb">
        <img src="${c.portrait}" alt="${c.name}">
      </div>
      <span class="roster-name">${c.name}</span>
    `;
    btn.addEventListener('click', () => selectCharacter(idx, true));
    roster.appendChild(btn);
  });
}

function selectCharacter(idx: number, withFeedback: boolean): void {
  selectedIdx = idx;
  const c = CHARACTERS[idx];
  renderRoster();

  $('detail-name').textContent = c.name;
  $('detail-role').textContent = bi(c.role);
  $('detail-bio').textContent = bi(c.bio);
  $('bar-linh').style.width = `${c.stats.linhCan}%`;
  $('bar-duoc').style.width = `${c.stats.duocLy}%`;
  $('bar-vo').style.width = `${c.stats.voDao}%`;
  $('bar-cam').style.width = `${c.stats.camKy}%`;
  $('detail-talent-icon').textContent = c.emblem;
  const talentPrefix = getLang() === 'en' ? 'Talent: ' : 'Thiên Phú: ';
  $('detail-talent-name').textContent = `${talentPrefix}${bi(c.talentName)}`;
  $('detail-talent-desc').textContent = bi(c.talentDesc);

  $<HTMLInputElement>('input-dao-hieu').value = c.name;

  selectScene?.setHero(c.id, withFeedback);
  stage.showCharacter(c.sprite, c.emblem, c.accent);
  if (withFeedback) {
    audioEngine.playHeroSfx(c.id as HeroAudioId, 'select');
    tapHaptic();
  }
}

function renderPrologue(instantText = false): void {
  if (!profile) return;
  const char = CHARACTERS.find((c) => c.id === profile!.characterId) || CHARACTERS[0];
  const lines = char.prologue;
  const step = Math.min(prologueStep, lines.length - 1);
  const line = lines[step];

  audioEngine.setSceneAudio('prologue', step === 1 ? 'bamboo' : 'valley');

  $('prologue-step').textContent = UI_TEXT.prologueStep(step + 1, lines.length);
  $('prologue-speaker').textContent = profile.daoHieu || line.speaker;
  $('lbl-next-prologue').textContent =
    step >= lines.length - 1 ? t(UI_TEXT.btnEnterVillage) : t(UI_TEXT.btnNext);

  // Sync 3 jade progress dots
  const dots = document.querySelectorAll<HTMLElement>('#prologue-dots .prologue-dot');
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === step);
    dot.classList.toggle('done', i < step);
  });

  if (prologueTypeTimer !== null) {
    window.clearInterval(prologueTypeTimer);
    prologueTypeTimer = null;
  }

  prologueFullText = bi(line.text);
  const textEl = $('prologue-text');
  if (instantText) {
    textEl.textContent = prologueFullText;
    prologueTyping = false;
    return;
  }

  prologueTyping = true;
  let pos = 0;
  textEl.textContent = '';
  prologueTypeTimer = window.setInterval(() => {
    pos += 2;
    if (pos >= prologueFullText.length) {
      textEl.textContent = prologueFullText;
      prologueTyping = false;
      if (prologueTypeTimer !== null) {
        window.clearInterval(prologueTypeTimer);
        prologueTypeTimer = null;
      }
    } else {
      textEl.textContent = prologueFullText.slice(0, pos);
      audioEngine.playTypewriterTick();
    }
  }, 28);
}

function advancePrologue(): void {
  const cur = profile;
  if (!cur) return;

  // First tap while typing completes the current dialogue line immediately
  if (prologueTyping) {
    if (prologueTypeTimer !== null) {
      window.clearInterval(prologueTypeTimer);
      prologueTypeTimer = null;
    }
    $('prologue-text').textContent = prologueFullText;
    prologueTyping = false;
    audioEngine.playUiWoodClick();
    tapHaptic();
    return;
  }

  const char = CHARACTERS.find((c) => c.id === cur.characterId) || CHARACTERS[0];
  tapHaptic();
  if (prologueStep < char.prologue.length - 1) {
    prologueStep += 1;
    audioEngine.playPrologueScroll();
    if (prologueStep === char.prologue.length - 1) {
      window.setTimeout(() => audioEngine.playHeroSfx(char.id as HeroAudioId, 'tap'), 200);
    }
    prologueScene?.setStep(prologueStep, false);
    renderPrologue(false);
  } else {
    audioEngine.playUiJadeConfirm();
    okHaptic();
    showScreen('hub');
  }
}

function renderHub(): void {
  if (!profile) return;
  const char = CHARACTERS.find((c) => c.id === profile!.characterId) || CHARACTERS[0];
  const avatar = $('hub-avatar');
  avatar.innerHTML = char.sprite ? `<img src="${char.sprite}" alt="${char.name}">` : `<span>${char.emblem}</span>`;
  $('hub-dao-hieu').textContent = profile.daoHieu;
  const curRealm = REALMS[profile.realm] || REALMS[0];
  $('hub-realm').textContent = bi(curRealm.name);
  $('hub-qi').textContent = fmt(profile.qi);
  $('hub-stones').textContent = fmt(profile.stones);
  $('hub-stamina').textContent = `${profile.stamina}/100`;
  const pct = Math.min(100, Math.round((profile.qi / curRealm.need) * 100));
  $('hub-qi-fill').style.width = `${pct}%`;
}

function addRewards(qi: number, stones: number, staminaDelta: number, floatMsg?: string): void {
  if (!profile) return;
  profile.qi += qi;
  profile.stones += stones;
  profile.stamina = Math.max(0, Math.min(100, profile.stamina + staminaDelta));

  const v = stage.getVillage();
  if (floatMsg && v) {
    v.spawnWorldFloat(floatMsg, 0xfff3c4);
  }

  const curRealm = REALMS[profile.realm];
  if (curRealm && profile.qi >= curRealm.need && profile.realm < REALMS.length - 1) {
    profile.realm += 1;
    const nextRealm = REALMS[profile.realm];
    audioEngine.playUiJadeConfirm();
    okHaptic();
    v?.spawnWorldFloat(UI_TEXT.breakthroughFloat(bi(nextRealm.name)), 0x9ef5c8, -134);
  }

  saveProfile();
  renderHub();
}

function drawMinimap(px: number, py: number): void {
  const canvas = $<HTMLCanvasElement>('village-minimap');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const sx = w / WORLD_W;
  const sy = h / WORLD_H;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#b9cf8e';
  ctx.fillRect(0, 0, w, h);

  for (const z of ZONES) {
    ctx.fillStyle = z.color;
    ctx.globalAlpha = 0.48;
    ctx.fillRect(z.x * sx, z.y * sy, z.w * sx, z.h * sy);
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#5fa8c9';
  ctx.fillRect(970 * sx, 0, 140 * sx, h);

  ctx.fillStyle = '#e9dcc0';
  ctx.fillRect(380 * sx, 495 * sy, 1740 * sx, 58 * sy);
  ctx.fillRect(380 * sx, 1095 * sy, 1540 * sx, 56 * sy);
  ctx.fillRect(435 * sx, 515 * sy, 56 * sx, 625 * sy);
  ctx.fillRect(1475 * sx, 515 * sy, 56 * sx, 625 * sy);

  ctx.fillStyle = '#a97244';
  ctx.fillRect(946 * sx, 472 * sy, 188 * sx, 100 * sy);
  ctx.fillRect(946 * sx, 1072 * sy, 188 * sx, 100 * sy);

  for (const item of INTERACTABLES) {
    ctx.fillStyle = '#f7d278';
    ctx.strokeStyle = '#462d1c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(item.x * sx, item.y * sy, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#e04f3d';
  ctx.strokeStyle = '#fffaf0';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(px * sx, py * sy, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function handleVillageHud(state: VillageHudState): void {
  if (state.zone.id !== lastZoneId) {
    lastZoneId = state.zone.id;
    $('zone-icon').textContent = state.zone.icon;
    $('zone-name').textContent = bi(state.zone.name);
  }

  const nearbyId = state.nearby ? state.nearby.id : '';
  if (nearbyId !== lastNearbyId) {
    lastNearbyId = nearbyId;
    const btn = $('btn-interact');
    if (state.nearby) {
      btn.classList.remove('disabled');
      $('interact-icon').textContent = state.nearby.icon;
      $('interact-label').textContent = bi(state.nearby.actionLabel);
    } else {
      btn.classList.add('disabled');
      $('interact-icon').textContent = '💬';
      $('interact-label').textContent = t(UI_TEXT.interactDefault);
    }
  }

  $('btn-meditate').classList.toggle('active', state.meditating);
  $('meditate-label').textContent = state.meditating ? t(UI_TEXT.meditateActive) : t(UI_TEXT.meditateIdle);
  $('dash-cd-fill').style.height = `${Math.round(state.dashCooldownRatio * 100)}%`;

  drawMinimap(state.x, state.y);

  posSaveAccum += 1;
  if (posSaveAccum > 180) {
    posSaveAccum = 0;
    saveProfile();
  }
}

function openInteractModal(item: InteractableDef, withSound = true): void {
  activeInteractable = item;
  joystick?.reset();
  $('interact-modal-title').textContent = `${item.icon} ${bi(item.speaker)}`;
  $('interact-modal-text').textContent = bi(item.dialogue);
  $('interact-modal-hint').textContent = `💡 ${bi(item.hint)}`;
  $('btn-interact-do').textContent = bi(item.actionBtnText);
  $('modal-interact').classList.add('open');
  if (withSound) {
    audioEngine.playInteractChime();
    tapHaptic();
  }
}

function closeInteractModal(): void {
  activeInteractable = null;
  $('modal-interact').classList.remove('open');
}

function syncAudioUI(): void {
  const allMuted = !musicEnabled && !soundEnabled;
  $('btn-sound').classList.toggle('muted', allMuted);
  $<HTMLInputElement>('chk-music').checked = musicEnabled;
  $<HTMLInputElement>('chk-sound').checked = soundEnabled;
  $<HTMLInputElement>('chk-haptics').checked = hapticsEnabled;
  audioEngine.setMusicEnabled(musicEnabled);
  audioEngine.setSfxEnabled(soundEnabled);
}

async function boot(): Promise<void> {
  // Initialize studio audio engine (iOS unlock listeners + preload Dawn BGM & Valley ambience)
  audioEngine.init(musicEnabled, soundEnabled);
  audioEngine.setSceneAudio('dawn', 'valley');

  // Wire VI / EN language buttons immediately (synced across Màn 1, Màn 2 & all screens!)
  document.querySelectorAll<HTMLButtonElement>('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = (btn.dataset.lang === 'en' ? 'en' : 'vi') as Lang;
      setLang(next);
      applyLanguage();
      audioEngine.playUiWoodClick();
      tapHaptic();
    });
  });

  applyLanguage();

  const loadingScene = new LoadingScene($<HTMLCanvasElement>('loading-fx-canvas'));
  loadingScene.start();

  titleScene = new TitleScene($<HTMLCanvasElement>('title-fx-canvas'), (heroId) => {
    audioEngine.playHeroSfx(heroId as HeroAudioId, 'tap');
    tapHaptic();
  });

  selectScene = new SelectScene($<HTMLCanvasElement>('select-fx-canvas'), (heroId) => {
    audioEngine.playHeroSfx(heroId as HeroAudioId, 'celebrate');
    tapHaptic();
  });

  prologueScene = new PrologueScene($<HTMLCanvasElement>('prologue-fx-canvas'));

  let realPct = 0;
  let shownPct = 0;
  let lastLotusStage = 1;
  const loadStart = performance.now();
  const MIN_LOAD_MS = 3800;

  const setLoadUI = (pct: number) => {
    const clamped = Math.max(4, Math.min(100, Math.round(pct)));
    loadingScene.setProgress(clamped);
    $('loading-fill').style.width = `${clamped}%`;

    // 4-frame blooming golden lotus progression with ascending pentatonic shimmer!
    const lotusStage = clamped < 28 ? 1 : clamped < 58 ? 2 : clamped < 86 ? 3 : 4;
    if (lotusStage !== lastLotusStage) {
      lastLotusStage = lotusStage;
      $<HTMLImageElement>('loading-lotus-img').src = `./art/m1_lotus_${lotusStage}.png`;
      audioEngine.playLotusBloom(lotusStage);
    }

    const status =
      clamped < 30
        ? t(UI_TEXT.loadStatus1)
        : clamped < 65
          ? t(UI_TEXT.loadStatus2)
          : clamped < 96
            ? t(UI_TEXT.loadStatus3)
            : t(UI_TEXT.loadStatus4);
    $('loading-btn-label').textContent = `${status} ${clamped}%`;
  };

  let mountDone = false;
  const loadTick = (): Promise<void> =>
    new Promise((resolve) => {
      const step = () => {
        const elapsed = performance.now() - loadStart;
        const timePct = Math.min(100, (elapsed / MIN_LOAD_MS) * 100);
        const target = mountDone ? timePct : Math.min(realPct, timePct);
        shownPct += (target - shownPct) * 0.12;
        if (mountDone && elapsed >= MIN_LOAD_MS && shownPct > 98.5) {
          setLoadUI(100);
          resolve();
          return;
        }
        setLoadUI(shownPct);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

  stage = new WorldStage(() => {
    if (activeScreen === 'select') {
      const c = CHARACTERS[selectedIdx];
      audioEngine.playHeroSfx(c.id as HeroAudioId, 'celebrate');
      tapHaptic();
    }
  });

  const smoothWait = loadTick();
  await stage.mount($('pixi-host'), (pct) => {
    realPct = pct;
  });
  mountDone = true;
  await smoothWait;

  const village = stage.getVillage();
  village?.setCallbacks(handleVillageHud, (qiAmt) => {
    if (!profile) return;
    const gain = qiAmt + profile.realm;
    audioEngine.playQiPickup();
    addRewards(gain, 0, 1, `+${gain} ${t(UI_TEXT.qiLabel)}`);
  });

  joystick = new VirtualJoystick($('joystick-base'), $('joystick-knob'), (vec) => {
    if (activeScreen !== 'hub') return;
    stage.getVillage()?.setInput(vec.x, vec.y);
  });

  syncAudioUI();
  $('btn-sound').addEventListener('click', () => {
    const currentlyAnyOn = musicEnabled || soundEnabled;
    musicEnabled = !currentlyAnyOn;
    soundEnabled = !currentlyAnyOn;
    syncAudioUI();
    if (soundEnabled) audioEngine.playUiWoodClick();
    tapHaptic();
    saveProfile();
  });

  $('btn-settings').addEventListener('click', () => {
    audioEngine.playUiWoodClick();
    tapHaptic();
    joystick.reset();
    $('modal-settings').classList.add('open');
  });
  $('btn-close-settings').addEventListener('click', () => {
    audioEngine.playUiWoodClick();
    $('modal-settings').classList.remove('open');
  });
  $<HTMLInputElement>('chk-music').addEventListener('change', (e) => {
    musicEnabled = (e.target as HTMLInputElement).checked;
    syncAudioUI();
    audioEngine.playUiWoodClick();
    saveProfile();
  });
  $<HTMLInputElement>('chk-sound').addEventListener('change', (e) => {
    soundEnabled = (e.target as HTMLInputElement).checked;
    syncAudioUI();
    if (soundEnabled) audioEngine.playUiWoodClick();
    saveProfile();
  });
  $<HTMLInputElement>('chk-haptics').addEventListener('change', (e) => {
    hapticsEnabled = (e.target as HTMLInputElement).checked;
    audioEngine.playUiWoodClick();
    saveProfile();
  });
  $('btn-reset-save').addEventListener('click', () => {
    audioEngine.playUiWoodClick();
    if (window.confirm(t(UI_TEXT.confirmReset))) {
      localStorage.removeItem(PROFILE_KEY);
      profile = null;
      $('modal-settings').classList.remove('open');
      showScreen('title');
    }
  });

  $('btn-start-new').addEventListener('click', () => {
    audioEngine.playUiJadeConfirm();
    tapHaptic();
    showScreen('select');
  });

  $('btn-continue').addEventListener('click', () => {
    audioEngine.playUiJadeConfirm();
    okHaptic();
    if (profile) {
      showScreen('hub');
    } else {
      showScreen('select');
    }
  });

  $('btn-back-title').addEventListener('click', () => {
    audioEngine.playUiWoodClick();
    tapHaptic();
    showScreen('title');
  });

  $('btn-enter-world').addEventListener('click', () => {
    const c = CHARACTERS[selectedIdx];
    const customName = $<HTMLInputElement>('input-dao-hieu').value.trim() || c.name;
    profile = {
      characterId: c.id,
      daoHieu: customName,
      realm: 0,
      qi: 0,
      stones: 20,
      stamina: 100,
      music: musicEnabled,
      sound: soundEnabled,
      haptics: hapticsEnabled,
    };
    saveProfile();
    prologueStep = 0;
    audioEngine.playUiJadeConfirm();
    window.setTimeout(() => audioEngine.playHeroSfx(c.id as HeroAudioId, 'celebrate'), 160);
    okHaptic();
    showScreen('prologue');
  });

  $('prologue-box').addEventListener('click', advancePrologue);
  $('btn-next-prologue').addEventListener('click', (e) => {
    e.stopPropagation();
    advancePrologue();
  });
  $('btn-skip-prologue').addEventListener('click', () => {
    audioEngine.playUiWoodClick();
    tapHaptic();
    showScreen('hub');
  });

  $('btn-interact').addEventListener('click', () => {
    const near = stage.getVillage()?.getNearbyInteractable();
    if (!near) {
      playTone(soundEnabled, 320, 0.06, 'sine', 0.03);
      return;
    }
    openInteractModal(near);
  });

  $('btn-close-interact').addEventListener('click', () => {
    audioEngine.playUiWoodClick();
    closeInteractModal();
  });
  $('btn-interact-cancel').addEventListener('click', () => {
    audioEngine.playUiWoodClick();
    closeInteractModal();
  });
  $('btn-interact-do').addEventListener('click', () => {
    const item = activeInteractable;
    if (!item || !profile) return;
    if (item.staminaCost > 0 && profile.stamina < item.staminaCost) {
      stage.getVillage()?.spawnWorldFloat(t(UI_TEXT.lowStamina), 0xf5b5a8);
      playTone(soundEnabled, 260, 0.1, 'sawtooth', 0.04);
      closeInteractModal();
      return;
    }
    const parts: string[] = [];
    if (item.qiGain > 0) parts.push(`+${item.qiGain} ${t(UI_TEXT.qiLabel)}`);
    if (item.stoneGain > 0) parts.push(`+${item.stoneGain} ${t(UI_TEXT.stoneLabel)}`);
    if (item.staminaCost < 0) parts.push(`+${-item.staminaCost} ${t(UI_TEXT.staminaLabel)}`);
    audioEngine.playUiJadeConfirm();
    okHaptic();
    const char = CHARACTERS.find((c) => c.id === profile!.characterId);
    const accentNum = char ? parseInt(char.accent.replace('#', ''), 16) : 0xf7d278;
    stage.getVillage()?.triggerInteractEffect(accentNum);
    addRewards(item.qiGain, item.stoneGain, -item.staminaCost, parts.join(' · '));
    closeInteractModal();
  });

  $('btn-meditate').addEventListener('click', () => {
    const active = stage.getVillage()?.toggleMeditating() ?? false;
    audioEngine.playMeditateBell(active);
    tapHaptic();
    if (active) {
      stage.getVillage()?.spawnWorldFloat(t(UI_TEXT.meditateStartFloat), 0x9ef5c8);
    }
  });

  $('btn-dash').addEventListener('click', () => {
    const ok = stage.getVillage()?.triggerDash() ?? false;
    if (ok) {
      audioEngine.playDashWhoosh();
      tapHaptic();
    }
  });

  $('btn-home-tp').addEventListener('click', () => {
    stage.getVillage()?.teleportToHome();
    audioEngine.playPrologueScroll();
    tapHaptic();
    stage.getVillage()?.spawnWorldFloat(t(UI_TEXT.homeTeleportFloat), 0xfff3c4);
  });

  $('btn-hub-title').addEventListener('click', () => {
    $('modal-settings').classList.remove('open');
    audioEngine.playUiWoodClick();
    showScreen('select');
  });

  $('btn-dismiss-rotate').addEventListener('click', () => {
    $('rotate-overlay').classList.add('dismissed');
  });

  // Prepare Title underneath while keeping Màn 1 alive until user taps Start!
  showScreen('title');
  const enterBtn = $<HTMLButtonElement>('btn-loading-enter');
  enterBtn.disabled = false;
  enterBtn.classList.add('ready');
  $('loading-btn-label').textContent = t(UI_TEXT.tapToEnter);
  enterBtn.addEventListener(
    'click',
    () => {
      audioEngine.unlock();
      audioEngine.playUiJadeConfirm();
      okHaptic();
      const loadEl = $('screen-loading');
      loadEl.classList.add('fade-out');
      $('top-utility').style.display = 'flex';
      window.setTimeout(() => {
        loadEl.classList.remove('active');
        loadingScene.stop();
      }, 580);
    },
    { once: true }
  );
}

void boot();
