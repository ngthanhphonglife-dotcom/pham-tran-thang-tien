import './style.css';
import { CHARACTERS, CharacterDef, REALMS, bi, fmt } from './game/data';
import { audioEngine, hapticLight, hapticSuccess, hapticWarning, playTone, type HeroAudioId } from './game/audio';
import { getHeroSkillKit } from './game/combatData';
import { SceneMode, WorldStage } from './game/titleStage';
import { VirtualJoystick } from './game/joystick';
import { InteractableDef } from './game/villageData';
import { MODULAR_BLUEPRINTS } from './game/modularData';
import { VillageHudState } from './game/villageWorld';
import { LoadingScene } from './game/loadingScene';
import { TitleScene } from './game/titleScene';
import { SelectScene } from './game/selectScene';
import { PrologueScene } from './game/prologueScene';
import { Lang, UI_TEXT, getLang, setLang, t } from './game/i18n';
import {
  EQUIP_CATALOG,
  EquipSlot,
  ITEMS,
  QUESTS,
  QuestActionKey,
  RECIPES,
  RegionId,
  RpgState,
  SLOT_NAMES,
  TIER_NAMES,
  WORLD_REGIONS,
  computeGearBonuses,
  countClaimableQuests,
  createDefaultRpgState,
  ensureRpgState,
  getActiveTrackedQuest,
} from './game/rpgSystems';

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
  rpg?: RpgState;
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
let lastNearbyKey = '';
let lastAmbience: 'valley' | 'bamboo' = 'valley';
let posSaveAccum = 0;

// Active RPG modal tab/selection state
let activeQuestTab: 'main' | 'daily' = 'main';
let activeCraftTab: 'alchemy' | 'forge' = 'alchemy';
let selectedWorldRegion: RegionId = 'thanh_khe_thon';

function loadProfile(): PlayerProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PlayerProfile & { realmIndex?: number };
    const rawRealm = Number.isFinite(parsed.realm)
      ? parsed.realm
      : Number.isFinite(parsed.realmIndex)
        ? Number(parsed.realmIndex)
        : 0;
    parsed.realm = Math.max(0, Math.min(REALMS.length - 1, Math.floor(rawRealm)));
    parsed.qi = Number.isFinite(parsed.qi) ? Math.max(0, parsed.qi) : 0;
    parsed.stones = Number.isFinite(parsed.stones) ? Math.max(0, parsed.stones) : 0;
    parsed.stamina = Number.isFinite(parsed.stamina) ? Math.max(0, parsed.stamina) : 100;
    if (!CHARACTERS.some((c) => c.id === parsed.characterId)) {
      parsed.characterId = CHARACTERS[0].id;
    }
    if (!parsed.daoHieu) {
      const ch = CHARACTERS.find((c) => c.id === parsed.characterId) || CHARACTERS[0];
      parsed.daoHieu = ch.name;
    }
    parsed.rpg = ensureRpgState(parsed.rpg);
    return parsed;
  } catch {
    return null;
  }
}

function getRpg(): RpgState {
  if (!profile) return createDefaultRpgState();
  if (!profile.rpg) profile.rpg = createDefaultRpgState();
  return profile.rpg;
}

