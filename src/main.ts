import './style.css';
import { CHARACTERS, CharacterDef, LOADING_TIPS, REALMS, fmt } from './game/data';
import { hapticLight, hapticSuccess, playTone } from './game/audio';
import { SceneMode, WorldStage } from './game/titleStage';
import { VirtualJoystick } from './game/joystick';
import { INTERACTABLES, InteractableDef, WORLD_H, WORLD_W, ZONES } from './game/villageData';
import { VillageHudState } from './game/villageWorld';

interface PlayerProfile {
  characterId: CharacterDef['id'];
  daoHieu: string;
  realm: number;
  qi: number;
  stones: number;
  stamina: number;
  sound: boolean;
  haptics: boolean;
  posX?: number;
  posY?: number;
}

const PROFILE_KEY = 'pttt_phase1_profile';
const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

let profile: PlayerProfile | null = loadProfile();
let soundEnabled = profile ? profile.sound : true;
let hapticsEnabled = profile ? (profile.haptics ?? true) : true;
let selectedIdx = 0;
let prologueStep = 0;
let activeScreen: SceneMode = 'loading';
let stage: WorldStage;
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

function showScreen(screen: SceneMode): void {
  activeScreen = screen;
  $('screen-title').classList.toggle('active', screen === 'title');
  $('screen-select').classList.toggle('active', screen === 'select');
  $('screen-prologue').classList.toggle('active', screen === 'prologue');
  $('screen-hub').classList.toggle('active', screen === 'hub');
  stage.setMode(screen);
  joystick?.reset();

  if (screen === 'title') {
    renderTitleScreen();
  } else if (screen === 'select') {
    selectCharacter(selectedIdx, false);
  } else if (screen === 'prologue' && profile) {
    const char = CHARACTERS.find((c) => c.id === profile!.characterId) || CHARACTERS[0];
    stage.showCharacter(char.sprite, char.emblem, char.accent);
    renderPrologue();
  } else if (screen === 'hub' && profile) {
    const char = CHARACTERS.find((c) => c.id === profile!.characterId) || CHARACTERS[0];
    stage.enterVillage(profile.characterId, char.sprite, profile.daoHieu, profile.posX, profile.posY);
    renderHub();
  }
}

