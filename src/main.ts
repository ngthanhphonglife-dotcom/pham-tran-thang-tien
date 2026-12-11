import './style.css';
import { ENCOUNTERS, REALMS, TECHNIQUES, fmt } from './game/data';
import { hapticLight, hapticSuccess, hapticWarning, playTone } from './game/audio';
import {
  GameState,
  addLog,
  createDefaultState,
  getBreakChance,
  getFurnaceCost,
  getQiRate,
  getSoilCost,
  getTapPower,
  getTechCost,
  loadState,
  resolveEncounterChoice,
  saveState,
} from './game/state';
import { CultivationStage, ExpressionKey } from './game/stage';

const { state: loaded, offlineGain, offlineMins } = loadState();
let state: GameState = loaded;

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

let stage: CultivationStage;

function setSpeech(msg: string, expr?: ExpressionKey, durationMs = 2200): void {
  $('stage-speech').textContent = msg;
  if (expr && stage) stage.setExpression(expr, durationMs);
}

function switchTab(id: string): void {
  document.querySelectorAll<HTMLButtonElement>('.nav-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.target === id);
  });
  document.querySelectorAll<HTMLElement>('.tab-pane').forEach((p) => {
    p.classList.toggle('active', p.id === id);
  });
}

function renderTop(): void {
  const cur = REALMS[state.realm];
  $('hud-realm').textContent = cur.name;
  $('hud-qi').textContent = fmt(state.qi);
  $('hud-rate').textContent = `+${fmt(getQiRate(state))}/s · Chạm +${fmt(getTapPower(state))}`;
  $('hud-stones').textContent = fmt(state.stones);
  $('hud-herbs').textContent = fmt(state.herbs);

  const isMax = cur.need < 0;
  const pct = isMax ? 100 : Math.min(100, (state.qi / cur.need) * 100);
  $('qi-fill').style.width = `${pct}%`;
  $('qi-need-text').textContent = isMax
    ? 'Đã đạt đỉnh bản v0.3'
    : `${fmt(state.qi)} / ${fmt(cur.need)} Linh khí`;
  $('break-chance-text').textContent = isMax ? 'Kim Đan' : `Tỷ lệ: ${getBreakChance(state)}%`;

  const breakBtn = $<HTMLButtonElement>('btn-break');
  breakBtn.disabled = isMax || state.qi < cur.need;
  breakBtn.textContent = isMax ? 'Đỉnh v0.3' : 'Đột Phá';

  const ready = state.seedProgress >= 100;
  const potPill = $('pot-pill');
  potPill.classList.toggle('ready', ready);
  potPill.textContent = ready ? '🌱 Thu hoạch!' : `🌱 ${Math.floor(state.seedProgress)}%`;
  if (stage) stage.setSeedReady(ready);

  $('dot-seed').classList.toggle('show', ready);
  $('dot-enc').classList.toggle('show', state.encounterCooldown <= 0);
}

function renderTechPane(): void {
  const list = $('tech-list');
  list.innerHTML = '';
  for (const t of TECHNIQUES) {
    const lv = state.techLevels[t.id] || 0;
    const cost = getTechCost(state, t.id);
    const canAfford = t.currency === 'qi' ? state.qi >= cost : state.stones >= cost;
    const unit = t.currency === 'qi' ? 'Linh khí' : 'Linh Thạch';
    const card = document.createElement('div');
    card.className = 'game-card';
    card.innerHTML = `
      <div class="card-info">
        <h4>${t.name} <span style="color:var(--jade-dark);font-size:0.8rem;">(Tầng ${lv})</span></h4>
        <p>${t.desc}</p>
      </div>
      <button type="button" class="action-btn ${t.currency === 'stones' ? 'jade' : ''}" ${canAfford ? '' : 'disabled'}>
        ${fmt(cost)}<br>${unit}
      </button>
    `;
    card.querySelector('button')!.addEventListener('click', () => buyTech(t.id));
    list.appendChild(card);
  }
}