function getMaxStamina(): number {
  const b = computeGearBonuses(getRpg());
  return 100 + b.maxStaminaBonus;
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
    getRpg().regionId = v.getRegionId();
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

function addItemToBag(itemId: string, qty: number): void {
  if (qty <= 0) return;
  const rpg = getRpg();
  rpg.inventory[itemId] = (rpg.inventory[itemId] || 0) + qty;
}

function recordQuestAction(action: QuestActionKey, amount = 1): void {
  if (!profile) return;
  const rpg = getRpg();
  let updated = false;
  for (const q of QUESTS) {
    if (rpg.claimedQuests.includes(q.id)) continue;
    if (q.action === action) {
      const prev = rpg.questProgress[q.id] || 0;
      const next = Math.min(q.target, prev + amount);
      if (next !== prev) {
        rpg.questProgress[q.id] = next;
        updated = true;
      }
    }
  }
  if (updated) {
    renderQuestTracker();
    if ($('modal-quests').classList.contains('open')) renderQuestsModal();
  }
}

function syncCombatSkillLabels(): void {
  const heroId = profile?.characterId || 'diep_van_sinh';
  const kit = getHeroSkillKit(heroId);
  const atkEl = document.getElementById('atk-label');
  const ultEl = document.getElementById('ult-label');
  if (atkEl) atkEl.textContent = bi(kit.basicShort);
  if (ultEl) ultEl.textContent = bi(kit.ultShort);
}

function applyGearToWorld(): void {
  const b = computeGearBonuses(getRpg());
  const realm = profile ? profile.realm : 0;
  const maxHp = 120 + realm * 25 + b.maxHpBonus;
  const atk = 22 + realm * 8 + b.atkBonus;
  const v = stage?.getVillage();
  v?.setSpeedMultiplier(1 + b.speedBonus / 100);
  v?.setCombatStats(maxHp, atk);
  syncCombatSkillLabels();
}

function applyLanguage(): void {
  const lang = getLang();
  document.documentElement.lang = lang;

  document.querySelectorAll<HTMLButtonElement>('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  const enterBtn = $<HTMLButtonElement>('btn-loading-enter');
  if (!enterBtn.disabled) {
    $('loading-btn-label').textContent = t(UI_TEXT.tapToEnter);
  }

  $('lbl-continue').textContent = t(UI_TEXT.btnContinue);
  $('lbl-start-new').textContent = t(UI_TEXT.btnStartNew);

  $('lbl-select-header').textContent = t(UI_TEXT.selectHeader);
  $('lbl-back-title').textContent = t(UI_TEXT.btnBackTitle);
  $('lbl-stat-linh').textContent = t(UI_TEXT.statLinh);
  $('lbl-stat-duoc').textContent = t(UI_TEXT.statDuoc);
  $('lbl-stat-vo').textContent = t(UI_TEXT.statVo);
  $('lbl-stat-cam').textContent = t(UI_TEXT.statCam);
  $('lbl-dao-hieu').textContent = t(UI_TEXT.daoHieuLabel);
  $<HTMLInputElement>('input-dao-hieu').placeholder = t(UI_TEXT.daoHieuPlaceholder);
  $('lbl-enter-world').textContent = t(UI_TEXT.btnEnterWorld);

  $('lbl-skip-prologue').textContent = t(UI_TEXT.btnSkipPrologue);
  const proHint = document.querySelector<HTMLElement>('.prologue-hint');
  if (proHint) proHint.textContent = t(UI_TEXT.prologueHint);
  prologueScene?.setLang(getLang());

  // Màn 5 HUD & 4 RPG Modals
  $('dash-label').textContent = t(UI_TEXT.dashLabel);
  syncCombatSkillLabels();
  $('btn-interact-cancel').textContent = t(UI_TEXT.btnLeave);
  $('lbl-dock-quests').textContent = t(UI_TEXT.dockQuests);
  $('lbl-dock-gear').textContent = t(UI_TEXT.dockGear);
  $('lbl-dock-craft').textContent = t(UI_TEXT.dockCraft);
  $('lbl-dock-worldmap').textContent = t(UI_TEXT.dockWorldMap);
  $('lbl-quests-title').textContent = t(UI_TEXT.questsTitle);
  $('lbl-qtab-main').textContent = t(UI_TEXT.qtabMain);
  $('lbl-qtab-daily').textContent = t(UI_TEXT.qtabDaily);
  $('lbl-gear-title').textContent = t(UI_TEXT.gearTitle);
  $('lbl-bag-subhead').textContent = t(UI_TEXT.bagSubhead);
  $('lbl-craft-title').textContent = t(UI_TEXT.craftTitle);
  $('lbl-ctab-alchemy').textContent = t(UI_TEXT.ctabAlchemy);
  $('lbl-ctab-forge').textContent = t(UI_TEXT.ctabForge);
  $('lbl-worldmap-title').textContent = t(UI_TEXT.worldMapTitle);

  // Settings & Rotate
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

  lastZoneId = '';
  lastNearbyKey = '';
  renderTitleScreen();
  if (activeScreen === 'select') selectCharacter(selectedIdx, false);
  if (activeScreen === 'prologue') renderPrologue(true);
  if (activeScreen === 'hub') {
    renderHub();
    stage?.getVillage()?.refreshLanguage();
  }
  if (activeInteractable) openInteractModal(activeInteractable, false);
  if ($('modal-quests').classList.contains('open')) renderQuestsModal();
  if ($('modal-gear').classList.contains('open')) renderGearModal();
  if ($('modal-craft').classList.contains('open')) renderCraftModal();
  if ($('modal-worldmap').classList.contains('open')) renderWorldMapModal();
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
    lastAmbience = 'valley';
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
    const rpg = getRpg();
    stage.enterVillage(profile.characterId, char.sprite, profile.daoHieu, rpg.regionId, profile.posX, profile.posY);
    stage.getVillage()?.refreshLanguage();
    applyGearToWorld();
    if (profile.realm >= 1) recordQuestAction('reach_realm_1', 1);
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

function renderQuestTracker(): void {
  const rpg = getRpg();
  const claimable = countClaimableQuests(rpg);
  const badge = $('badge-quests');
  badge.style.display = claimable > 0 ? 'inline-flex' : 'none';
  badge.textContent = String(claimable);

  const trackerBtn = $('quest-tracker-pill');
  const q = getActiveTrackedQuest(rpg);
  if (!q) {
    $('quest-tracker-text').textContent = t(UI_TEXT.allQuestsDone);
    trackerBtn.classList.remove('claimable');
    return;
  }
  const prog = Math.min(q.target, rpg.questProgress[q.id] || 0);
  const ready = prog >= q.target;
  trackerBtn.classList.toggle('claimable', ready);
  $('quest-tracker-text').textContent = ready
    ? `${bi(q.title)} — ${t(UI_TEXT.btnClaim)}!`
    : `${bi(q.title)} (${prog}/${q.target})`;
}

function renderHub(): void {
  if (!profile) return;
  const char = CHARACTERS.find((c) => c.id === profile!.characterId) || CHARACTERS[0];
  const avatar = $('hub-avatar');
  avatar.innerHTML = `<img src="${char.portrait}" alt="${char.name}">`;
  $('hub-dao-hieu').textContent = profile.daoHieu;
  const curRealm = REALMS[profile.realm] || REALMS[0];
  $('hub-realm').textContent = bi(curRealm.name);
  $('hub-qi').textContent = fmt(profile.qi);
  $('hub-stones').textContent = fmt(profile.stones);
  const maxStam = getMaxStamina();
  profile.stamina = Math.min(maxStam, profile.stamina);
  $('hub-stamina').textContent = `${profile.stamina}/${maxStam}`;
  const pct = Math.min(100, Math.round((profile.qi / curRealm.need) * 100));
  $('hub-qi-fill').style.width = `${pct}%`;

  const regId = stage?.getVillage()?.getRegionId() || getRpg().regionId;
  const regDef = WORLD_REGIONS.find((r) => r.id === regId) || WORLD_REGIONS[0];
  $('lbl-minimap-title').textContent = bi(regDef.name);

  renderQuestTracker();
}

function addRewards(qi: number, stones: number, staminaDelta: number, floatMsg?: string): void {
  if (!profile) return;
  const maxStam = getMaxStamina();
  const safeQi = Number.isFinite(qi) ? qi : 0;
  const safeStones = Number.isFinite(stones) ? stones : 0;
  const safeStam = Number.isFinite(staminaDelta) ? staminaDelta : 0;
  profile.qi = Math.max(0, (Number.isFinite(profile.qi) ? profile.qi : 0) + safeQi);
  profile.stones = Math.max(0, (Number.isFinite(profile.stones) ? profile.stones : 0) + safeStones);
  profile.stamina = Math.max(0, Math.min(maxStam, (Number.isFinite(profile.stamina) ? profile.stamina : maxStam) + safeStam));

  const v = stage.getVillage();
  if (floatMsg && v) {
    v.spawnWorldFloat(floatMsg, 0xfff3c4);
  }

  let broke = false;
  while (profile.realm < REALMS.length - 1 && profile.qi >= REALMS[profile.realm].need) {
    profile.realm += 1;
    broke = true;
    const nextRealm = REALMS[profile.realm];
    if (profile.realm >= 1) recordQuestAction('reach_realm_1', 1);
    v?.spawnWorldFloat(UI_TEXT.breakthroughFloat(bi(nextRealm.name)), 0x9ef5c8, -142);
  }
  if (broke) {
    applyGearToWorld();
    audioEngine.playUiJadeConfirm();
    okHaptic();
    v?.triggerInteractEffect(0x7df5c3);
  }

  saveProfile();
  renderHub();
}

function drawMinimap(state: VillageHudState): void {
  const canvas = $<HTMLCanvasElement>('village-minimap');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const sx = w / state.worldW;
  const sy = h / state.worldH;
  const regKey: 'thanh_khe_thon' | 'van_moc_son_coc' =
    state.regionId === 'van_moc_son_coc' ? 'van_moc_son_coc' : 'thanh_khe_thon';
  const bp = MODULAR_BLUEPRINTS[regKey];

  ctx.clearRect(0, 0, w, h);

  // Warm hand-painted Xianxia antique parchment meadow wash (harmonizes with Màn 1-4 scrolls!)
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  if (regKey === 'van_moc_son_coc') {
    bgGrad.addColorStop(0, '#c6d6be');
    bgGrad.addColorStop(0.5, '#b2cab4');
    bgGrad.addColorStop(1, '#9ab8a4');
  } else {
    bgGrad.addColorStop(0, '#e3dbb6');
    bgGrad.addColorStop(0.55, '#c7d39c');
    bgGrad.addColorStop(1, '#b6c98e');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle parchment cartography cross-lines
  ctx.strokeStyle = 'rgba(110, 74, 34, 0.1)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h);
  ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5);
  ctx.stroke();

  // Warm inked dirt trails & stone plazas
  for (const patch of bp.groundPatches) {
    ctx.beginPath();
    patch.pts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px * sx, py * sy);
      else ctx.lineTo(px * sx, py * sy);
    });
    ctx.closePath();
    ctx.fillStyle = patch.kind === 'cobble' ? '#f0e2bf' : patch.kind === 'cliff' ? '#bed2c6' : '#e4cc9a';
    ctx.fill();
    if (patch.kind !== 'dirt') {
      ctx.strokeStyle = 'rgba(96, 66, 36, 0.38)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }

  // Flowing turquoise watercolor stream
  ctx.beginPath();
  bp.riverPoly.forEach(([px, py], i) => {
    if (i === 0) ctx.moveTo(px * sx, py * sy);
    else ctx.lineTo(px * sx, py * sy);
  });
  ctx.closePath();
  ctx.fillStyle = '#68ccc6';
  ctx.fill();
  ctx.strokeStyle = '#3a7f78';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Bridges
  for (const br of bp.bridges) {
    ctx.fillStyle = br.kind === 'stone' ? '#dce2da' : '#b27842';
    ctx.strokeStyle = '#4a260c';
    ctx.lineWidth = 0.8;
    ctx.fillRect(br.deck.x * sx, br.deck.y * sy, br.deck.w * sx, br.deck.h * sy);
    ctx.strokeRect(br.deck.x * sx, br.deck.y * sy, br.deck.w * sx, br.deck.h * sy);
  }

  // Modular buildings & soft watercolor tree canopies
  for (const prop of bp.props) {
    if (prop.flatOnGround) continue;
    const isBuilding = ['cottage', 'apothecary', 'teahouse', 'vm_pavilion', 'market_stall'].includes(prop.sprite);
    if (isBuilding) {
      ctx.fillStyle = prop.sprite === 'apothecary' || prop.sprite === 'vm_pavilion' ? '#2e7c68' : '#c67d3d';
      ctx.strokeStyle = '#3e1e0a';
      ctx.lineWidth = 1;
      const bw = Math.max(8, prop.width * sx * 0.72);
      const bh = Math.max(6, prop.width * sy * 0.48);
      ctx.fillRect(prop.x * sx - bw / 2, prop.y * sy - bh, bw, bh);
      ctx.strokeRect(prop.x * sx - bw / 2, prop.y * sy - bh, bw, bh);
    } else if (prop.sprite.includes('tree') || prop.sprite === 'bamboo_clump') {
      ctx.beginPath();
      ctx.fillStyle =
        prop.sprite === 'peach_tree'
          ? 'rgba(240, 146, 174, 0.85)'
          : prop.sprite === 'gold_tree'
            ? 'rgba(228, 172, 66, 0.85)'
            : 'rgba(62, 126, 74, 0.72)';
      ctx.arc(prop.x * sx, (prop.y - prop.width * 0.35) * sy, Math.max(3, prop.width * sx * 0.3), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Warm parchment inner vignette border
  ctx.strokeStyle = 'rgba(72, 38, 14, 0.42)';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(1, 1, w - 2, h - 2);

  // Landmarks, Secret Teleport Array Beacon & Ready Gatherables
  for (const item of state.interactables) {
    if (item.kind === 'gather' && !state.gatherReadyMap[item.id]) continue;
    ctx.beginPath();
    if (item.kind === 'teleport') {
      // Glowing jade-gold halo for the Secret Ancient Teleport Sanctuary!
      ctx.fillStyle = 'rgba(94, 245, 198, 0.34)';
      ctx.arc(item.x * sx, item.y * sy, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = '#56f5c2';
      ctx.strokeStyle = '#3b1c08';
      ctx.lineWidth = 1.4;
      ctx.arc(item.x * sx, item.y * sy, 3.8, 0, Math.PI * 2);
    } else if (item.kind === 'gather') {
      ctx.fillStyle = '#8ef5c4';
      ctx.strokeStyle = '#1b4a34';
      ctx.lineWidth = 1;
      ctx.arc(item.x * sx, item.y * sy, 2.3, 0, Math.PI * 2);
    } else {
      ctx.fillStyle = '#fbd878';
      ctx.strokeStyle = '#472108';
      ctx.lineWidth = 1.1;
      ctx.arc(item.x * sx, item.y * sy, 2.9, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
  }

  // Live Spirit Beasts & Highland Boss markers on minimap!
  for (const en of state.enemies) {
    const ex = en.x * sx;
    const ey = en.y * sy;
    if (en.isBoss) {
      ctx.fillStyle = 'rgba(255, 190, 72, 0.36)';
      ctx.beginPath();
      ctx.arc(ex, ey, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff6a2b';
      ctx.strokeStyle = '#ffe994';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(ex, ey - 4.8);
      ctx.lineTo(ex + 4.8, ey);
      ctx.lineTo(ex, ey + 4.8);
      ctx.lineTo(ex - 4.8, ey);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (en.hostile) {
      ctx.fillStyle = '#ff784e';
      ctx.strokeStyle = '#3d1306';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Player crimson-gold pin
  ctx.fillStyle = '#e84838';
  ctx.strokeStyle = '#fff9e6';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(state.x * sx, state.y * sy, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function handleVillageHud(state: VillageHudState): void {
  if (state.zone.id !== lastZoneId) {
    lastZoneId = state.zone.id;
    $('zone-name').textContent = bi(state.zone.name);
    const nextAmb = state.zone.ambience === 'bamboo' ? 'bamboo' : 'valley';
    if (nextAmb !== lastAmbience) {
      lastAmbience = nextAmb;
      audioEngine.setSceneAudio('village', nextAmb);
    }
  }

  const nearbyKey = state.nearby ? `${state.nearby.id}:${state.nearbyCooldownSec}` : '';
  if (nearbyKey !== lastNearbyKey) {
    lastNearbyKey = nearbyKey;
    const btn = $('btn-interact');
    if (state.nearby) {
      const cooling = state.nearby.kind === 'gather' && state.nearbyCooldownSec > 0;
      btn.classList.toggle('disabled', cooling);
      $('interact-label').textContent = cooling
        ? `${bi(state.nearby.name)} (${state.nearbyCooldownSec}s)`
        : bi(state.nearby.actionLabel);
    } else {
      btn.classList.add('disabled');
      $('interact-label').textContent = t(UI_TEXT.interactDefault);
    }
  }

  // Hero HP bar & Martial Cooldowns
  const hpPct = Math.max(0, Math.min(100, Math.round((state.hp / Math.max(1, state.maxHp)) * 100)));
  $('hub-hp-fill').style.width = `${hpPct}%`;
  $('hub-hp-text').textContent = `${state.hp}/${state.maxHp}`;

  $('btn-meditate').classList.toggle('active', state.meditating);
  $('meditate-label').textContent = state.meditating ? t(UI_TEXT.meditateActive) : t(UI_TEXT.meditateIdle);
  $('dash-cd-fill').style.height = `${Math.round(state.dashCooldownRatio * 100)}%`;
  $('atk-cd-fill').style.height = `${Math.round(state.attackCdRatio * 100)}%`;
  $('ult-cd-fill').style.height = `${Math.round(state.ultCdRatio * 100)}%`;
  $('ult-cd-num').textContent = state.ultCdSec > 0 ? String(state.ultCdSec) : '';
  $('btn-ult').classList.toggle('ready', state.ultCdSec <= 0);

  // Boss HP Banner (top-center)
  const bossBanner = $('boss-hp-banner');
  if (state.activeBoss) {
    bossBanner.classList.add('visible');
    $('boss-banner-name').textContent = state.activeBoss.name;
    $('boss-banner-title').textContent = state.activeBoss.title;
    $('boss-banner-hp-txt').textContent = `${state.activeBoss.hp}/${state.activeBoss.maxHp}`;
    const bPct = Math.max(0, Math.min(100, (state.activeBoss.hp / Math.max(1, state.activeBoss.maxHp)) * 100));
    $('boss-banner-fill').style.width = `${bPct.toFixed(1)}%`;
  } else {
    bossBanner.classList.remove('visible');
  }

  drawMinimap(state);

  posSaveAccum += 1;
  if (posSaveAccum > 180) {
    posSaveAccum = 0;
    saveProfile();
  }
}

function openInteractModal(item: InteractableDef, withSound = true): void {
  activeInteractable = item;
  joystick?.reset();
  $('interact-modal-title').textContent = bi(item.speaker);
  $('interact-modal-text').textContent = bi(item.dialogue);
  $('interact-modal-hint').textContent = bi(item.hint);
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

/* =========================================================
   4 INTERACTIVE CARVED-WOOD RPG MODALS
   ========================================================= */

function renderQuestsModal(): void {
  const rpg = getRpg();
  const list = $('quest-list');
  list.innerHTML = '';

  document.querySelectorAll<HTMLButtonElement>('#quest-tabs .rpg-tab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.qtab === activeQuestTab);
  });

  const filtered = QUESTS.filter((q) => q.category === activeQuestTab);
  for (const q of filtered) {
    const claimed = rpg.claimedQuests.includes(q.id);
    const prog = Math.min(q.target, rpg.questProgress[q.id] || 0);
    const canClaim = !claimed && prog >= q.target;

    const rewardParts = [`+${q.rewardQi} ${t(UI_TEXT.qiLabel)}`, `+${q.rewardStones} ${t(UI_TEXT.stoneLabel)}`];
    if (q.rewardItem && ITEMS[q.rewardItem.itemId]) {
      rewardParts.push(`+${q.rewardItem.qty} ${bi(ITEMS[q.rewardItem.itemId].name)}`);
    }

    const row = document.createElement('div');
    row.className = 'rpg-card-row';
    row.innerHTML = `
      <div class="rpg-card-copy">
        <div class="rpg-card-title">${bi(q.title)} <span>(${prog}/${q.target})</span></div>
        <p class="rpg-card-desc">${bi(q.desc)}</p>
        <div class="rpg-card-meta">${rewardParts.join(' · ')}</div>
      </div>
    `;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = canClaim ? 'wood-action-btn gold' : 'wood-action-btn';
    btn.disabled = !canClaim;
    btn.style.opacity = canClaim ? '1' : '0.58';
    btn.textContent = claimed ? t(UI_TEXT.lblClaimed) : canClaim ? t(UI_TEXT.btnClaim) : t(UI_TEXT.lblInProgress);

    if (canClaim) {
      btn.addEventListener('click', () => {
        if (q.category === 'main') {
          rpg.claimedQuests.push(q.id);
        } else {
          // Repeatable daily resets progress after claiming!
          rpg.questProgress[q.id] = 0;
        }
        if (q.rewardItem) addItemToBag(q.rewardItem.itemId, q.rewardItem.qty);
        audioEngine.playUiJadeConfirm();
        okHaptic();
        addRewards(q.rewardQi, q.rewardStones, 0, `+${q.rewardQi} ${t(UI_TEXT.qiLabel)} · +${q.rewardStones} ${t(UI_TEXT.stoneLabel)}`);
        renderQuestsModal();
      });
    }

    row.appendChild(btn);
    list.appendChild(row);
  }
}

function renderGearModal(): void {
  const rpg = getRpg();
  const slotsGrid = $('gear-slots-grid');
  slotsGrid.innerHTML = '';

  const slots: EquipSlot[] = ['weapon', 'robe', 'jade', 'boots'];
  for (const s of slots) {
    const eqId = rpg.equipped[s];
    const eq = eqId ? EQUIP_CATALOG[eqId] : null;
    const box = document.createElement('div');
    box.className = 'gear-slot-box' + (eq ? ' filled' : '');
    box.innerHTML = `
      <span class="gear-slot-lbl">${bi(SLOT_NAMES[s])}</span>
      <span class="gear-slot-val">${eq ? bi(eq.name) : '—'}</span>
    `;
    slotsGrid.appendChild(box);
  }

  const b = computeGearBonuses(rpg);
  $('gear-bonus-bar').innerHTML = `
    <span>+${b.atkBonus} ${t(UI_TEXT.atkStatLabel)}</span>
    <span>+${b.maxHpBonus} HP</span>
    <span>+${b.qiBonus} ${t(UI_TEXT.qiLabel)}</span>
    <span>+${b.gatherBonus} ${getLang() === 'en' ? 'Yield' : 'Thu thập'}</span>
    <span>+${b.maxStaminaBonus} ${t(UI_TEXT.staminaLabel)}</span>
    <span>+${b.speedBonus}% ${getLang() === 'en' ? 'Speed' : 'Tốc độ'}</span>
  `;

  const bag = $('bag-items-list');
  bag.innerHTML = '';
  let count = 0;

  // 1. Owned Equipment pieces
  for (const eqId of rpg.ownedEquips) {
    const eq = EQUIP_CATALOG[eqId];
    if (!eq) continue;
    count++;
    const isEquipped = rpg.equipped[eq.slot] === eq.id;
    const row = document.createElement('div');
    row.className = 'rpg-card-row';
    row.innerHTML = `
      <div class="rpg-card-copy">
        <div class="rpg-card-title">
          <span class="tier-pill t${eq.tier}">${bi(TIER_NAMES[eq.tier])}</span>
          ${bi(eq.name)}
        </div>
        <p class="rpg-card-desc">${bi(eq.desc)}</p>
      </div>
    `;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isEquipped ? 'wood-action-btn' : 'wood-action-btn gold';
    btn.disabled = isEquipped;
    btn.style.opacity = isEquipped ? '0.68' : '1';
    btn.textContent = isEquipped ? t(UI_TEXT.lblEquipped) : t(UI_TEXT.btnEquip);
    if (!isEquipped) {
      btn.addEventListener('click', () => {
        rpg.equipped[eq.slot] = eq.id;
        applyGearToWorld();
        recordQuestAction('equip_any', 1);
        audioEngine.playUiJadeConfirm();
        okHaptic();
        saveProfile();
        renderHub();
        renderGearModal();
      });
    }
    row.appendChild(btn);
    bag.appendChild(row);
  }

  // 2. Pills & Materials in inventory
  for (const [itemId, qty] of Object.entries(rpg.inventory)) {
    if (qty <= 0) continue;
    const def = ITEMS[itemId];
    if (!def) continue;
    count++;
    const row = document.createElement('div');
    row.className = 'rpg-card-row';
    row.innerHTML = `
      <div class="rpg-card-copy">
        <div class="rpg-card-title">
          <span class="item-dot" style="background:${def.color};"></span>
          ${bi(def.name)} <span>×${qty}</span>
        </div>
        <p class="rpg-card-desc">${bi(def.desc)}</p>
      </div>
    `;
    if (def.kind === 'pill') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wood-action-btn gold';
      btn.textContent = t(UI_TEXT.btnUsePill);
      btn.addEventListener('click', () => {
        if ((rpg.inventory[itemId] || 0) <= 0) return;
        rpg.inventory[itemId] -= 1;
        recordQuestAction('use_pill', 1);
        audioEngine.playUiJadeConfirm();
        okHaptic();
        const parts: string[] = [];
        if (def.hpUse) {
          stage.getVillage()?.healHero(def.hpUse);
          parts.push(`+${def.hpUse} HP`);
        }
        if (def.qiUse) parts.push(`+${def.qiUse} ${t(UI_TEXT.qiLabel)}`);
        if (def.staminaUse) parts.push(`+${def.staminaUse} ${t(UI_TEXT.staminaLabel)}`);
        addRewards(def.qiUse || 0, 0, def.staminaUse || 0, parts.join(' · '));
        renderGearModal();
      });
      row.appendChild(btn);
    }
    bag.appendChild(row);
  }

  if (count === 0) {
    bag.innerHTML = `<p class="rpg-card-desc" style="padding:10px;text-align:center;">${t(UI_TEXT.emptyBag)}</p>`;
  }
}

function renderCraftModal(): void {
  if (!profile) return;
  const rpg = getRpg();
  const list = $('craft-list');
  list.innerHTML = '';

  document.querySelectorAll<HTMLButtonElement>('#craft-tabs .rpg-tab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.ctab === activeCraftTab);
  });

  const filtered = RECIPES.filter((r) => r.tab === activeCraftTab);
  for (const rec of filtered) {
    const realmOk = profile.realm >= rec.realmReq;
    const alreadyOwned = rec.resultType === 'equip' && rpg.ownedEquips.includes(rec.resultId);
    const stonesOk = profile.stones >= rec.stoneCost;
    const ingOk = rec.ingredients.every((ing) => (rpg.inventory[ing.itemId] || 0) >= ing.qty);
    const canCraft = realmOk && !alreadyOwned && stonesOk && ingOk;

    const title =
      rec.resultType === 'equip'
        ? bi(EQUIP_CATALOG[rec.resultId].name)
        : bi(ITEMS[rec.resultId].name);
    const tier =
      rec.resultType === 'equip'
        ? EQUIP_CATALOG[rec.resultId].tier
        : ITEMS[rec.resultId].tier;

    const ingHtml = rec.ingredients
      .map((ing) => {
        const have = rpg.inventory[ing.itemId] || 0;
        const ok = have >= ing.qty;
        const col = ok ? '#1d7557' : '#a6382b';
        return `<span style="color:${col};">${bi(ITEMS[ing.itemId].name)} ${have}/${ing.qty}</span>`;
      })
      .join(' · ');
    const stoneCol = stonesOk ? '#1d7557' : '#a6382b';

    const row = document.createElement('div');
    row.className = 'rpg-card-row';
    row.innerHTML = `
      <div class="rpg-card-copy">
        <div class="rpg-card-title">
          <span class="tier-pill t${tier}">${bi(TIER_NAMES[tier])}</span>
          ${title}
        </div>
        <p class="rpg-card-desc">${bi(rec.desc)}</p>
        <div class="rpg-card-meta">
          ${ingHtml} · <span style="color:${stoneCol};">${rec.stoneCost} ${t(UI_TEXT.stoneLabel)}</span>
        </div>
      </div>
    `;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = canCraft ? 'wood-action-btn gold' : 'wood-action-btn';
    btn.disabled = !canCraft;
    btn.style.opacity = canCraft ? '1' : '0.56';
    if (alreadyOwned) {
      btn.textContent = t(UI_TEXT.lblOwned);
    } else if (!realmOk) {
      btn.textContent = UI_TEXT.lblLockedRealm(bi(REALMS[rec.realmReq].name));
    } else {
      btn.textContent = t(UI_TEXT.btnCraftDo);
    }

    if (canCraft) {
      btn.addEventListener('click', () => {
        if (!profile) return;
        profile.stones -= rec.stoneCost;
        for (const ing of rec.ingredients) {
          rpg.inventory[ing.itemId] = Math.max(0, (rpg.inventory[ing.itemId] || 0) - ing.qty);
        }
        if (rec.resultType === 'equip') {
          rpg.ownedEquips.push(rec.resultId);
          const eq = EQUIP_CATALOG[rec.resultId];
          // Auto-equip if slot empty or new gear is higher tier
          const curId = rpg.equipped[eq.slot];
          if (!curId || EQUIP_CATALOG[curId].tier < eq.tier) {
            rpg.equipped[eq.slot] = eq.id;
            applyGearToWorld();
            recordQuestAction('equip_any', 1);
          }
          recordQuestAction('craft_equip', 1);
        } else {
          addItemToBag(rec.resultId, rec.resultQty);
          recordQuestAction('craft_pill', 1);
        }
        audioEngine.playUiJadeConfirm();
        okHaptic();
        stage.getVillage()?.spawnWorldFloat(`+${title}`, 0x9ef5c8);
        saveProfile();
        renderHub();
        renderCraftModal();
      });
    }

    row.appendChild(btn);
    list.appendChild(row);
  }
}

function renderWorldMapModal(): void {
  if (!profile) return;
  const rpg = getRpg();
  const pinsWrap = $('worldmap-pins');
  pinsWrap.innerHTML = '';

  for (const reg of WORLD_REGIONS) {
    const unlocked = profile.realm >= reg.realmReq;
    const isCurrent = rpg.regionId === reg.id;
    const isSel = selectedWorldRegion === reg.id;

    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'wm-pin-btn' + (isSel ? ' selected' : '') + (!unlocked ? ' locked' : '');
    pin.style.left = `${reg.mapPin.xPct}%`;
    pin.style.top = `${reg.mapPin.yPct}%`;
    const subLabel = isCurrent
      ? t(UI_TEXT.lblHere)
      : unlocked
        ? bi(REALMS[reg.realmReq].name)
        : UI_TEXT.lblLockedRealm(bi(REALMS[reg.realmReq].name));
    pin.innerHTML = `<span>${bi(reg.name)}</span><span class="wm-pin-sub">${subLabel}</span>`;
    pin.addEventListener('click', () => {
      selectedWorldRegion = reg.id;
      audioEngine.playUiWoodClick();
      tapHaptic();
      renderWorldMapModal();
    });
    pinsWrap.appendChild(pin);
  }

  const sel = WORLD_REGIONS.find((r) => r.id === selectedWorldRegion) || WORLD_REGIONS[0];
  const unlocked = profile.realm >= sel.realmReq;
  const isCurrent = rpg.regionId === sel.id;
  $('wm-sel-name').textContent = bi(sel.name);
  $('wm-sel-req').textContent = bi(REALMS[sel.realmReq].name);
  $('wm-sel-desc').textContent = `${bi(sel.desc)} (${bi(sel.activities)})`;

  const tpBtn = $<HTMLButtonElement>('btn-wm-teleport');
  if (isCurrent) {
    tpBtn.textContent = t(UI_TEXT.lblHere);
    tpBtn.disabled = true;
    tpBtn.style.opacity = '0.58';
  } else if (!sel.playable) {
    tpBtn.textContent = t(UI_TEXT.lblComingSoon);
    tpBtn.disabled = true;
    tpBtn.style.opacity = '0.62';
  } else if (!unlocked) {
    tpBtn.textContent = UI_TEXT.lblLockedRealm(bi(REALMS[sel.realmReq].name));
    tpBtn.disabled = true;
    tpBtn.style.opacity = '0.58';
  } else {
    tpBtn.textContent = t(UI_TEXT.btnTeleport);
    tpBtn.disabled = false;
    tpBtn.style.opacity = '1';
  }
}

function closeAllRpgModals(): void {
  $('modal-quests').classList.remove('open');
  $('modal-gear').classList.remove('open');
  $('modal-craft').classList.remove('open');
  $('modal-worldmap').classList.remove('open');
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
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--art-btn-gold', `url("${new URL('./art/m2_ui_btn_gold.png', window.location.href).href}")`);
  rootStyle.setProperty('--art-btn-jade', `url("${new URL('./art/m2_ui_btn_jade.png', window.location.href).href}")`);
  rootStyle.setProperty('--art-lang-box', `url("${new URL('./art/m2_ui_lang_box.png', window.location.href).href}")`);

  audioEngine.init(musicEnabled, soundEnabled);
  audioEngine.setSceneAudio('dawn', 'valley');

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

  stage = new WorldStage();

  const smoothWait = loadTick();
  await stage.mount($('pixi-host'), (pct) => {
    realPct = pct;
  });
  mountDone = true;
  await smoothWait;

  const village = stage.getVillage();
  village?.setCallbacks(handleVillageHud, (qiAmt) => {
    if (!profile) return;
    const bonuses = computeGearBonuses(getRpg());
    const gain = qiAmt + profile.realm + bonuses.qiBonus;
    audioEngine.playQiPickup();
    addRewards(gain, 0, 1, `+${gain} ${t(UI_TEXT.qiLabel)}`);
  });
  village?.setCombatCallbacks({
    onCombatHit: (isCrit) => {
      audioEngine.playEnemyHit(isCrit);
      if (isCrit) tapHaptic();
    },
    onPlayerHit: (_dmg, retreated) => {
      audioEngine.playEnemyHit(true);
      if (hapticsEnabled) hapticWarning();
      if (retreated) {
        village.spawnWorldFloat(t(UI_TEXT.retreatFloat), 0xffc6a8, -142);
      }
    },
    onEnemyDefeat: (def) => {
      if (!profile) return;
      audioEngine.playEnemyDefeat(def.isBoss);
      okHaptic();
      const bonuses = computeGearBonuses(getRpg());
      const qiTotal = def.rewardQi + bonuses.qiBonus;
      const parts: string[] = [];
      for (const drop of def.drops) {
        addItemToBag(drop.itemId, drop.qty);
        if (ITEMS[drop.itemId]) {
          parts.push(`+${drop.qty} ${bi(ITEMS[drop.itemId].name)}`);
        }
      }
      parts.push(`+${qiTotal} ${t(UI_TEXT.qiLabel)}`);
      if (def.rewardStones > 0) parts.push(`+${def.rewardStones} ${t(UI_TEXT.stoneLabel)}`);

      recordQuestAction('daily_spar', 1);
      if (def.hostile) recordQuestAction('defeat_beasts', 1);
      if (def.isBoss) {
        recordQuestAction('defeat_boss', 1);
        village.spawnWorldFloat(UI_TEXT.bossDefeatedBanner(bi(def.name)), 0xffe484, -158);
      }
      addRewards(qiTotal, def.rewardStones, 0, parts.join(' · '));
    },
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
      closeAllRpgModals();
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
      rpg: createDefaultRpgState(),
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

  // Màn 5: Context-smart Interact / Gather / Teleport Button
  $('btn-interact').addEventListener('click', () => {
    const v = stage.getVillage();
    const near = v?.getNearbyInteractable();
    if (!near || !profile) {
      playTone(soundEnabled, 320, 0.06, 'sine', 0.03);
      return;
    }

    if (near.kind === 'teleport') {
      joystick.reset();
      selectedWorldRegion = getRpg().regionId;
      renderWorldMapModal();
      $('modal-worldmap').classList.add('open');
      audioEngine.playPrologueScroll();
      tapHaptic();
      return;
    }

    if (near.kind === 'gather') {
      if (v!.getGatherCooldown(near.id) > 0) {
        playTone(soundEnabled, 280, 0.06, 'sine', 0.03);
        return;
      }
      if (near.staminaCost > 0 && profile.stamina < near.staminaCost) {
        v!.spawnWorldFloat(t(UI_TEXT.lowStamina), 0xf5b5a8);
        playTone(soundEnabled, 260, 0.1, 'sawtooth', 0.04);
        return;
      }
      v!.consumeGatherNode(near.id);
      const bonuses = computeGearBonuses(getRpg());
      const qty = (near.dropQty || 1) + bonuses.gatherBonus;
      const qiTotal = near.qiGain + bonuses.qiBonus;
      if (near.dropItemId) addItemToBag(near.dropItemId, qty);
      recordQuestAction('gather_any', 1);
      recordQuestAction('daily_gather', 1);
      audioEngine.playQiPickup();
      okHaptic();
      const itemLabel = near.dropItemId && ITEMS[near.dropItemId] ? `+${qty} ${bi(ITEMS[near.dropItemId].name)}` : '';
      addRewards(qiTotal, near.stoneGain, -near.staminaCost, `${itemLabel} · +${qiTotal} ${t(UI_TEXT.qiLabel)}`);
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
    const bonuses = computeGearBonuses(getRpg());
    const qiGain = item.qiGain > 0 ? item.qiGain + bonuses.qiBonus : 0;
    const parts: string[] = [];
    if (qiGain > 0) parts.push(`+${qiGain} ${t(UI_TEXT.qiLabel)}`);
    if (item.stoneGain > 0) parts.push(`+${item.stoneGain} ${t(UI_TEXT.stoneLabel)}`);
    if (item.dropItemId && ITEMS[item.dropItemId]) {
      const qty = (item.dropQty || 1) + (bonuses.gatherBonus > 0 ? 1 : 0);
      addItemToBag(item.dropItemId, qty);
      parts.push(`+${qty} ${bi(ITEMS[item.dropItemId].name)}`);
    }
    if (item.staminaCost < 0) parts.push(`+${-item.staminaCost} ${t(UI_TEXT.staminaLabel)}`);

    if (item.questHook) recordQuestAction(item.questHook, 1);

    audioEngine.playUiJadeConfirm();
    okHaptic();
    const char = CHARACTERS.find((c) => c.id === profile!.characterId);
    const accentNum = char ? parseInt(char.accent.replace('#', ''), 16) : 0xf7d278;
    stage.getVillage()?.playHeroAction(0.74);
    stage.getVillage()?.triggerInteractEffect(accentNum);
    addRewards(qiGain, item.stoneGain, -item.staminaCost, parts.join(' · '));
    closeInteractModal();
  });

  // 4 RPG Modal Openers & Closers
  const openQuests = () => {
    joystick.reset();
    closeAllRpgModals();
    renderQuestsModal();
    $('modal-quests').classList.add('open');
    audioEngine.playUiWoodClick();
    tapHaptic();
  };
  $('btn-open-quests').addEventListener('click', openQuests);
  $('quest-tracker-pill').addEventListener('click', openQuests);
  $('btn-close-quests').addEventListener('click', () => {
    audioEngine.playUiWoodClick();
    $('modal-quests').classList.remove('open');
  });
  document.querySelectorAll<HTMLButtonElement>('#quest-tabs .rpg-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeQuestTab = btn.dataset.qtab === 'daily' ? 'daily' : 'main';
      audioEngine.playUiWoodClick();
      renderQuestsModal();
    });
  });

  $('btn-open-gear').addEventListener('click', () => {
    joystick.reset();
    closeAllRpgModals();
    renderGearModal();
    $('modal-gear').classList.add('open');
    audioEngine.playUiWoodClick();
    tapHaptic();
  });
  $('btn-close-gear').addEventListener('click', () => {
    audioEngine.playUiWoodClick();
    $('modal-gear').classList.remove('open');
  });

  $('btn-open-craft').addEventListener('click', () => {
    joystick.reset();
    closeAllRpgModals();
    renderCraftModal();
    $('modal-craft').classList.add('open');
    audioEngine.playUiWoodClick();
    tapHaptic();
  });
  $('btn-close-craft').addEventListener('click', () => {
    audioEngine.playUiWoodClick();
    $('modal-craft').classList.remove('open');
  });
  document.querySelectorAll<HTMLButtonElement>('#craft-tabs .rpg-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCraftTab = btn.dataset.ctab === 'forge' ? 'forge' : 'alchemy';
      audioEngine.playUiWoodClick();
      renderCraftModal();
    });
  });

  $('btn-open-worldmap').addEventListener('click', () => {
    joystick.reset();
    closeAllRpgModals();
    selectedWorldRegion = getRpg().regionId;
    renderWorldMapModal();
    $('modal-worldmap').classList.add('open');
    audioEngine.playPrologueScroll();
    tapHaptic();
  });
  $('btn-close-worldmap').addEventListener('click', () => {
    audioEngine.playUiWoodClick();
    $('modal-worldmap').classList.remove('open');
  });
  $('btn-wm-teleport').addEventListener('click', () => {
    if (!profile) return;
    const target = WORLD_REGIONS.find((r) => r.id === selectedWorldRegion);
    if (!target || !target.playable || profile.realm < target.realmReq) return;
    const rpg = getRpg();
    if (rpg.regionId === target.id) return;
    const v = stage.getVillage();
    if (v?.isTeleporting()) return;

    $('modal-worldmap').classList.remove('open');
    audioEngine.playMeditateBell(true);
    okHaptic();

    const veil = $('teleport-flash-veil');
    const flashTxt = $('tp-flash-text');
    flashTxt.textContent =
      getLang() === 'en'
        ? `Crossing Ancient Array → ${bi(target.name)}...`
        : `Kích hoạt Cổ Trận → ${bi(target.name)}...`;

    const doSwitch = () => {
      rpg.regionId = target.id;
      stage.teleportRegion(target.id as 'thanh_khe_thon' | 'van_moc_son_coc');
      if (target.id === 'van_moc_son_coc') recordQuestAction('visit_van_moc', 1);
      audioEngine.playUiJadeConfirm();
      okHaptic();
      lastZoneId = '';
      lastNearbyKey = '';
      saveProfile();
      renderHub();
    };

    if (v) {
      v.playTeleportSequence(
        doSwitch,
        (alpha) => {
          veil.style.opacity = alpha.toFixed(3);
          veil.classList.toggle('active', alpha > 0.03);
        },
        () => {
          veil.style.opacity = '0';
          veil.classList.remove('active');
          stage.getVillage()?.spawnWorldFloat(bi(target.name), 0x9ef5c8, -142);
        }
      );
    } else {
      doSwitch();
    }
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

  const doBasicAttack = () => {
    if (activeScreen !== 'hub' || !profile) return;
    const v = stage.getVillage();
    if (!v) return;
    const ok = v.triggerBasicAttack();
    if (ok) {
      audioEngine.playHeroAttack(profile.characterId as HeroAudioId, false);
      tapHaptic();
    }
  };

  const doUltimateSkill = () => {
    if (activeScreen !== 'hub' || !profile) return;
    const v = stage.getVillage();
    if (!v) return;
    const kit = v.getActiveSkillKit();
    if (profile.stamina < kit.ultStaminaCost) {
      v.spawnWorldFloat(t(UI_TEXT.lowStamina), 0xf5b5a8);
      playTone(soundEnabled, 260, 0.1, 'sawtooth', 0.04);
      return;
    }
    const res = v.triggerUltimateSkill();
    if (res.ok) {
      profile.stamina = Math.max(0, profile.stamina - kit.ultStaminaCost);
      renderHub();
      audioEngine.playHeroAttack(profile.characterId as HeroAudioId, true);
      okHaptic();
    }
  };

  $('btn-attack').addEventListener('click', doBasicAttack);
  $('btn-ult').addEventListener('click', doUltimateSkill);

  window.addEventListener('keydown', (e) => {
    if (activeScreen !== 'hub') return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (document.querySelector('.modal.open')) return;
    const k = e.key.toLowerCase();
    if (k === 'j' || e.code === 'Space') {
      e.preventDefault();
      doBasicAttack();
    } else if (k === 'k') {
      doUltimateSkill();
    } else if (k === 'l' || k === 'shift') {
      $('btn-dash').click();
    } else if (k === 'e') {
      $('btn-interact').click();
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
    closeAllRpgModals();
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
