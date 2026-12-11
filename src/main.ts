import './style.css';
import { CHARACTERS, CharacterDef, LOADING_TIPS, REALMS, fmt } from './game/data';
import { hapticLight, hapticSuccess, playTone } from './game/audio';
import { SceneMode, WorldStage } from './game/titleStage';

interface PlayerProfile {
  characterId: CharacterDef['id'];
  daoHieu: string;
  realm: number;
  qi: number;
  stones: number;
  stamina: number;
  sound: boolean;
  haptics: boolean;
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
    stage.showCharacter(char.sprite, char.emblem, char.accent);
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
  $('hub-realm').textContent = REALMS[profile.realm]?.name || 'Phàm Nhân';
  $('hub-qi').textContent = fmt(profile.qi);
  $('hub-stones').textContent = fmt(profile.stones);
  $('hub-stamina').textContent = String(profile.stamina);
}

function gatherQi(x: number, y: number): void {
  if (!profile) return;
  const gain = 1 + profile.realm;
  profile.qi += gain;
  playTone(soundEnabled, 523.25 + (Math.random() * 70 - 35), 0.09, 'triangle', 0.05);
  tapHaptic();
  stage.spawnFloatingText(x, y, `+${gain} Linh khí`);
  saveProfile();
  renderHub();
}

function syncAudioUI(): void {
  $('btn-sound').textContent = soundEnabled ? '🔊' : '🔇';
  $<HTMLInputElement>('chk-sound').checked = soundEnabled;
  $<HTMLInputElement>('chk-haptics').checked = hapticsEnabled;
}

async function boot(): Promise<void> {
  // Show random tip on loading screen
  $('loading-tip').textContent = LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)];

  const setLoadPct = (pct: number, label?: string) => {
    $('loading-fill').style.width = `${pct}%`;
    $('loading-pct').textContent = `${pct}%`;
    if (label) $('loading-status').textContent = label;
  };

  stage = new WorldStage((x, y) => {
    if (activeScreen === 'select') {
      playTone(soundEnabled, 659.25, 0.1, 'sine', 0.05);
      tapHaptic();
    } else if (activeScreen === 'hub') {
      gatherQi(x, y);
    }
  });

  await stage.mount($('pixi-host'), (pct) => {
    const label = pct < 50 ? 'Đang mở họa quyển Thanh Khê Thôn...' : pct < 95 ? 'Đang triệu hồi nhân vật...' : 'Hoàn tất tụ linh!';
    setLoadPct(pct, label);
  });

  // Wire controls
  syncAudioUI();
  $('btn-sound').addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    syncAudioUI();
    saveProfile();
  });

  $('btn-settings').addEventListener('click', () => {
    tapHaptic();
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

  $('btn-hub-meditate').addEventListener('click', () => {
    stage.triggerBounce();
    gatherQi(window.innerWidth * 0.5, window.innerHeight * 0.48);
  });

  $('btn-hub-title').addEventListener('click', () => {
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