function renderTitleScreen(): void {
  const contBtn = $('btn-continue');
  if (profile) {
    contBtn.style.display = 'inline-flex';
    const realmName = REALMS[profile.realm]?.name || 'Phàm Nhân';
    $('continue-meta').textContent = `${profile.daoHieu} · ${realmName}`;
  } else {
    contBtn.style.display = 'none';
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
        ${c.sprite ? `<img src="${c.sprite}" alt="${c.name}">` : `<span>${c.emblem}</span>`}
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

  $('select-quote').textContent = c.quote;
  $('detail-name').textContent = c.name;
  $('detail-role').textContent = c.role;
  $('detail-bio').textContent = c.bio;
  $('bar-linh').style.width = `${c.stats.linhCan}%`;
  $('bar-duoc').style.width = `${c.stats.duocLy}%`;
  $('bar-vo').style.width = `${c.stats.voDao}%`;
  $('bar-cam').style.width = `${c.stats.camKy}%`;
  $('detail-talent-name').textContent = c.talentName;
  $('detail-talent-desc').textContent = c.talentDesc;

  $<HTMLInputElement>('input-dao-hieu').value = c.name;

  stage.showCharacter(c.sprite, c.emblem, c.accent);
  if (withFeedback) {
    playTone(soundEnabled, 587.33 + idx * 45, 0.11, 'triangle', 0.05);
    tapHaptic();
  }
}

function renderPrologue(): void {
  if (!profile) return;
  const char = CHARACTERS.find((c) => c.id === profile!.characterId) || CHARACTERS[0];
  const lines = char.prologue;
  const line = lines[Math.min(prologueStep, lines.length - 1)];
  $('prologue-step').textContent = `Dẫn nhập ${prologueStep + 1} / ${lines.length}`;
  $('prologue-speaker').textContent = profile.daoHieu || line.speaker;
  $('prologue-text').textContent = line.text;
  $('btn-next-prologue').textContent =
    prologueStep >= lines.length - 1 ? 'Vào Thanh Khê Thôn →' : 'Tiếp theo →';
}

function advancePrologue(): void {
  const cur = profile;
  if (!cur) return;
  const char = CHARACTERS.find((c) => c.id === cur.characterId) || CHARACTERS[0];
  playTone(soundEnabled, 620 + prologueStep * 50, 0.1, 'sine', 0.05);
  tapHaptic();
  if (prologueStep < char.prologue.length - 1) {
    prologueStep += 1;
    stage.triggerBounce();
    renderPrologue();
  } else {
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
  $('hub-realm').textContent = curRealm.name;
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

  // Realm advancement check
  const curRealm = REALMS[profile.realm];
  if (curRealm && profile.qi >= curRealm.need && profile.realm < REALMS.length - 1) {
    profile.realm += 1;
    const nextRealm = REALMS[profile.realm];
    playTone(soundEnabled, 783.99, 0.18, 'triangle', 0.07);
    window.setTimeout(() => playTone(soundEnabled, 1046.5, 0.28, 'sine', 0.07), 120);
    okHaptic();
    v?.spawnWorldFloat(`✨ Đột phá ${nextRealm.name}!`, 0x9ef5c8, -134);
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

  // Zones
  for (const z of ZONES) {
    ctx.fillStyle = z.color;
    ctx.globalAlpha = 0.48;
    ctx.fillRect(z.x * sx, z.y * sy, z.w * sx, z.h * sy);
  }
  ctx.globalAlpha = 1;

  // Stream
  ctx.fillStyle = '#5fa8c9';
  ctx.fillRect(970 * sx, 0, 140 * sx, h);

  // Roads
  ctx.fillStyle = '#e9dcc0';
  ctx.fillRect(380 * sx, 495 * sy, 1740 * sx, 58 * sy);
  ctx.fillRect(380 * sx, 1095 * sy, 1540 * sx, 56 * sy);
  ctx.fillRect(435 * sx, 515 * sy, 56 * sx, 625 * sy);
  ctx.fillRect(1475 * sx, 515 * sy, 56 * sx, 625 * sy);

  // Bridges
  ctx.fillStyle = '#a97244';
  ctx.fillRect(946 * sx, 472 * sy, 188 * sx, 100 * sy);
  ctx.fillRect(946 * sx, 1072 * sy, 188 * sx, 100 * sy);

  // Landmarks
  for (const item of INTERACTABLES) {
    ctx.fillStyle = '#f7d278';
    ctx.strokeStyle = '#462d1c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(item.x * sx, item.y * sy, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Player dot
  ctx.fillStyle = '#e04f3d';
  ctx.strokeStyle = '#fffaf0';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(px * sx, py * sy, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function handleVillageHud(state: VillageHudState): void {
  // Zone pill update
  if (state.zone.id !== lastZoneId) {
    lastZoneId = state.zone.id;
    $('zone-icon').textContent = state.zone.icon;
    $('zone-name').textContent = state.zone.name;
  }

  // Contextual Interact button
  const nearbyId = state.nearby ? state.nearby.id : '';
  if (nearbyId !== lastNearbyId) {
    lastNearbyId = nearbyId;
    const btn = $('btn-interact');
    if (state.nearby) {
      btn.classList.remove('disabled');
      $('interact-icon').textContent = state.nearby.icon;
      $('interact-label').textContent = state.nearby.actionLabel;
    } else {
      btn.classList.add('disabled');
      $('interact-icon').textContent = '💬';
      $('interact-label').textContent = 'Tương tác';
    }
  }

  // Meditate button state
  $('btn-meditate').classList.toggle('active', state.meditating);
  $('meditate-label').textContent = state.meditating ? 'Đang thiền' : 'Thiền';

  // Dash cooldown fill
  $('dash-cd-fill').style.height = `${Math.round(state.dashCooldownRatio * 100)}%`;

  // Minimap
  drawMinimap(state.x, state.y);

  // Periodically persist position
  posSaveAccum += 1;
  if (posSaveAccum > 180) {
    posSaveAccum = 0;
    saveProfile();
  }
}

function openInteractModal(item: InteractableDef): void {
  activeInteractable = item;
  joystick.reset();
  $('interact-modal-title').textContent = `${item.icon} ${item.speaker}`;
  $('interact-modal-text').textContent = item.dialogue;
  $('interact-modal-hint').textContent = `💡 ${item.hint}`;
  $('btn-interact-do').textContent = item.actionBtnText;
  $('modal-interact').classList.add('open');
  playTone(soundEnabled, 587.33, 0.1, 'triangle', 0.05);
  tapHaptic();
}

function closeInteractModal(): void {
  activeInteractable = null;
  $('modal-interact').classList.remove('open');
}

function syncAudioUI(): void {
  $('btn-sound').textContent = soundEnabled ? '🔊' : '🔇';
  $<HTMLInputElement>('chk-sound').checked = soundEnabled;
  $<HTMLInputElement>('chk-haptics').checked = hapticsEnabled;
}

function startLoadingFx(): () => void {
  const canvas = $<HTMLCanvasElement>('loading-fx-canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const petals = Array.from({ length: 26 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: 18 + Math.random() * 24,
    vy: 14 + Math.random() * 18,
    size: 4 + Math.random() * 5,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 2.8,
    phase: Math.random() * Math.PI * 2,
  }));

  const fireflies = Array.from({ length: 18 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vy: -10 - Math.random() * 16,
    r: 2 + Math.random() * 2.6,
    phase: Math.random() * Math.PI * 2,
  }));

  let running = true;
  let last = performance.now();
  const loop = (now: number) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    const w = window.innerWidth;
    const h = window.innerHeight;

    ctx.clearRect(0, 0, w, h);

    // 1. Pulsing golden radiance & volumetric rays from Immortal Gate (upper right)
    const gx = w * 0.71;
    const gy = h * 0.22;
    const pulse = 0.78 + Math.sin(t * 2.1) * 0.22;
    const gateGrad = ctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(w, h) * 0.36);
    gateGrad.addColorStop(0, `rgba(255, 240, 178, ${0.42 * pulse})`);
    gateGrad.addColorStop(0.45, `rgba(255, 222, 130, ${0.14 * pulse})`);
    gateGrad.addColorStop(1, 'rgba(255, 222, 130, 0)');
    ctx.fillStyle = gateGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Soft drifting mist wisps across the valley
    for (let i = 0; i < 4; i++) {
      const mx = ((t * (14 + i * 5) + i * 260) % (w + 360)) - 180;
      const my = h * (0.48 + i * 0.1);
      ctx.fillStyle = `rgba(255, 250, 238, ${0.12 + Math.sin(t + i) * 0.04})`;
      ctx.beginPath();
      ctx.ellipse(mx, my, 150 + i * 25, 28, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Flickering warm glow on foreground stone lantern (lower left)
    const lx = w * 0.21;
    const ly = h * 0.56;
    const lf = 0.8 + Math.sin(t * 7.5) * 0.14;
    const lanGrad = ctx.createRadialGradient(lx, ly, 4, lx, ly, 65);
    lanGrad.addColorStop(0, `rgba(255, 225, 135, ${0.42 * lf})`);
    lanGrad.addColorStop(1, 'rgba(255, 195, 90, 0)');
    ctx.fillStyle = lanGrad;
    ctx.beginPath();
    ctx.arc(lx, ly, 65, 0, Math.PI * 2);
    ctx.fill();

    // 4. Rising golden spirit fireflies
    for (const f of fireflies) {
      f.y += f.vy * dt;
      f.x += Math.sin(t * 1.5 + f.phase) * 12 * dt;
      if (f.y < -12) {
        f.y = h + 12;
        f.x = Math.random() * w;
      }
      const a = 0.45 + Math.sin(t * 3.4 + f.phase) * 0.35;
      ctx.fillStyle = `rgba(255, 236, 158, ${a})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Tumbling pink peach blossom petals
    for (const p of petals) {
      p.x += (p.vx + Math.sin(t * 1.4 + p.phase) * 14) * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      if (p.x > w + 20) p.x = -20;
      if (p.y > h + 20) {
        p.y = -20;
        p.x = Math.random() * w;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = 'rgba(248, 172, 184, 0.82)';
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  return () => {
    running = false;
    window.removeEventListener('resize', resize);
  };
}

async function boot(): Promise<void> {
  $('loading-tip').textContent = LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)];
  const stopLoadingFx = startLoadingFx();

  let realPct = 0;
  let shownPct = 0;
  const loadStart = performance.now();
  const MIN_LOAD_MS = 3200;

  const setLoadUI = (pct: number) => {
    const clamped = Math.max(4, Math.min(100, Math.round(pct)));
    $('loading-fill').style.width = `${clamped}%`;
    $('loading-pct').textContent = `${clamped}%`;
    const status =
      clamped < 35
        ? 'Đang mở họa quyển Thanh Khê Thôn...'
        : clamped < 70
          ? 'Đang triệu hồi tứ đại nhân vật chibi...'
          : clamped < 96
            ? 'Đang dựng bản đồ 2.5D & linh khí...'
            : 'Hoàn tất tụ linh — chuẩn bị nhập đạo!';
    $('loading-status').textContent = status;
  };

  let mountDone = false;
  const loadTick = (): Promise<void> =>
    new Promise((resolve) => {
      const step = () => {
        const elapsed = performance.now() - loadStart;
        const timePct = Math.min(100, (elapsed / MIN_LOAD_MS) * 100);
        const target = mountDone ? timePct : Math.min(realPct, timePct);
        shownPct += (target - shownPct) * 0.14;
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
      playTone(soundEnabled, 659.25, 0.1, 'sine', 0.05);
      tapHaptic();
    }
  });

  const smoothWait = loadTick();
  await stage.mount($('pixi-host'), (pct) => {
    realPct = pct;
  });
  mountDone = true;
  await smoothWait;
  window.setTimeout(() => stopLoadingFx(), 650);

  // Wire VillageWorld callbacks
  const village = stage.getVillage();
  village?.setCallbacks(handleVillageHud, (qiAmt) => {
    if (!profile) return;
    const gain = qiAmt + profile.realm;
    playTone(soundEnabled, 523.25 + (Math.random() * 60 - 30), 0.08, 'sine', 0.035);
    addRewards(gain, 0, 1, `+${gain} Linh khí`);
  });

  // Wire Virtual 360° Joystick
  joystick = new VirtualJoystick($('joystick-base'), $('joystick-knob'), (vec) => {
    if (activeScreen !== 'hub') return;
    stage.getVillage()?.setInput(vec.x, vec.y);
  });

  // Wire utility controls
  syncAudioUI();
  $('btn-sound').addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    syncAudioUI();
    saveProfile();
  });

  $('btn-settings').addEventListener('click', () => {
    tapHaptic();
    joystick.reset();
    $('modal-settings').classList.add('open');
  });
  $('btn-close-settings').addEventListener('click', () => {
    $('modal-settings').classList.remove('open');
  });
  $<HTMLInputElement>('chk-sound').addEventListener('change', (e) => {
    soundEnabled = (e.target as HTMLInputElement).checked;
    syncAudioUI();
    saveProfile();
  });
  $<HTMLInputElement>('chk-haptics').addEventListener('change', (e) => {
    hapticsEnabled = (e.target as HTMLInputElement).checked;
    saveProfile();
  });
  $('btn-reset-save').addEventListener('click', () => {
    if (window.confirm('Xóa toàn bộ tiến trình để bắt đầu hành trình mới?')) {
      localStorage.removeItem(PROFILE_KEY);
      profile = null;
      $('modal-settings').classList.remove('open');
      showScreen('title');
    }
  });

  $('btn-start-new').addEventListener('click', () => {
    playTone(soundEnabled, 659.25, 0.12, 'triangle', 0.06);
    tapHaptic();
    showScreen('select');
  });

  $('btn-continue').addEventListener('click', () => {
    if (!profile) return;
    playTone(soundEnabled, 783.99, 0.14, 'sine', 0.06);
    okHaptic();
    showScreen('hub');
  });

  $('btn-back-title').addEventListener('click', () => {
    playTone(soundEnabled, 440, 0.09, 'sine', 0.04);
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
      sound: soundEnabled,
      haptics: hapticsEnabled,
    };
    saveProfile();
    prologueStep = 0;
    playTone(soundEnabled, 587.33, 0.12, 'sine', 0.06);
    window.setTimeout(() => playTone(soundEnabled, 880, 0.22, 'sine', 0.07), 100);
    okHaptic();
    showScreen('prologue');
  });

  $('prologue-box').addEventListener('click', advancePrologue);
  $('btn-next-prologue').addEventListener('click', (e) => {
    e.stopPropagation();
    advancePrologue();
  });
  $('btn-skip-prologue').addEventListener('click', () => {
    tapHaptic();
    showScreen('hub');
  });

  // Phase 2 Action Buttons
  $('btn-interact').addEventListener('click', () => {
    const near = stage.getVillage()?.getNearbyInteractable();
    if (!near) {
      playTone(soundEnabled, 320, 0.06, 'sine', 0.03);
      return;
    }
    openInteractModal(near);
  });

  $('btn-close-interact').addEventListener('click', closeInteractModal);
  $('btn-interact-cancel').addEventListener('click', closeInteractModal);
  $('btn-interact-do').addEventListener('click', () => {
    const item = activeInteractable;
    if (!item || !profile) return;
    if (item.staminaCost > 0 && profile.stamina < item.staminaCost) {
      stage.getVillage()?.spawnWorldFloat('⚡ Thiếu thể lực — hãy ghé Trà Quán nghỉ ngơi!', 0xf5b5a8);
      playTone(soundEnabled, 260, 0.1, 'sawtooth', 0.04);
      closeInteractModal();
      return;
    }
    const parts: string[] = [];
    if (item.qiGain > 0) parts.push(`+${item.qiGain} Linh khí`);
    if (item.stoneGain > 0) parts.push(`+${item.stoneGain} Linh thạch`);
    if (item.staminaCost < 0) parts.push(`+${-item.staminaCost} Thể lực`);
    playTone(soundEnabled, 659.25, 0.12, 'triangle', 0.06);
    okHaptic();
    addRewards(item.qiGain, item.stoneGain, -item.staminaCost, parts.join(' · '));
    closeInteractModal();
  });

  $('btn-meditate').addEventListener('click', () => {
    const active = stage.getVillage()?.toggleMeditating() ?? false;
    playTone(soundEnabled, active ? 523.25 : 392, 0.12, 'sine', 0.05);
    tapHaptic();
    if (active) {
      stage.getVillage()?.spawnWorldFloat('🧘 Đang tĩnh tọa tụ linh...', 0x9ef5c8);
    }
  });

  $('btn-dash').addEventListener('click', () => {
    const ok = stage.getVillage()?.triggerDash() ?? false;
    if (ok) {
      playTone(soundEnabled, 740, 0.09, 'triangle', 0.05);
      tapHaptic();
    }
  });

  $('btn-home-tp').addEventListener('click', () => {
    stage.getVillage()?.teleportToHome();
    playTone(soundEnabled, 659.25, 0.12, 'sine', 0.05);
    tapHaptic();
    stage.getVillage()?.spawnWorldFloat('🏡 Về Sân Nhà Thanh Khê', 0xfff3c4);
  });

  $('btn-hub-title').addEventListener('click', () => {
    $('modal-settings').classList.remove('open');
    playTone(soundEnabled, 493.88, 0.09, 'sine', 0.04);
    showScreen('select');
  });

  $('btn-dismiss-rotate').addEventListener('click', () => {
    $('rotate-overlay').classList.add('dismissed');
  });

  // Smooth transition from Loading -> Title Screen
  showScreen('title');
  window.setTimeout(() => {
    const loadEl = $('screen-loading');
    loadEl.classList.add('fade-out');
    $('top-utility').style.display = 'flex';
    window.setTimeout(() => loadEl.classList.remove('active'), 360);
  }, 450);
}

void boot();