function renderSeedPane(): void {
  const waterCost = Math.max(10, Math.floor(getQiRate(state) * 8));
  const soilCost = getSoilCost(state);
  const ready = state.seedProgress >= 100;
  const stageName =
    state.seedProgress < 40
      ? 'Hạt mầm nhỏ'
      : state.seedProgress < 100
        ? 'Chồi non xanh biếc'
        : 'Thanh Lộ Thảo đã chín!';

  $('seed-stage-name').textContent = `${stageName} (${Math.floor(state.seedProgress)}%)`;
  $('seed-bar-fill').style.width = `${Math.min(100, state.seedProgress)}%`;
  $('seed-yield-desc').textContent = `Linh Thổ Cấp ${state.soilLevel} · Thu hoạch nhận +${state.soilLevel} Linh Thảo & thưởng Linh khí`;

  const waterBtn = $<HTMLButtonElement>('btn-water');
  waterBtn.textContent = `Tưới Linh Khí (${fmt(waterCost)})`;
  waterBtn.disabled = state.qi < waterCost || ready;

  $<HTMLButtonElement>('btn-harvest').disabled = !ready;

  const soilBtn = $<HTMLButtonElement>('btn-soil');
  soilBtn.innerHTML = `${fmt(soilCost)}<br>Linh Thạch`;
  soilBtn.disabled = state.stones < soilCost;
}

function renderMarketPane(): void {
  const mult = 1 + state.furnaceLevel * 0.5;
  const qiGain = Math.max(40, Math.floor(getQiRate(state) * 120 * mult));
  $('qi-pill-desc').textContent = `Tốn 3 Linh Thảo → nhận ngay +${fmt(qiGain)} Linh khí`;
  $<HTMLButtonElement>('btn-qi-pill').disabled = state.herbs < 3;

  $<HTMLButtonElement>('btn-break-pill').disabled = state.herbs < 5 || getBreakChance(state) >= 100;
  $<HTMLButtonElement>('btn-sell-1').disabled = state.herbs < 1;

  const sellAllBtn = $<HTMLButtonElement>('btn-sell-all');
  sellAllBtn.disabled = state.herbs < 1;
  sellAllBtn.textContent = state.herbs > 0 ? `Bán hết (+${fmt(state.herbs * 15)})` : 'Bán hết';

  const fCost = getFurnaceCost(state);
  $('furnace-title').textContent = `Lò Đan Đồng Cổ (Cấp ${state.furnaceLevel})`;
  const fBtn = $<HTMLButtonElement>('btn-furnace');
  fBtn.innerHTML = `${fmt(fCost)}<br>Linh Thạch`;
  fBtn.disabled = state.stones < fCost;
}

function renderEncounterPane(): void {
  const box = $('encounter-active');
  const roamBtn = $<HTMLButtonElement>('btn-roam');
  if (state.activeEncounter !== null) {
    const enc = ENCOUNTERS[state.activeEncounter];
    box.style.display = 'block';
    box.innerHTML = `
      <h4>${enc.title}</h4>
      <p>${enc.text}</p>
      <div class="btn-row">
        <button type="button" class="action-btn jade" id="enc-safe">${enc.safe.label}</button>
        <button type="button" class="action-btn" id="enc-risky">${enc.risky.label}</button>
      </div>
    `;
    $('enc-safe').addEventListener('click', () => handleEncounterChoice('safe'));
    $('enc-risky').addEventListener('click', () => handleEncounterChoice('risky'));
    roamBtn.disabled = true;
    roamBtn.textContent = 'Hãy chọn hướng xử lý bên trên';
  } else {
    box.style.display = 'none';
    roamBtn.disabled = state.encounterCooldown > 0;
    roamBtn.textContent =
      state.encounterCooldown > 0
        ? `Nghỉ chân (${Math.ceil(state.encounterCooldown)}s)`
        : 'Dạo quanh Thanh Khê Thôn';
  }

  $('log-list').innerHTML = state.logs.map((line) => `<li>${line}</li>`).join('');
}

function renderAll(): void {
  renderTop();
  renderTechPane();
  renderSeedPane();
  renderMarketPane();
  renderEncounterPane();
}

// Actions
function handleTapStage(x: number, y: number): void {
  const power = getTapPower(state);
  state.qi += power;
  playTone(state.sound, 523.25 + (Math.random() * 80 - 40), 0.09, 'triangle', 0.045);
  hapticLight();
  stage.spawnTapFeedback(x, y, `+${fmt(power)} Linh khí`);
  renderTop();
}

