import { ENCOUNTERS, REALMS, TECHNIQUES, fmt } from './data';

export interface GameState {
  qi: number;
  realm: number;
  stones: number;
  herbs: number;
  techLevels: Record<string, number>;
  seedProgress: number;
  soilLevel: number;
  furnaceLevel: number;
  breakBonus: number;
  encounterCooldown: number;
  activeEncounter: number | null;
  sound: boolean;
  logs: string[];
  lastTime: number;
}

const SAVE_KEY = 'pttt_v03_save';
const OFFLINE_CAP_SEC = 8 * 3600;

export function createDefaultState(): GameState {
  return {
    qi: 0,
    realm: 0,
    stones: 0,
    herbs: 0,
    techLevels: {},
    seedProgress: 25,
    soilLevel: 1,
    furnaceLevel: 0,
    breakBonus: 0,
    encounterCooldown: 0,
    activeEncounter: null,
    sound: true,
    logs: ['Diệp Vân Sinh nhặt được Hạt Giống Kỳ Lạ bên bờ suối Thanh Khê.'],
    lastTime: Date.now(),
  };
}

export function getTapPower(s: GameState): number {
  let p = 1 + s.realm;
  for (const t of TECHNIQUES) {
    p += (s.techLevels[t.id] || 0) * t.tapAdd;
  }
  return p;
}

export function getQiRate(s: GameState): number {
  let r = REALMS[s.realm].baseRate;
  for (const t of TECHNIQUES) {
    r += (s.techLevels[t.id] || 0) * t.rateAdd;
  }
  return r;
}

export function getTechCost(s: GameState, id: string): number {
  const t = TECHNIQUES.find((x) => x.id === id)!;
  return Math.floor(t.baseCost * Math.pow(t.scale, s.techLevels[id] || 0));
}

export function getSoilCost(s: GameState): number {
  return Math.floor(35 * Math.pow(1.85, s.soilLevel - 1));
}

export function getFurnaceCost(s: GameState): number {
  return Math.floor(60 * Math.pow(2.1, s.furnaceLevel));
}

export function getBreakChance(s: GameState): number {
  return Math.min(100, REALMS[s.realm].chance + s.breakBonus);
}

export function addLog(s: GameState, msg: string): void {
  s.logs.unshift(msg);
  if (s.logs.length > 16) s.logs.pop();
}

export function saveState(s: GameState): void {
  s.lastTime = Date.now();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  } catch {
    // ignore storage quota errors
  }
}

export function loadState(): { state: GameState; offlineGain: number; offlineMins: number } {
  const fallback = createDefaultState();
  try {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem('pttt_v02_save');
    if (!raw) return { state: fallback, offlineGain: 0, offlineMins: 0 };
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const state: GameState = { ...fallback, ...parsed };
    state.realm = Math.max(0, Math.min(REALMS.length - 1, state.realm));
    const awaySec = Math.max(0, Math.min(OFFLINE_CAP_SEC, (Date.now() - (state.lastTime || Date.now())) / 1000));
    if (awaySec >= 30) {
      const gainedQi = Math.floor(getQiRate(state) * awaySec);
      const gainedSeed = awaySec * (1.3 + state.soilLevel * 0.45);
      state.qi += gainedQi;
      state.seedProgress = Math.min(100, state.seedProgress + gainedSeed);
      const mins = Math.floor(awaySec / 60);
      if (gainedQi > 0) {
        addLog(state, `Thiền định offline ${mins} phút: +${fmt(gainedQi)} Linh khí.`);
      }
      return { state, offlineGain: gainedQi, offlineMins: mins };
    }
    return { state, offlineGain: 0, offlineMins: 0 };
  } catch {
    return { state: fallback, offlineGain: 0, offlineMins: 0 };
  }
}

export function resolveEncounterChoice(s: GameState, choice: 'safe' | 'risky'): string | null {
  if (s.activeEncounter === null) return null;
  const enc = ENCOUNTERS[s.activeEncounter];
  const msg = enc[choice].resolve({
    qiRate: getQiRate(s),
    addQi: (n) => { s.qi = Math.max(0, s.qi + n); },
    addStones: (n) => { s.stones = Math.max(0, s.stones + n); },
    addHerbs: (n) => { s.herbs = Math.max(0, s.herbs + n); },
    addSeed: (pct) => { s.seedProgress = Math.min(100, s.seedProgress + pct); },
    herbs: s.herbs,
  });
  s.activeEncounter = null;
  s.encounterCooldown = 30;
  addLog(s, `Kỳ ngộ (${enc.title}): ${msg}`);
  return msg;
}
