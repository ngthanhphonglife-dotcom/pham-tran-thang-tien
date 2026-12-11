// Phàm Trần Thăng Tiên v0.2 — Playable Mobile Idle Cultivation Engine
(function () {
  const SAVE_KEY = 'pttt_v02_save';
  const OFFLINE_CAP_SEC = 8 * 3600;

  const REALMS = [
    { name: 'Phàm Nhân', need: 20, baseRate: 1, chance: 100 },
    { name: 'Luyện Khí Tầng 1', need: 80, baseRate: 2, chance: 100 },
    { name: 'Luyện Khí Tầng 2', need: 260, baseRate: 4, chance: 100 },
    { name: 'Luyện Khí Tầng 3', need: 750, baseRate: 8, chance: 95 },
    { name: 'Luyện Khí Viên Mãn', need: 2000, baseRate: 15, chance: 85 },
    { name: 'Trúc Cơ Sơ Kỳ', need: 5500, baseRate: 30, chance: 75 },
    { name: 'Trúc Cơ Trung Kỳ', need: 14000, baseRate: 60, chance: 65 },
    { name: 'Kim Đan Sơ Kỳ', need: Infinity, baseRate: 120, chance: 0 }
  ];

  const TECHNIQUES = [
    { id: 'tho_nap', name: 'Thổ Nạp Cơ Bản', desc: '+1 Linh khí mỗi lần chạm thiền định', currency: 'qi', baseCost: 12, scale: 1.55, tapAdd: 1, rateAdd: 0 },
    { id: 'thanh_phong', name: 'Thanh Phong Dẫn Khí Quyết', desc: '+2 Linh khí / giây tự động', currency: 'qi', baseCost: 30, scale: 1.6, tapAdd: 0, rateAdd: 2 },
    { id: 'quat_la_co', name: 'Quạt Lá Cọ Tụ Linh', desc: '+5 Linh khí / giây và +1 mỗi chạm', currency: 'stones', baseCost: 25, scale: 1.65, tapAdd: 1, rateAdd: 5 },
    { id: 'moc_linh', name: 'Mộc Linh Tâm Kinh', desc: '+15 Linh khí / giây (hòa hợp Hạt Giống)', currency: 'stones', baseCost: 70, scale: 1.7, tapAdd: 0, rateAdd: 15 },
    { id: 'tu_linh_tran', name: 'Tụ Linh Trận Bàn', desc: '+45 Linh khí / giây đặt quanh sân nhà', currency: 'stones', baseCost: 200, scale: 1.75, tapAdd: 0, rateAdd: 45 }
  ];

  const ENCOUNTERS = [
    {
      title: 'Lão dược sư ven suối Thanh Khê',
      text: 'Một lão dược sư tóc bạc dừng chân bên cầu gỗ, hỏi xem quanh đây có cây cỏ lạ nào không.',
      safe: {
        label: 'Cẩn trọng: Chỉ đường ra triền đồi',
        run: (s) => {
          const gain = Math.max(15, Math.floor(getQiRate() * 25));
          s.qi += gain;
          return `Lão dược sư gật đầu cảm tạ, tặng bạn ít trà rừng giúp tỉnh táo (+${fmt(gain)} Linh khí).`;
        }
      },
      risky: {
        label: 'Mạo hiểm: Hỏi xin phương thuốc bí truyền',
        run: (s) => {
          if (Math.random() < 0.65) {
            s.herbs += 3;
            s.stones += 20;
            return 'Lão thấy bạn thật thà, truyền cho cách hái cỏ quý (+3 Linh Thảo, +20 Linh Thạch)!';
          }
          const loss = Math.min(s.qi, Math.floor(getQiRate() * 10));
          s.qi -= loss;
          return `Lão mỉm cười lắc đầu bỏ đi, bạn hơi mất tập trung (-${fmt(loss)} Linh khí).`;
        }
      }
    },
    {
      title: 'Ánh sáng xanh trong rừng trúc',
      text: 'Chiều muộn, phía sâu trong rừng trúc sau làng bỗng lóe lên một tia sáng xanh nhạt.',
      safe: {
        label: 'Cẩn trọng: Đứng xa quan sát rồi về nhà',
        run: (s) => {
          s.stones += 12;
          return 'Trên đường quay về, bạn nhặt được mảnh đá ấm rơi bên bờ suối (+12 Linh Thạch).';
        }
      },
      risky: {
        label: 'Mạo hiểm: Bước vào rừng trúc xem thử',
        run: (s) => {
          if (Math.random() < 0.6) {
            const gain = Math.max(35, Math.floor(getQiRate() * 55));
            s.qi += gain;
            s.herbs += 2;
            return `Đó là một gốc Thanh Lộ Thảo mọc tự nhiên! (+${fmt(gain)} Linh khí, +2 Linh Thảo)`;
          }
          return 'Rừng trúc sương dày, bạn cẩn thận rút lui tay không nhưng may mắn bình an.';
        }
      }
    },
    {
      title: 'Mưa đêm trên mái tranh',
      text: 'Cơn mưa đầu hạ đổ xuống Thanh Khê Thôn, không khí mát lạnh đầy linh khí.',
      safe: {
        label: 'Cẩn trọng: Đóng cửa tĩnh tọa nghe mưa',
        run: (s) => {
          const gain = Math.max(20, Math.floor(getQiRate() * 35));
          s.qi += gain;
          return `Tâm cảnh lắng dịu theo tiếng mưa (+${fmt(gain)} Linh khí).`;
        }
      },
      risky: {
        label: 'Mạo hiểm: Ra hiên hứng sương mưa tưới Hạt Giống',
        run: (s) => {
          s.seedProgress = Math.min(100, s.seedProgress + 60);
          s.herbs += 1;
          return 'Hạt Giống Kỳ Lạ hấp thu sương mưa rất nhanh (+60% trưởng thành, +1 Linh Thảo)!';
        }
      }
    },
    {
      title: 'Thương nhân Sương Lam ghé làng',
      text: 'Một thương nhân mặc áo vải xám bày sạp nhỏ đầu làng, rao bán đủ loại đồ tu tiên cũ.',
      safe: {
        label: 'Cẩn trọng: Đứng nghe chuyện phường thị',
        run: (s) => {
          s.stones += 15;
          return 'Nghe được tin tức về Vân Mộc Tông và nhặt được vài mảnh linh thạch vụn (+15 Linh Thạch).';
        }
      },
      risky: {
        label: 'Mạo hiểm: Đổi 2 Linh Thảo lấy túi đồ bí ẩn',
        run: (s) => {
          if (s.herbs < 2) {
            return 'Bạn chưa đủ 2 Linh Thảo nên đành mỉm cười hẹn dịp khác.';
          }
          s.herbs -= 2;
          if (Math.random() < 0.7) {
            s.stones += 55;
            return 'Trong túi là mảnh linh thạch thượng hạng! (+55 Linh Thạch)';
          }
          const gain = Math.max(25, Math.floor(getQiRate() * 30));
          s.qi += gain;
          return `Trong túi là một lá bùa tụ khí cũ, dùng ngay được (+${fmt(gain)} Linh khí).`;
        }
      }
    }
  ];

  // Minimal Web Audio API soft pentatonic chimes
  let audioCtx = null;
  function playTone(freq, dur = 0.12, type = 'sine', vol = 0.06) {
    if (!state.sound) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  function defaultState() {
    return {
      qi: 0,
      realm: 0,
      stones: 0,
      herbs: 0,
      techLevels: {},
      seedProgress: 20, // 0..100
      soilLevel: 1,
      furnaceLevel: 0,
      breakBonus: 0,
      encounterCooldown: 0,
      activeEncounter: null,
      sound: true,
      logs: ['Diệp Vân Sinh nhặt được Hạt Giống Kỳ Lạ bên bờ suối Thanh Khê.'],
      lastTime: Date.now()
    };
  }

  let state = defaultState();
  let spriteTimeout = null;

  function fmt(n) {
    if (!Number.isFinite(n)) return '∞';
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e4) return (n / 1e3).toFixed(1) + 'K';
    return Math.floor(n).toLocaleString('vi-VN');
  }

  function getTapPower() {
    let power = 1 + state.realm;
    TECHNIQUES.forEach((t) => {
      power += (state.techLevels[t.id] || 0) * t.tapAdd;
    });
    return power;
  }

  function getQiRate() {
    let rate = REALMS[state.realm].baseRate;
    TECHNIQUES.forEach((t) => {
      rate += (state.techLevels[t.id] || 0) * t.rateAdd;
    });
    return rate;
  }

  function getTechCost(t) {
    const lv = state.techLevels[t.id] || 0;
    return Math.floor(t.baseCost * Math.pow(t.scale, lv));
  }

  function getSoilCost() {
    return Math.floor(35 * Math.pow(1.85, state.soilLevel - 1));
  }

  function getFurnaceCost() {
    return Math.floor(60 * Math.pow(2.1, state.furnaceLevel));
  }

  function getBreakChance() {
    const base = REALMS[state.realm].chance;
    return Math.min(100, base + state.breakBonus);
  }

  function addLog(msg) {
    state.logs.unshift(msg);
    if (state.logs.length > 14) state.logs.pop();
  }

  function setSpeech(msg, spriteSrc, durationMs = 2200) {
    const speechEl = document.getElementById('stage-speech');
    const charEl = document.getElementById('char-sprite');
    if (speechEl) speechEl.textContent = msg;
    if (spriteSrc && charEl) {
      charEl.src = spriteSrc;
      clearTimeout(spriteTimeout);
      spriteTimeout = setTimeout(() => {
        charEl.src = '../img/van_sinh_thien.png';
      }, durationMs);
    }
  }

  function spawnFloat(text, x, y) {
    const stage = document.getElementById('stage');
    if (!stage) return;
    const el = document.createElement('div');
    el.className = 'float-text';
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    stage.appendChild(el);
    setTimeout(() => el.remove(), 860);
  }

  function save() {
    state.lastTime = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      state = Object.assign(defaultState(), parsed);
      const awaySec = Math.max(0, Math.min(OFFLINE_CAP_SEC, (Date.now() - (state.lastTime || Date.now())) / 1000));
      if (awaySec >= 30) {
        const gainedQi = Math.floor(getQiRate() * awaySec);
        const gainedSeed = Math.min(100 - state.seedProgress, awaySec * (1.2 + state.soilLevel * 0.4));
        state.qi += gainedQi;
        state.seedProgress = Math.min(100, state.seedProgress + gainedSeed);
        if (gainedQi > 0) {
          const mins = Math.floor(awaySec / 60);
          const modalText = document.getElementById('offline-text');
          if (modalText) {
            modalText.textContent = `Trong ${mins} phút bạn vắng mặt, Diệp Vân Sinh vẫn kiên trì thiền định và tích lũy được +${fmt(gainedQi)} Linh khí!`;
          }
          document.getElementById('offline-modal').classList.add('open');
          addLog(`Thiền định offline ${mins} phút: +${fmt(gainedQi)} Linh khí.`);
        }
      }
    } catch (_) {}
  }

  // Actions
  function handleTapStage(e) {
    if (e.target.closest('#pot-btn')) return;
    const power = getTapPower();
    state.qi += power;
    playTone(523.25 + (Math.random() * 80 - 40), 0.09, 'triangle', 0.045);

    const stage = document.getElementById('stage');
    const rect = stage.getBoundingClientRect();
    const x = (e.clientX ? e.clientX - rect.left : rect.width / 2);
    const y = (e.clientY ? e.clientY - rect.top : rect.height / 2);
    spawnFloat(`+${fmt(power)} Linh khí`, x, Math.max(36, y - 10));

    const charEl = document.getElementById('char-sprite');
    const aura = document.getElementById('aura-ring');
    charEl.classList.add('tap-pop');
    aura.classList.add('pulse');
    setTimeout(() => {
      charEl.classList.remove('tap-pop');
      aura.classList.remove('pulse');
    }, 120);

    renderTop();
  }

  function attemptBreakthrough() {
    const cur = REALMS[state.realm];
    if (state.realm >= REALMS.length - 1 || state.qi < cur.need) return;
    state.qi -= cur.need;
    const chance = getBreakChance();
    const roll = Math.random() * 100;
    state.breakBonus = 0;

    if (roll <= chance) {
      state.realm += 1;
      const next = REALMS[state.realm];
      playTone(587.33, 0.14, 'sine', 0.07);
      setTimeout(() => playTone(880, 0.24, 'sine', 0.08), 110);
      setSpeech(`Đột phá thành công lên ${next.name}! Linh khí tuôn trào!`, '../img/van_sinh_cuoi_to.png', 2800);
      addLog(`Đột phá thành công: đạt cảnh giới ${next.name}!`);
    } else {
      playTone(220, 0.22, 'sawtooth', 0.04);
      const refund = Math.floor(cur.need * 0.35);
      state.qi += refund;
      setSpeech(`Bình cảnh còn vững, lần sau dùng thêm Hộ Mạch Đan nhé! (Hoàn ${fmt(refund)} Linh khí)`, '../img/van_sinh_ngac_nhien.png', 2800);
      addLog(`Đột phá thất bại (${chance}%), giữ lại ${fmt(refund)} Linh khí.`);
    }
    save();
    renderAll();
  }

  function waterSeed() {
    const cost = Math.max(10, Math.floor(getQiRate() * 8));
    if (state.qi < cost || state.seedProgress >= 100) return;
    state.qi -= cost;
    state.seedProgress = Math.min(100, state.seedProgress + 28);
    playTone(659.25, 0.1, 'sine', 0.05);
    setSpeech('Hạt giống uống linh khí, lá non xanh mướt hẳn lên!', '../img/van_sinh_cuoi_nhe.png', 1800);
    renderAll();
  }

  function harvestSeed() {
    if (state.seedProgress < 100) return;
    const yieldHerbs = state.soilLevel;
    const bonusQi = Math.floor(getQiRate() * 15);
    state.herbs += yieldHerbs;
    state.qi += bonusQi;
    state.seedProgress = 0;
    playTone(783.99, 0.15, 'triangle', 0.07);
    setSpeech(`Thu hoạch +${yieldHerbs} Thanh Lộ Thảo và +${fmt(bonusQi)} Linh khí!`, '../img/van_sinh_cuoi_to.png', 2200);
    addLog(`Thu hoạch Hạt Giống Kỳ Lạ: +${yieldHerbs} Linh Thảo, +${fmt(bonusQi)} Linh khí.`);
    save();
    renderAll();
  }

  function upgradeSoil() {
    const cost = getSoilCost();
    if (state.stones < cost) return;
    state.stones -= cost;
    state.soilLevel += 1;
    playTone(698.46, 0.14, 'sine', 0.06);
    addLog(`Nâng cấp Linh Thổ lên Cấp ${state.soilLevel} (mỗi lần thu hoạch +${state.soilLevel} Linh Thảo).`);
    save();
    renderAll();
  }

  function buyTech(id) {
    const t = TECHNIQUES.find((x) => x.id === id);
    if (!t) return;
    const cost = getTechCost(t);
    if (t.currency === 'qi') {
      if (state.qi < cost) return;
      state.qi -= cost;
    } else {
      if (state.stones < cost) return;
      state.stones -= cost;
    }
    state.techLevels[id] = (state.techLevels[id] || 0) + 1;
    playTone(659.25, 0.12, 'triangle', 0.06);
    setSpeech(`Đã lĩnh hội ${t.name} tầng ${state.techLevels[id]}!`, '../img/van_sinh_cuoi_nhe.png', 1800);
    addLog(`Nâng cấp ${t.name} lên Tầng ${state.techLevels[id]}.`);
    save();
    renderAll();
  }

  function brewQiPill() {
    if (state.herbs < 3) return;
    state.herbs -= 3;
    const mult = 1 + state.furnaceLevel * 0.5;
    const gain = Math.max(40, Math.floor(getQiRate() * 120 * mult));
    state.qi += gain;
    playTone(740, 0.14, 'sine', 0.07);
    setSpeech(`Luyện thành Ngưng Khí Đan! Uống vào tăng +${fmt(gain)} Linh khí!`, '../img/van_sinh_cuoi_to.png', 2200);
    addLog(`Luyện & dùng Ngưng Khí Đan: +${fmt(gain)} Linh khí.`);
    save();
    renderAll();
  }

  function brewBreakPill() {
    if (state.herbs < 5 || getBreakChance() >= 100) return;
    state.herbs -= 5;
    state.breakBonus += 25;
    playTone(830, 0.14, 'sine', 0.07);
    setSpeech(`Luyện thành Hộ Mạch Đan! Tỷ lệ đột phá hiện tại: ${getBreakChance()}%.`, '../img/van_sinh_cuoi_nhe.png', 2200);
    addLog(`Dùng Hộ Mạch Đan: tỷ lệ đột phá lên ${getBreakChance()}%.`);
    save();
    renderAll();
  }

  function sellHerbs(all) {
    if (state.herbs < 1) return;
    const qty = all ? state.herbs : 1;
    const gain = qty * 15;
    state.herbs -= qty;
    state.stones += gain;
    playTone(587.33, 0.1, 'triangle', 0.05);
    addLog(`Bán ${qty} Linh Thảo tại Sương Lam Phường Thị (+${fmt(gain)} Linh Thạch).`);
    save();
    renderAll();
  }

  function upgradeFurnace() {
    const cost = getFurnaceCost();
    if (state.stones < cost) return;
    state.stones -= cost;
    state.furnaceLevel += 1;
    playTone(698.46, 0.14, 'sine', 0.06);
    addLog(`Mua/nâng Lò Đan Đồng Cổ Cấp ${state.furnaceLevel} (+${state.furnaceLevel * 50}% hiệu quả Ngưng Khí Đan).`);
    save();
    renderAll();
  }

  function triggerEncounter() {
    if (state.encounterCooldown > 0 || state.activeEncounter !== null) return;
    state.activeEncounter = Math.floor(Math.random() * ENCOUNTERS.length);
    setSpeech('Ơ kìa, phía trước Thanh Khê Thôn có chuyện lạ!', '../img/van_sinh_ngac_nhien.png', 2500);
    renderEncounterPane();
  }

  function resolveEncounter(choice) {
    if (state.activeEncounter === null) return;
    const enc = ENCOUNTERS[state.activeEncounter];
    const resultMsg = enc[choice].run(state);
    state.activeEncounter = null;
    state.encounterCooldown = 30;
    playTone(659.25, 0.14, 'sine', 0.06);
    setSpeech(resultMsg, '../img/van_sinh_cuoi_nhe.png', 3200);
    addLog(`Kỳ ngộ (${enc.title}): ${resultMsg}`);
    save();
    renderAll();
  }

  // Rendering
  function renderTop() {
    const cur = REALMS[state.realm];
    document.getElementById('hud-realm').textContent = cur.name;
    document.getElementById('hud-qi').textContent = fmt(state.qi);
    document.getElementById('hud-rate').textContent = `+${fmt(getQiRate())}/s · Chạm +${fmt(getTapPower())}`;
    document.getElementById('hud-stones').textContent = fmt(state.stones);
    document.getElementById('hud-herbs').textContent = fmt(state.herbs);

    const pct = cur.need === Infinity ? 100 : Math.min(100, (state.qi / cur.need) * 100);
    document.getElementById('qi-fill').style.width = pct + '%';
    document.getElementById('qi-need-text').textContent =
      cur.need === Infinity ? 'Đã đạt đỉnh bản v0.2' : `${fmt(state.qi)} / ${fmt(cur.need)} Linh khí`;
    document.getElementById('break-chance-text').textContent =
      cur.need === Infinity ? 'Kim Đan' : `Tỷ lệ: ${getBreakChance()}%`;

    const breakBtn = document.getElementById('btn-break');
    breakBtn.disabled = cur.need === Infinity || state.qi < cur.need;
    breakBtn.textContent = cur.need === Infinity ? 'Đỉnh v0.2' : 'Đột Phá';

    // Pot on stage
    const potBtn = document.getElementById('pot-btn');
    const potBadge = document.getElementById('pot-badge');
    const ready = state.seedProgress >= 100;
    potBtn.classList.toggle('ready', ready);
    potBadge.textContent = ready ? 'Thu hoạch!' : `${Math.floor(state.seedProgress)}%`;

    document.getElementById('dot-seed').classList.toggle('show', ready);
    document.getElementById('dot-enc').classList.toggle('show', state.encounterCooldown <= 0);
  }

  function renderTechPane() {
    const list = document.getElementById('tech-list');
    list.innerHTML = '';
    TECHNIQUES.forEach((t) => {
      const lv = state.techLevels[t.id] || 0;
      const cost = getTechCost(t);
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
      card.querySelector('button').addEventListener('click', () => buyTech(t.id));
      list.appendChild(card);
    });
  }

  function renderSeedPane() {
    const waterCost = Math.max(10, Math.floor(getQiRate() * 8));
    const soilCost = getSoilCost();
    const ready = state.seedProgress >= 100;
    const stageName = state.seedProgress < 40 ? 'Hạt mầm nhỏ' : state.seedProgress < 100 ? 'Chồi non xanh biếc' : 'Thanh Lộ Thảo đã chín!';

    document.getElementById('seed-stage-name').textContent = `${stageName} (${Math.floor(state.seedProgress)}%)`;
    document.getElementById('seed-bar-fill').style.width = Math.min(100, state.seedProgress) + '%';
    document.getElementById('seed-yield-desc').textContent = `Linh Thổ Cấp ${state.soilLevel} · Thu hoạch nhận +${state.soilLevel} Linh Thảo & thưởng Linh khí`;

    const waterBtn = document.getElementById('btn-water');
    waterBtn.textContent = `Tưới Linh Khí (${fmt(waterCost)})`;
    waterBtn.disabled = state.qi < waterCost || ready;

    const harvestBtn = document.getElementById('btn-harvest');
    harvestBtn.disabled = !ready;

    const soilBtn = document.getElementById('btn-soil');
    soilBtn.innerHTML = `${fmt(soilCost)}<br>Linh Thạch`;
    soilBtn.disabled = state.stones < soilCost;
  }

  function renderMarketPane() {
    const mult = 1 + state.furnaceLevel * 0.5;
    const qiGain = Math.max(40, Math.floor(getQiRate() * 120 * mult));
    document.getElementById('qi-pill-desc').textContent = `Tốn 3 Linh Thảo → nhận ngay +${fmt(qiGain)} Linh khí`;
    document.getElementById('btn-qi-pill').disabled = state.herbs < 3;

    const breakBtn = document.getElementById('btn-break-pill');
    breakBtn.disabled = state.herbs < 5 || getBreakChance() >= 100;

    document.getElementById('btn-sell-1').disabled = state.herbs < 1;
    const sellAllBtn = document.getElementById('btn-sell-all');
    sellAllBtn.disabled = state.herbs < 1;
    sellAllBtn.textContent = state.herbs > 0 ? `Bán hết (+${fmt(state.herbs * 15)})` : 'Bán hết';

    const fCost = getFurnaceCost();
    document.getElementById('furnace-title').textContent = `Lò Đan Đồng Cổ (Cấp ${state.furnaceLevel})`;
    const fBtn = document.getElementById('btn-furnace');
    fBtn.innerHTML = `${fmt(fCost)}<br>Linh Thạch`;
    fBtn.disabled = state.stones < fCost;
  }

  function renderEncounterPane() {
    const box = document.getElementById('encounter-active');
    const roamBtn = document.getElementById('btn-roam');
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
      document.getElementById('enc-safe').addEventListener('click', () => resolveEncounter('safe'));
      document.getElementById('enc-risky').addEventListener('click', () => resolveEncounter('risky'));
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

    const logEl = document.getElementById('log-list');
    logEl.innerHTML = state.logs.map((line) => `<li>${line}</li>`).join('');
  }

  function renderAll() {
    renderTop();
    renderTechPane();
    renderSeedPane();
    renderMarketPane();
    renderEncounterPane();
  }

  // Init & Loop
  document.addEventListener('DOMContentLoaded', () => {
    load();

    document.getElementById('stage').addEventListener('pointerdown', handleTapStage);
    document.getElementById('pot-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.seedProgress >= 100) {
        harvestSeed();
      } else {
        switchTab('pane-seed');
      }
    });
    document.getElementById('btn-break').addEventListener('click', attemptBreakthrough);
    document.getElementById('btn-water').addEventListener('click', waterSeed);
    document.getElementById('btn-harvest').addEventListener('click', harvestSeed);
    document.getElementById('btn-soil').addEventListener('click', upgradeSoil);
    document.getElementById('btn-qi-pill').addEventListener('click', brewQiPill);
    document.getElementById('btn-break-pill').addEventListener('click', brewBreakPill);
    document.getElementById('btn-sell-1').addEventListener('click', () => sellHerbs(false));
    document.getElementById('btn-sell-all').addEventListener('click', () => sellHerbs(true));
    document.getElementById('btn-furnace').addEventListener('click', upgradeFurnace);
    document.getElementById('btn-roam').addEventListener('click', triggerEncounter);

    const soundBtn = document.getElementById('btn-sound');
    soundBtn.textContent = state.sound ? '🔊' : '🔇';
    soundBtn.addEventListener('click', () => {
      state.sound = !state.sound;
      soundBtn.textContent = state.sound ? '🔊' : '🔇';
      save();
    });

    document.getElementById('btn-close-offline').addEventListener('click', () => {
      document.getElementById('offline-modal').classList.remove('open');
    });

    document.getElementById('btn-reset').addEventListener('click', () => {
      if (confirm('Bạn có chắc muốn xóa tiến trình hiện tại để tu luyện lại từ đầu không?')) {
        state = defaultState();
        save();
        renderAll();
      }
    });

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.target));
    });

    function switchTab(id) {
      document.querySelectorAll('.nav-tab').forEach((b) => b.classList.toggle('active', b.dataset.target === id));
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('active', p.id === id));
    }

    renderAll();

    // Main 0.5s game tick
    let saveTick = 0;
    setInterval(() => {
      const dt = 0.5;
      state.qi += getQiRate() * dt;
      if (state.seedProgress < 100) {
        state.seedProgress = Math.min(100, state.seedProgress + (1.4 + state.soilLevel * 0.45) * dt);
      }
      if (state.encounterCooldown > 0) {
        state.encounterCooldown = Math.max(0, state.encounterCooldown - dt);
      }
      saveTick += dt;
      if (saveTick >= 5) {
        save();
        saveTick = 0;
      }
      renderAll();
    }, 500);

    window.addEventListener('beforeunload', save);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) save();
    });
  });
})();