function attemptBreakthrough(): void {
  const cur = REALMS[state.realm];
  if (cur.need < 0 || state.qi < cur.need) return;
  state.qi -= cur.need;
  const chance = getBreakChance(state);
  state.breakBonus = 0;

  if (Math.random() * 100 <= chance) {
    state.realm += 1;
    const next = REALMS[state.realm];
    playTone(state.sound, 587.33, 0.14, 'sine', 0.07);
    window.setTimeout(() => playTone(state.sound, 880, 0.25, 'sine', 0.08), 110);
    hapticSuccess();
    stage.playBreakthroughBurst();
    setSpeech(`Đột phá thành công lên ${next.name}!`, 'cuoi_to', 2800);
    addLog(state, `Đột phá thành công: đạt cảnh giới ${next.name}!`);
  } else {
    playTone(state.sound, 220, 0.22, 'sawtooth', 0.04);
    hapticWarning();
    const refund = Math.floor(cur.need * 0.35);
    state.qi += refund;
    setSpeech(`Bình cảnh còn vững! Dùng thêm Hộ Mạch Đan nhé (Hoàn ${fmt(refund)} Linh khí).`, 'ngac_nhien', 2800);
    addLog(state, `Đột phá thất bại (${chance}%), giữ lại ${fmt(refund)} Linh khí.`);
  }
  saveState(state);
  renderAll();
}

function waterSeed(): void {
  const cost = Math.max(10, Math.floor(getQiRate(state) * 8));
  if (state.qi < cost || state.seedProgress >= 100) return;
  state.qi -= cost;
  state.seedProgress = Math.min(100, state.seedProgress + 28);
  playTone(state.sound, 659.25, 0.1, 'sine', 0.05);
  hapticLight();
  setSpeech('Hạt giống uống linh khí, lá non xanh mướt hẳn lên!', 'cuoi_nhe', 1800);
  renderAll();
}

function harvestSeed(): void {
  if (state.seedProgress < 100) return;
  const yieldHerbs = state.soilLevel;
  const bonusQi = Math.floor(getQiRate(state) * 15);
  state.herbs += yieldHerbs;
  state.qi += bonusQi;
  state.seedProgress = 0;
  playTone(state.sound, 783.99, 0.15, 'triangle', 0.07);
  hapticSuccess();
  setSpeech(`Thu hoạch +${yieldHerbs} Thanh Lộ Thảo & +${fmt(bonusQi)} Linh khí!`, 'cuoi_to', 2200);
  addLog(state, `Thu hoạch Hạt Giống Kỳ Lạ: +${yieldHerbs} Linh Thảo, +${fmt(bonusQi)} Linh khí.`);
  saveState(state);
  renderAll();
}

function upgradeSoil(): void {
  const cost = getSoilCost(state);
  if (state.stones < cost) return;
  state.stones -= cost;
  state.soilLevel += 1;
  playTone(state.sound, 698.46, 0.14, 'sine', 0.06);
  hapticLight();
  addLog(state, `Nâng cấp Linh Thổ lên Cấp ${state.soilLevel}.`);
  saveState(state);
  renderAll();
}

function buyTech(id: string): void {
  const t = TECHNIQUES.find((x) => x.id === id);
  if (!t) return;
  const cost = getTechCost(state, id);
  if (t.currency === 'qi') {
    if (state.qi < cost) return;
    state.qi -= cost;
  } else {
    if (state.stones < cost) return;
    state.stones -= cost;
  }
  state.techLevels[id] = (state.techLevels[id] || 0) + 1;
  playTone(state.sound, 659.25, 0.12, 'triangle', 0.06);
  hapticLight();
  setSpeech(`Đã lĩnh hội ${t.name} tầng ${state.techLevels[id]}!`, 'cuoi_nhe', 1800);
  addLog(state, `Nâng cấp ${t.name} lên Tầng ${state.techLevels[id]}.`);
  saveState(state);
  renderAll();
}

function brewQiPill(): void {
  if (state.herbs < 3) return;
  state.herbs -= 3;
  const mult = 1 + state.furnaceLevel * 0.5;
  const gain = Math.max(40, Math.floor(getQiRate(state) * 120 * mult));
  state.qi += gain;
  playTone(state.sound, 740, 0.14, 'sine', 0.07);
  hapticSuccess();
  setSpeech(`Uống Ngưng Khí Đan: tăng +${fmt(gain)} Linh khí!`, 'cuoi_to', 2200);
  addLog(state, `Luyện & dùng Ngưng Khí Đan: +${fmt(gain)} Linh khí.`);
  saveState(state);
  renderAll();
}

function brewBreakPill(): void {
  if (state.herbs < 5 || getBreakChance(state) >= 100) return;
  state.herbs -= 5;
  state.breakBonus += 25;
  playTone(state.sound, 830, 0.14, 'sine', 0.07);
  hapticSuccess();
  setSpeech(`Dùng Hộ Mạch Đan! Tỷ lệ đột phá: ${getBreakChance(state)}%.`, 'cuoi_nhe', 2200);
  addLog(state, `Dùng Hộ Mạch Đan: tỷ lệ đột phá lên ${getBreakChance(state)}%.`);
  saveState(state);
  renderAll();
}

