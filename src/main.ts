import './style.css';
import { CHARACTERS, CharacterDef, REALMS, fmt } from './game/data';
import { hapticLight, hapticSuccess, playTone } from './game/audio';
import { WorldStage } from './game/titleStage';

interface PlayerProfile {
  characterId: CharacterDef['id'];
  daoHieu: string;
  realm: number;
  qi: number;
  stones: number;
  stamina: number;
  sound: boolean;
}

const PROFILE_KEY = 'pttt_phase1_profile';
const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

let profile: PlayerProfile | null = loadProfile();
let soundEnabled = profile ? profile.sound : true;
let selectedIdx = 0;
let activeScreen: 'title' | 'select' | 'hub' = 'title';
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
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

function showScreen(screen: 'title' | 'select' | 'hub'): void {
  activeScreen = screen;
  $('screen-title').classList.toggle('active', screen === 'title');
  $('screen-select').classList.toggle('active', screen === 'select');
  $('screen-hub').classList.toggle('active', screen === 'hub');
  stage.setMode(screen);

  if (screen === 'title') {
    renderTitleScreen();
  } else if (screen === 'select') {
    selectCharacter(selectedIdx, false);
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

  const input = $<HTMLInputElement>('input-dao-hieu');
  input.value = c.name;

  stage.showCharacter(c.sprite, c.emblem, c.accent);
  if (withFeedback) {
    playTone(soundEnabled, 587.33 + idx * 45, 0.11, 'triangle', 0.05);
    hapticLight();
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
  hapticLight();
  stage.spawnFloatingText(x, y, `+${gain} Linh khí`);
  saveProfile();
  renderHub();
}

async function boot(): Promise<void> {
  stage = new WorldStage((x, y) => {
    if (activeScreen === 'select') {
      playTone(soundEnabled, 659.25, 0.1, 'sine', 0.05);
      hapticLight();
    } else if (activeScreen === 'hub') {
      gatherQi(x, y);
    }
  });
  await stage.mount($('pixi-host'));

  const soundBtn = $('btn-sound');
  soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
  soundBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
    saveProfile();
  });

  $('btn-start-new').addEventListener('click', () => {
    playTone(soundEnabled, 659.25, 0.12, 'triangle', 0.06);
    hapticLight();
    showScreen('select');
  });

  $('btn-continue').addEventListener('click', () => {
    if (!profile) return;
    playTone(soundEnabled, 783.99, 0.14, 'sine', 0.06);
    hapticSuccess();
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
    };
    saveProfile();
    playTone(soundEnabled, 587.33, 0.12, 'sine', 0.06);
    window.setTimeout(() => playTone(soundEnabled, 880, 0.22, 'sine', 0.07), 100);
    hapticSuccess();
    showScreen('hub');
  });

  $('btn-hub-meditate').addEventListener('click', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    stage.triggerBounce();
    gatherQi(w * 0.5, h * 0.48);
  });

  $('btn-hub-title').addEventListener('click', () => {
    playTone(soundEnabled, 493.88, 0.09, 'sine', 0.04);
    showScreen('select');
  });

  $('btn-dismiss-rotate').addEventListener('click', () => {
    $('rotate-overlay').classList.add('dismissed');
  });

  showScreen('title');
}

void boot();