function sellHerbs(all: boolean): void {
  if (state.herbs < 1) return;
  const qty = all ? state.herbs : 1;
  const gain = qty * 15;
  state.herbs -= qty;
  state.stones += gain;
  playTone(state.sound, 587.33, 0.1, 'triangle', 0.05);
  hapticLight();
  addLog(state, `Bán ${qty} Linh Thảo tại Sương Lam Phường Thị (+${fmt(gain)} Linh Thạch).`);
  saveState(state);
  renderAll();
}

function upgradeFurnace(): void {
  const cost = getFurnaceCost(state);
  if (state.stones < cost) return;
  state.stones -= cost;
  state.furnaceLevel += 1;
  playTone(state.sound, 698.46, 0.14, 'sine', 0.06);
  hapticLight();
  addLog(state, `Nâng Lò Đan Đồng Cổ lên Cấp ${state.furnaceLevel}.`);
  saveState(state);
  renderAll();
}

function triggerEncounter(): void {
  if (state.encounterCooldown > 0 || state.activeEncounter !== null) return;
  state.activeEncounter = Math.floor(Math.random() * ENCOUNTERS.length);
  setSpeech('Ơ kìa, phía trước Thanh Khê Thôn có chuyện lạ!', 'ngac_nhien', 2400);
  renderEncounterPane();
}

function handleEncounterChoice(choice: 'safe' | 'risky'): void {
  const msg = resolveEncounterChoice(state, choice);
  if (!msg) return;
  playTone(state.sound, 659.25, 0.14, 'sine', 0.06);
  hapticLight();
  setSpeech(msg, 'cuoi_nhe', 3200);
  saveState(state);
  renderAll();
}

async function boot(): Promise<void> {
  stage = new CultivationStage(
    (x, y) => handleTapStage(x, y),
    () => {
      if (state.seedProgress >= 100) harvestSeed();
      else switchTab('pane-seed');
    },
  );
  await stage.mount($('stage-host'));

  $('btn-break').addEventListener('click', attemptBreakthrough);
  $('btn-water').addEventListener('click', waterSeed);
  $('btn-harvest').addEventListener('click', harvestSeed);
  $('btn-soil').addEventListener('click', upgradeSoil);
  $('btn-qi-pill').addEventListener('click', brewQiPill);
  $('btn-break-pill').addEventListener('click', brewBreakPill);
  $('btn-sell-1').addEventListener('click', () => sellHerbs(false));
  $('btn-sell-all').addEventListener('click', () => sellHerbs(true));
  $('btn-furnace').addEventListener('click', upgradeFurnace);
  $('btn-roam').addEventListener('click', triggerEncounter);

  const soundBtn = $('btn-sound');
  soundBtn.textContent = state.sound ? '🔊' : '🔇';
  soundBtn.addEventListener('click', () => {
    state.sound = !state.sound;
    soundBtn.textContent = state.sound ? '🔊' : '🔇';
    saveState(state);
  });

  $('btn-close-offline').addEventListener('click', () => {
    $('offline-modal').classList.remove('open');
  });

  $('btn-reset').addEventListener('click', () => {
    if (window.confirm('Xóa tiến trình hiện tại để tu luyện lại từ đầu?')) {
      state = createDefaultState();
      saveState(state);
      renderAll();
    }
  });

  document.querySelectorAll<HTMLButtonElement>('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.target!));
  });

  if (offlineGain > 0) {
    $('offline-text').textContent = `Trong ${offlineMins} phút bạn vắng mặt, Diệp Vân Sinh vẫn kiên trì thiền định và tích lũy được +${fmt(offlineGain)} Linh khí!`;
    $('offline-modal').classList.add('open');
  }

  renderAll();

  let saveTick = 0;
  window.setInterval(() => {
    const dt = 0.5;
    state.qi += getQiRate(state) * dt;
    if (state.seedProgress < 100) {
      state.seedProgress = Math.min(100, state.seedProgress + (1.4 + state.soilLevel * 0.45) * dt);
    }
    if (state.encounterCooldown > 0) {
      state.encounterCooldown = Math.max(0, state.encounterCooldown - dt);
    }
    saveTick += dt;
    if (saveTick >= 5) {
      saveState(state);
      saveTick = 0;
    }
    renderAll();
  }, 500);

  window.addEventListener('beforeunload', () => saveState(state));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) saveState(state);
  });
}

void boot();
