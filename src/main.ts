import './style.css';
import { CHARACTERS, CharacterDef, REALMS, bi, fmt } from './game/data';
import { audioEngine, hapticLight, hapticSuccess, hapticWarning, playTone, type HeroAudioId } from './game/audio';
import { getHeroSkillKit } from './game/combatData';
import { SceneMode, WorldStage } from './game/titleStage';
import { VirtualJoystick } from './game/joystick';
import { InteractableDef } from './game/villageData';
import { MODULAR_BLUEPRINTS, PlayableRegionId } from './game/modularData';
import { VillageHudState } from './game/villageWorld';
import { LoadingScene } from './game/loadingScene';
import { TitleScene } from './game/titleScene';
import { SelectScene } from './game/selectScene';
import { PrologueScene } from './game/prologueScene';
import { Lang, UI_TEXT, getLang, setLang, t } from './game/i18n';
import {
  COMPANIONS,
  EQUIP_CATALOG,
  EquipSlot,
  ITEM_SELL_PRICES,
  ITEMS,
  MANUALS,
  MARKET_BUY_OFFERS,
  MAX_EQUIP_ENHANCE,
  OfflineRewardSummary,
  QUESTS,
  QuestActionKey,
  RECIPES,
  RegionId,
  RpgState,
  SEED_TIERS,
  SLOT_NAMES,
  TIER_NAMES,
  TITLES,
  TOWER_FLOORS,
  TowerFloorDef,
  WORLD_REGIONS,
  computeGearBonuses,
  computeOfflineRewards,
  countClaimableQuests,
  createDefaultRpgState,
  ensureRpgState,
  getActiveTitleDef,
  getActiveTrackedQuest,
  getEnhancedEquipStats,
  getEquipEnhanceCost,
  getEquipEnhanceLevel,
  getEquipIcon,
  getHeroPortrait,
  getHeroSkillIcon,
  getItemIcon,
  getManualIcon,
  getOfflineRates,
  getQuestGuideSpec,
  isTitleUnlocked,
  resolveNpcPortrait,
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
let activeQuestTab: 'main' | 'daily' | 'tower' = 'main';
let activeGearTab: 'equip' | 'manuals' | 'pets' | 'titles' = 'equip';
let activeCraftTab: 'alchemy' | 'forge' = 'alchemy';
let activeMarketTab: 'buy' | 'sell' = 'buy';
let selectedWorldRegion: RegionId = 'thanh_khe_thon';
let canTeleportFromMap = false;
let lastEquippedSlot: EquipSlot | null = null;
let craftFxRevealTimer: number | null = null;
let craftFxHideTimer: number | null = null;
let gearFxHideTimer: number | null = null;
let lastTowerFloor: TowerFloorDef | null = null;
let pendingOffline: OfflineRewardSummary | null = null;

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
  const rpg = getRpg();
  if (!pendingOffline) {
    rpg.lastActiveTs = Date.now();
  }
  const v = stage?.getVillage();
  if (v && activeScreen === 'hub' && !v.isInTowerMode()) {
    const pos = v.getPosition();
    profile.posX = pos.x;
    profile.posY = pos.y;
    rpg.regionId = v.getRegionId();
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
  const artEl = document.getElementById('art-label');
  const atkImg = document.getElementById('atk-skill-img') as HTMLImageElement | null;
  if (atkEl) atkEl.textContent = bi(kit.basicShort);
  if (ultEl) ultEl.textContent = bi(kit.ultShort);
  if (artEl) artEl.textContent = bi(kit.artShort);
  if (atkImg) atkImg.src = getHeroSkillIcon(heroId);
}

function hideCraftFx(): void {
  if (craftFxRevealTimer !== null) {
    window.clearTimeout(craftFxRevealTimer);
    craftFxRevealTimer = null;
  }
  if (craftFxHideTimer !== null) {
    window.clearTimeout(craftFxHideTimer);
    craftFxHideTimer = null;
  }
  const fxStage = document.getElementById('craft-fx-stage');
  if (fxStage) {
    fxStage.classList.remove('active', 'revealed');
    fxStage.setAttribute('aria-hidden', 'true');
  }
}

function playCraftFx(iconSrc: string, tier: 0 | 1 | 2 | 3, title: string, isForge: boolean): void {
  const fxStage = document.getElementById('craft-fx-stage');
  if (!fxStage) return;
  hideCraftFx();

  fxStage.classList.add('active');
  fxStage.setAttribute('aria-hidden', 'false');

  craftFxRevealTimer = window.setTimeout(() => {
    craftFxRevealTimer = null;
    const itemImg = document.getElementById('craft-fx-item-img') as HTMLImageElement | null;
    const frame = document.getElementById('craft-fx-frame');
    const banner = document.getElementById('craft-fx-banner');
    const nameEl = document.getElementById('craft-fx-name');
    if (itemImg) itemImg.src = iconSrc;
    if (frame) frame.className = `item-art-frame t${tier} craft-fx-big-frame`;
    if (banner) {
      banner.textContent = isForge
        ? getLang() === 'en'
          ? 'Artifact Forged!'
          : 'Rèn Pháp Khí Thành Công!'
        : getLang() === 'en'
          ? 'Elixir Refined!'
          : 'Luyện Đan Thành Công!';
    }
    if (nameEl) nameEl.textContent = title;
    fxStage.classList.add('revealed');
    audioEngine.playUiJadeConfirm();
    okHaptic();

    craftFxHideTimer = window.setTimeout(() => {
      hideCraftFx();
    }, 1500);
  }, 560);
}

function hideGearEnhanceFx(): void {
  if (gearFxHideTimer !== null) {
    window.clearTimeout(gearFxHideTimer);
    gearFxHideTimer = null;
  }
  const fx = document.getElementById('gear-enhance-fx');
  if (fx) {
    fx.classList.remove('active');
    fx.setAttribute('aria-hidden', 'true');
  }
}

function playGearEnhanceFx(iconSrc: string, tier: 0 | 1 | 2 | 3, title: string, nextLv: number): void {
  const fx = document.getElementById('gear-enhance-fx');
  if (!fx) return;
  hideGearEnhanceFx();

  const img = document.getElementById('gear-fx-item-img') as HTMLImageElement | null;
  const frame = document.getElementById('gear-fx-frame');
  const banner = document.getElementById('gear-fx-banner');
  const nameEl = document.getElementById('gear-fx-name');
  if (img) img.src = iconSrc;
  if (frame) frame.className = `item-art-frame t${tier} craft-fx-big-frame`;
  if (banner) {
    banner.textContent =
      getLang() === 'en' ? `Refined to +${nextLv}!` : `Tinh Luyện +${nextLv} Thành Công!`;
  }
  if (nameEl) nameEl.textContent = `${title} (+${nextLv})`;

  fx.classList.add('active');
  fx.setAttribute('aria-hidden', 'false');
  gearFxHideTimer = window.setTimeout(() => {
    hideGearEnhanceFx();
  }, 2100);
}

function applyGearToWorld(): void {
  const rpg = getRpg();
  const b = computeGearBonuses(rpg);
  const realm = profile ? profile.realm : 0;
  const maxHp = 120 + realm * 25 + b.maxHpBonus;
  const atk = 22 + realm * 8 + b.atkBonus;
  const v = stage?.getVillage();
  v?.setSpeedMultiplier(1 + b.speedBonus / 100);
  v?.setCombatStats(maxHp, atk, b.cdReductionPct, b.companionHealPerSec);
  v?.setCompanion(rpg.activeCompanion, rpg.companionLevels?.[rpg.activeCompanion] || 1);
  const activeTitle = getActiveTitleDef(realm, rpg);
  v?.setHeroTitle(bi(activeTitle.name), activeTitle.colorHex);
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

  // Màn 5 HUD & RPG Modals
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
  $('lbl-qtab-tower').textContent = lang === 'en' ? 'Trial Tower' : 'Cửu Trọng Tháp';
  $('btn-wm-tower').textContent = lang === 'en' ? 'Trial Tower' : 'Tháp Cửu Trọng';
  $('btn-tower-exit').textContent = lang === 'en' ? 'Exit' : 'Rời Tháp';
  $('lbl-gear-title').textContent = t(UI_TEXT.gearTitle);
  $('lbl-gtab-equip').textContent = t(UI_TEXT.gearTabEquip);
  $('lbl-gtab-manuals').textContent = t(UI_TEXT.gearTabManuals);
  $('lbl-gtab-pets').textContent = t(UI_TEXT.gearTabPets);
  $('lbl-gtab-titles').textContent = lang === 'en' ? 'Titles' : 'Danh Hiệu';
  $('lbl-bag-subhead').textContent = t(UI_TEXT.bagSubhead);
  $('lbl-market-title').textContent = t(UI_TEXT.marketTitle);
  $('lbl-mtab-buy').textContent = t(UI_TEXT.mtabBuy);
  $('lbl-mtab-sell').textContent = t(UI_TEXT.mtabSell);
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
  if ($('modal-market').classList.contains('open')) renderMarketModal();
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
    checkOfflineSeclusion();
  }
}

function checkOfflineSeclusion(): void {
  if (!profile) return;
  const rpg = getRpg();
  const rew = computeOfflineRewards(profile.realm, rpg, Date.now());
  if (!rew) return;
  pendingOffline = rew;

  const hrs = Math.floor(rew.elapsedMinutes / 60);
  const mins = rew.elapsedMinutes % 60;
  const durStr =
    getLang() === 'en'
      ? hrs > 0
        ? `Cultivated in seclusion for ${hrs}h ${mins}m`
        : `Cultivated in seclusion for ${mins}m`
      : hrs > 0
        ? `Bế quan tụ linh ${hrs} giờ ${mins} phút`
        : `Bế quan tụ linh ${mins} phút`;
  const rates = getOfflineRates(profile.realm, rpg);

  $('offline-title').textContent = getLang() === 'en' ? 'SECLUSION REWARDS' : 'BẾ QUAN XUẤT QUAN';
  const portImg = document.getElementById('offline-hero-portrait') as HTMLImageElement | null;
  if (portImg) portImg.src = getHeroPortrait(profile.characterId);
  $('offline-duration-txt').textContent = durStr;
  $('offline-rate-txt').textContent =
    getLang() === 'en'
      ? `Spirit Vein Rate: +${rates.qiPerHour} Qi/h · +${rates.stonesPerHour} Stones/h`
      : `Tốc độ Linh Mạch: +${rates.qiPerHour} Linh khí/giờ · +${rates.stonesPerHour} Linh thạch/giờ`;

  const grid = $('offline-rewards-grid');
  grid.innerHTML = '';
  const chips: Array<{ icon: string; label: string }> = [
    { icon: './art/v250_ico_pill_qi.png', label: `+${fmt(rew.qiGain)} ${t(UI_TEXT.qiLabel)}` },
    { icon: './art/v250_ico_ore_jade.png', label: `+${fmt(rew.stoneGain)} ${t(UI_TEXT.stoneLabel)}` },
  ];
  for (const it of rew.items) {
    const def = ITEMS[it.itemId];
    if (!def) continue;
    chips.push({ icon: getItemIcon(it.itemId), label: `+${it.qty} ${bi(def.name)}` });
  }
  for (const c of chips) {
    const chip = document.createElement('div');
    chip.className = 'offline-rew-chip';
    chip.innerHTML = `<img src="${c.icon}" alt=""><span>${c.label}</span>`;
    grid.appendChild(chip);
  }
  $('btn-offline-claim').textContent =
    getLang() === 'en' ? 'Claim Seclusion Rewards' : 'Xuất Quan Nhận Thưởng';
  $('modal-offline').classList.add('open');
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
    stage?.getVillage()?.setQuestGuide(null);
    return;
  }
  const prog = Math.min(q.target, rpg.questProgress[q.id] || 0);
  const ready = prog >= q.target;
  trackerBtn.classList.toggle('claimable', ready);
  $('quest-tracker-text').textContent = ready
    ? `${bi(q.title)} — ${t(UI_TEXT.btnClaim)}!`
    : `${bi(q.title)} (${prog}/${q.target})`;
  stage?.getVillage()?.setQuestGuide(ready ? null : getQuestGuideSpec(q));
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
  let lastRealm = REALMS[profile.realm];
  while (profile.realm < REALMS.length - 1 && profile.qi >= REALMS[profile.realm].need) {
    profile.realm += 1;
    broke = true;
    lastRealm = REALMS[profile.realm];
    if (profile.realm >= 1) recordQuestAction('reach_realm_1', 1);
  }
  if (broke) {
    applyGearToWorld();
    audioEngine.playTribulationThunder();
    okHaptic();
    v?.playTribulationSequence(UI_TEXT.tribulationBanner(bi(lastRealm.name)));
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
  const regKey: PlayableRegionId =
    state.regionId === 'linh_tieu_tien_son'
      ? 'linh_tieu_tien_son'
      : state.regionId === 'huyen_ngoc_thuy_cac'
        ? 'huyen_ngoc_thuy_cac'
        : state.regionId === 'van_moc_son_coc'
          ? 'van_moc_son_coc'
          : 'thanh_khe_thon';
  const bp = MODULAR_BLUEPRINTS[regKey];

  ctx.clearRect(0, 0, w, h);

  // Warm hand-painted Xianxia antique parchment meadow/lake/summit wash (harmonizes with Màn 1-4 scrolls!)
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  if (regKey === 'linh_tieu_tien_son') {
    bgGrad.addColorStop(0, '#f4e4bc');
    bgGrad.addColorStop(0.5, '#e5cf9c');
    bgGrad.addColorStop(1, '#d3b87e');
  } else if (regKey === 'huyen_ngoc_thuy_cac') {
    bgGrad.addColorStop(0, '#c0e2dc');
    bgGrad.addColorStop(0.5, '#9ed0cc');
    bgGrad.addColorStop(1, '#84b9ba');
  } else if (regKey === 'van_moc_son_coc') {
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

  // Flowing turquoise watercolor stream / lotus lake
  ctx.beginPath();
  bp.riverPoly.forEach(([px, py], i) => {
    if (i === 0) ctx.moveTo(px * sx, py * sy);
    else ctx.lineTo(px * sx, py * sy);
  });
  ctx.closePath();
  ctx.fillStyle = regKey === 'huyen_ngoc_thuy_cac' ? '#58c9ca' : regKey === 'linh_tieu_tien_son' ? '#7cd8f0' : '#68ccc6';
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
    const isBuilding = [
      'cottage',
      'apothecary',
      'teahouse',
      'vm_pavilion',
      'market_stall',
      'lotus_pavilion',
      'sect_gate',
      'immortal_hall',
    ].includes(prop.sprite);
    if (isBuilding) {
      ctx.fillStyle =
        prop.sprite === 'apothecary' ||
        prop.sprite === 'vm_pavilion' ||
        prop.sprite === 'lotus_pavilion' ||
        prop.sprite === 'immortal_hall'
          ? '#2e7c68'
          : prop.sprite === 'sect_gate'
            ? '#e5d4a0'
            : '#c67d3d';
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

  // Live Spirit Beasts & Highland/Lake Boss markers on minimap!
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

  // Hero HP bar & Martial Cooldowns (Basic, 2nd Ward Skill, Ultimate)
  const hpPct = Math.max(0, Math.min(100, Math.round((state.hp / Math.max(1, state.maxHp)) * 100)));
  $('hub-hp-fill').style.width = `${hpPct}%`;
  $('hub-hp-text').textContent = `${state.hp}/${state.maxHp}`;

  $('btn-meditate').classList.toggle('active', state.meditating);
  $('meditate-label').textContent = state.meditating ? t(UI_TEXT.meditateActive) : t(UI_TEXT.meditateIdle);
  $('dash-cd-fill').style.height = `${Math.round(state.dashCooldownRatio * 100)}%`;
  $('atk-cd-fill').style.height = `${Math.round(state.attackCdRatio * 100)}%`;
  $('art-cd-fill').style.height = `${Math.round(state.artCdRatio * 100)}%`;
  $('art-cd-num').textContent = state.artCdSec > 0 ? String(state.artCdSec) : '';
  $('btn-art').classList.toggle('ready', state.artCdSec <= 0);
  $('btn-art').classList.toggle('buffing', state.buffActive);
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

  // Trial Tower HUD Banner (Cửu Trọng Thí Luyện Tháp)
  const towerBanner = $('tower-hud-banner');
  if (state.activeTower) {
    towerBanner.classList.add('visible');
    towerBanner.classList.toggle('below-boss', Boolean(state.activeBoss));
    $('tower-hud-title').textContent = state.activeTower.name;
    $('tower-hud-meta').textContent =
      getLang() === 'en'
        ? `Foes: ${state.activeTower.remaining}/${state.activeTower.total} · ${state.activeTower.timeLeftSec}s`
        : `Còn ${state.activeTower.remaining}/${state.activeTower.total} yêu thú · ${state.activeTower.timeLeftSec}s`;
    $('lbl-minimap-title').textContent =
      getLang() === 'en'
        ? `Trial Tower · F${state.activeTower.floor}`
        : `Cửu Trọng Tháp · T.${state.activeTower.floor}`;
  } else {
    if (towerBanner.classList.contains('visible')) {
      const regDef = WORLD_REGIONS.find((r) => r.id === state.regionId) || WORLD_REGIONS[0];
      $('lbl-minimap-title').textContent = bi(regDef.name);
    }
    towerBanner.classList.remove('visible', 'below-boss');
  }

  // Perfect Dodge Counter (+50% ATK) Floating Buff Pill
  const dodgePill = $('dodge-counter-pill');
  dodgePill.classList.toggle('visible', state.dodgeCounterActive);
  dodgePill.textContent =
    getLang() === 'en'
      ? '⚡ PERFECT DODGE · +50% ATK'
      : '⚡ THÂN PHÁP TUYỆT LUÂN · +50% CÔNG';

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

  // Populate Dual-Portrait RPG Dialogue Stage (Hero on left, Speaker/NPC on right)
  const heroId = profile?.characterId || 'diep_van_sinh';
  const heroPortrait = document.getElementById('interact-hero-portrait') as HTMLImageElement | null;
  const heroNameEl = document.getElementById('interact-hero-name');
  const npcPortrait = document.getElementById('interact-npc-portrait') as HTMLImageElement | null;
  const npcNameEl = document.getElementById('interact-npc-name');
  if (heroPortrait) heroPortrait.src = getHeroPortrait(heroId);
  if (heroNameEl) heroNameEl.textContent = profile?.daoHieu || 'Tu Sĩ';
  if (npcPortrait) npcPortrait.src = resolveNpcPortrait(item.npcSprite, item.id, item.kind);
  if (npcNameEl) npcNameEl.textContent = bi(item.speaker);

  const upgBtn = $<HTMLButtonElement>('btn-seed-upgrade');
  if (item.id === 'hat_giong' && profile) {
    const rpg = getRpg();
    const tierDef = SEED_TIERS[rpg.seedTier];
    const dropSummary = tierDef.drops
      .map((d) => `+${d.qty} ${ITEMS[d.itemId] ? bi(ITEMS[d.itemId].name) : d.itemId}`)
      .join(' · ');
    $('interact-modal-title').textContent =
      getLang() === 'en' ? `Spirit Garden · Lv.${rpg.seedTier}` : `Linh Điền · Cấp ${rpg.seedTier}`;
    $('interact-modal-text').textContent = `${bi(tierDef.name)} — ${bi(item.dialogue)}`;
    $('btn-interact-do').textContent =
      getLang() === 'en' ? `Water (+${tierDef.qiGain} Qi)` : `Tưới (+${tierDef.qiGain} Linh Khí)`;

    const yieldLine =
      getLang() === 'en'
        ? `Harvest: +${tierDef.qiGain} Qi · ${dropSummary}`
        : `Thu hoạch: +${tierDef.qiGain} Linh Khí · ${dropSummary}`;

    if (rpg.seedTier < 3 && tierDef.upgradeStoneCost) {
      const nextTier = (rpg.seedTier + 1) as 2 | 3;
      const needStones = tierDef.upgradeStoneCost;
      const needItem = tierDef.upgradeItem;
      const haveItem = needItem ? rpg.inventory[needItem.itemId] || 0 : 0;
      const canUpgrade =
        profile.stones >= needStones && (!needItem || haveItem >= needItem.qty);
      const costText = needItem && ITEMS[needItem.itemId]
        ? `${needStones} ${t(UI_TEXT.stoneLabel)} + ${needItem.qty} ${bi(ITEMS[needItem.itemId].name)}`
        : `${needStones} ${t(UI_TEXT.stoneLabel)}`;
      upgBtn.style.display = 'inline-flex';
      upgBtn.textContent = getLang() === 'en' ? `Upgrade Lv.${nextTier}` : `Nâng Cấp ${nextTier}`;
      upgBtn.disabled = !canUpgrade;
      upgBtn.style.opacity = canUpgrade ? '1' : '0.58';
      upgBtn.className = canUpgrade ? 'wood-action-btn gold' : 'wood-action-btn';
      $('interact-modal-hint').textContent =
        getLang() === 'en'
          ? `${yieldLine} | Lv.${nextTier} cost: ${costText}`
          : `${yieldLine} | Nâng cấp ${nextTier}: ${costText}`;
    } else {
      upgBtn.style.display = 'none';
      $('interact-modal-hint').textContent = `${yieldLine} · ${t(UI_TEXT.seedMaxNote)}`;
    }
  } else {
    upgBtn.style.display = 'none';
    $('interact-modal-title').textContent = bi(item.speaker);
    $('interact-modal-text').textContent = bi(item.dialogue);
    $('interact-modal-hint').textContent = bi(item.hint);
    $('btn-interact-do').textContent = bi(item.actionBtnText);
  }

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

function showTowerResult(floor: TowerFloorDef, victory: boolean, reason?: 'hp' | 'timeout'): void {
  if (!profile) return;
  const rpg = getRpg();
  lastTowerFloor = floor;
  joystick?.reset();
  closeAllRpgModals();

  const titleEl = $('tower-res-title');
  const subEl = $('tower-res-subtitle');
  const rewEl = $('tower-res-rewards');
  const nextBtn = $<HTMLButtonElement>('btn-tower-next');
  const retBtn = $<HTMLButtonElement>('btn-tower-return');

  if (victory) {
    const firstClear = !rpg.towerClaimedFloors.includes(floor.floor);
    if (floor.floor > rpg.towerBestFloor) rpg.towerBestFloor = floor.floor;
    if (firstClear) rpg.towerClaimedFloors.push(floor.floor);

    const qiGain = firstClear ? floor.rewardQi : Math.round(floor.rewardQi * 0.35);
    const stoneGain = firstClear ? floor.rewardStones : Math.round(floor.rewardStones * 0.35);
    const itemDef = ITEMS[floor.rewardItem.itemId];
    if (firstClear && itemDef) {
      addItemToBag(floor.rewardItem.itemId, floor.rewardItem.qty);
    }

    titleEl.textContent =
      getLang() === 'en' ? `FLOOR ${floor.floor} CLEARED!` : `VƯỢT TẦNG ${floor.floor} THÀNH CÔNG!`;
    subEl.textContent = firstClear
      ? getLang() === 'en'
        ? `First-clear milestone achieved for ${bi(floor.name)}!`
        : `Đạt kỷ lục vượt lần đầu ${bi(floor.name)}!`
      : getLang() === 'en'
        ? `Repeat trial completed for ${bi(floor.name)}.`
        : `Hoàn tất rèn luyện lại ${bi(floor.name)}.`;

    const rewParts = [`+${qiGain} ${t(UI_TEXT.qiLabel)}`, `+${stoneGain} ${t(UI_TEXT.stoneLabel)}`];
    if (firstClear && itemDef) {
      rewParts.push(`+${floor.rewardItem.qty} ${bi(itemDef.name)}`);
    }
    rewEl.innerHTML = rewParts.map((p) => `<span>${p}</span>`).join('');
    rewEl.style.display = 'flex';

    addRewards(qiGain, stoneGain, 0, `+${qiGain} ${t(UI_TEXT.qiLabel)}`);
    audioEngine.playUiJadeConfirm();
    okHaptic();

    const hasNext = floor.floor < TOWER_FLOORS.length;
    nextBtn.style.display = hasNext ? 'inline-flex' : 'none';
    nextBtn.textContent =
      getLang() === 'en' ? `Next Floor (${floor.floor + 1})` : `Lên Tầng ${floor.floor + 1}`;
  } else {
    titleEl.textContent =
      getLang() === 'en' ? `FLOOR ${floor.floor} FAILED` : `THÍ LUYỆN TẦNG ${floor.floor} CHƯA ĐẠT`;
    subEl.textContent =
      reason === 'timeout'
        ? getLang() === 'en'
          ? 'Time expired! Enhance your gear or trigger Perfect Dodge (+50% ATK) to clear faster.'
          : 'Đã hết thời gian thí luyện! Hãy Tinh Luyện pháp khí hoặc Khinh Công né vòng đỏ nhận +50% Công.'
        : getLang() === 'en'
          ? 'You were overwhelmed! Drink recovery pills & dash out of red Boss warnings.'
          : 'Khí huyết đã cạn! Hãy chuẩn bị đan dược hồi huyết và Khinh Công né vòng đỏ Boss.';
    rewEl.innerHTML = '';
    rewEl.style.display = 'none';
    audioEngine.playUiWoodClick();
    nextBtn.style.display = 'inline-flex';
    nextBtn.textContent = getLang() === 'en' ? `Retry Floor ${floor.floor}` : `Thử Lại Tầng ${floor.floor}`;
  }

  retBtn.textContent = getLang() === 'en' ? 'Leave Tower' : 'Rời Tháp';
  saveProfile();
  renderHub();
  $('modal-tower-result').classList.add('open');
}

function renderQuestsModal(): void {
  const rpg = getRpg();
  const list = $('quest-list');
  list.innerHTML = '';

  document.querySelectorAll<HTMLButtonElement>('#quest-tabs .rpg-tab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.qtab === activeQuestTab);
  });

  if (activeQuestTab === 'tower') {
    const summary = document.createElement('div');
    summary.className = 'tower-summary-banner';
    summary.innerHTML = `
      <strong>${getLang() === 'en' ? `Best Record: Floor ${rpg.towerBestFloor}/9` : `Kỷ Lục: Tầng ${rpg.towerBestFloor}/9`}</strong>
      <span>${getLang() === 'en' ? 'Dash out of Red Boss AoE → +50% ATK!' : 'Khinh Công né vòng đỏ Boss → +50% Công!'}</span>
    `;
    list.appendChild(summary);

    for (const fl of TOWER_FLOORS) {
      const unlocked = fl.floor <= rpg.towerBestFloor + 1;
      const cleared = rpg.towerClaimedFloors.includes(fl.floor);
      const itemDef = ITEMS[fl.rewardItem.itemId];
      const iconSrc = getItemIcon(fl.rewardItem.itemId);
      const tier = fl.isBossFloor ? 3 : fl.floor >= 7 ? 2 : fl.floor >= 4 ? 1 : 0;
      const recName = REALMS[fl.recRealm] ? bi(REALMS[fl.recRealm].name) : '';

      const rewParts = [`+${fl.rewardQi} ${t(UI_TEXT.qiLabel)}`, `+${fl.rewardStones} ${t(UI_TEXT.stoneLabel)}`];
      if (itemDef) rewParts.push(`+${fl.rewardItem.qty} ${bi(itemDef.name)}`);

      const row = document.createElement('div');
      row.className = 'rpg-card-row';
      row.innerHTML = `
        <div class="item-art-frame t${tier}">
          <img src="${iconSrc}" alt="">
        </div>
        <div class="rpg-card-copy">
          <div class="rpg-card-title">
            ${fl.isBossFloor ? `<span class="tier-pill t3">BOSS</span>` : `<span class="tier-pill t${tier}">Tầng ${fl.floor}</span>`}
            ${bi(fl.name)}
            ${cleared ? `<span class="enhance-lv-badge max">✓</span>` : ''}
          </div>
          <p class="rpg-card-desc">${bi(fl.desc)}</p>
          <div class="rpg-card-meta">
            ${getLang() === 'en' ? 'Rec.' : 'Khuyên'}: ${recName} · ${rewParts.join(' · ')}
          </div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = unlocked ? 'wood-action-btn gold' : 'wood-action-btn';
      btn.disabled = !unlocked;
      btn.style.opacity = unlocked ? '1' : '0.52';
      btn.textContent = !unlocked
        ? getLang() === 'en'
          ? `Clear F${fl.floor - 1}`
          : `Vượt T.${fl.floor - 1}`
        : cleared
          ? getLang() === 'en'
            ? 'Replay'
            : 'Đánh Lại'
          : getLang() === 'en'
            ? 'Challenge'
            : 'Khiêu Chiến';

      if (unlocked) {
        btn.addEventListener('click', () => {
          closeAllRpgModals();
          stage.getVillage()?.startTowerFloor(fl);
          audioEngine.playUiJadeConfirm();
          okHaptic();
        });
      }
      row.appendChild(btn);
      list.appendChild(row);
    }
    return;
  }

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

function renderManualsTab(): void {
  if (!profile) return;
  const rpg = getRpg();
  const list = $('gear-panel-manuals');
  list.innerHTML = '';

  for (const m of MANUALS) {
    const lv = Math.max(0, Math.min(m.maxLevel, rpg.manuals?.[m.id] || 0));
    const maxed = lv >= m.maxLevel;
    const stoneCost = m.baseStoneCost * (lv + 1);
    const qiReq = m.baseQiCost * (lv + 1);
    const stonesOk = profile.stones >= stoneCost;
    const qiOk = profile.qi >= qiReq;
    const canUpg = !maxed && stonesOk && qiOk;

    const stoneCol = stonesOk ? '#1d7557' : '#a6382b';
    const qiCol = qiOk ? '#1d7557' : '#a6382b';

    const manualTier = lv >= 4 ? 3 : lv >= 2 ? 2 : 1;
    const row = document.createElement('div');
    row.className = 'rpg-card-row';
    row.innerHTML = `
      <div class="item-art-frame t${manualTier}">
        <img src="${getManualIcon(m.id)}" alt="">
      </div>
      <div class="rpg-card-copy">
        <div class="rpg-card-title">
          <span class="tier-pill t${manualTier}">Tầng ${lv}/${m.maxLevel}</span>
          ${bi(m.name)}
        </div>
        <p class="rpg-card-desc">${bi(m.desc)}</p>
        ${
          maxed
            ? `<div class="rpg-card-meta" style="color:#1d7557;">${t(UI_TEXT.lblMaxLv)}</div>`
            : `<div class="rpg-card-meta">
                <span style="color:${stoneCol};">${stoneCost} ${t(UI_TEXT.stoneLabel)}</span> ·
                <span style="color:${qiCol};">${getLang() === 'en' ? 'Req.' : 'Cần'} ${qiReq} ${t(UI_TEXT.qiLabel)}</span>
              </div>`
        }
      </div>
    `;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = canUpg ? 'wood-action-btn gold' : 'wood-action-btn';
    btn.disabled = !canUpg;
    btn.style.opacity = canUpg ? '1' : '0.58';
    btn.textContent = maxed ? t(UI_TEXT.lblMaxLv) : t(UI_TEXT.btnUpgrade);

    if (canUpg) {
      btn.addEventListener('click', () => {
        if (!profile) return;
        profile.stones = Math.max(0, profile.stones - stoneCost);
        rpg.manuals[m.id] = lv + 1;
        applyGearToWorld();
        audioEngine.playUiJadeConfirm();
        okHaptic();
        stage.getVillage()?.spawnWorldFloat(`${bi(m.name)} Lv.${lv + 1}`, 0xffe484);
        stage.getVillage()?.triggerInteractEffect(0xffe484);
        saveProfile();
        renderHub();
        renderGearModal();
      });
    }

    row.appendChild(btn);
    list.appendChild(row);
  }
}

function renderPetsTab(): void {
  if (!profile) return;
  const rpg = getRpg();
  const list = $('gear-panel-pets');
  list.innerHTML = '';

  const treatQty = rpg.inventory.linh_thu_dan || 0;
  const coreQty = rpg.inventory.yeu_dan_so_cap || 0;

  for (const pet of COMPANIONS) {
    const owned = rpg.ownedCompanions.includes(pet.id);
    const isActive = rpg.activeCompanion === pet.id;
    const lv = Math.max(1, Math.min(5, rpg.companionLevels?.[pet.id] || 1));

    const bonusAtk = pet.passiveAtk + (lv - 1) * 3;
    const bonusQi = pet.passiveQi + (lv - 1);
    const healPerSec = pet.passiveHealPerSec > 0 ? +(pet.passiveHealPerSec + (lv - 1) * 1.5).toFixed(1) : 0;
    const statParts = [`+${bonusAtk} ${t(UI_TEXT.atkStatLabel)}`, `+${bonusQi} ${t(UI_TEXT.qiLabel)}`];
    if (healPerSec > 0) statParts.push(`+${healPerSec} HP/s`);

    let metaHtml = statParts.join(' · ');
    if (!owned) {
      const sOk = profile.stones >= pet.unlockStones;
      const itemReq = pet.unlockItem;
      const iHave = itemReq ? rpg.inventory[itemReq.itemId] || 0 : 0;
      const iOk = !itemReq || iHave >= itemReq.qty;
      metaHtml +=
        ` · <span style="color:${sOk ? '#1d7557' : '#a6382b'};">${pet.unlockStones} ${t(UI_TEXT.stoneLabel)}</span>` +
        (itemReq && ITEMS[itemReq.itemId]
          ? ` · <span style="color:${iOk ? '#1d7557' : '#a6382b'};">${bi(ITEMS[itemReq.itemId].name)} ${iHave}/${itemReq.qty}</span>`
          : '');
    } else if (lv < 5) {
      const foodLabel =
        treatQty > 0
          ? `${bi(ITEMS.linh_thu_dan.name)} (${treatQty})`
          : `${bi(ITEMS.yeu_dan_so_cap.name)} (${coreQty})`;
      metaHtml += ` · ${getLang() === 'en' ? 'Train' : 'Bồi dưỡng'}: ${foodLabel}`;
    }

    const petTier = lv >= 4 ? 3 : lv >= 2 ? 2 : 1;
    const row = document.createElement('div');
    row.className = 'rpg-card-row';
    row.innerHTML = `
      <div class="item-art-frame t${petTier}">
        <img src="${pet.sprite}" alt="${bi(pet.name)}">
      </div>
      <div class="rpg-card-copy">
        <div class="rpg-card-title">
          ${bi(pet.name)} ${owned ? `<span>Lv.${lv}/5</span>` : ''}
        </div>
        <p class="rpg-card-desc"><strong>${bi(pet.role)}</strong> — ${bi(pet.desc)}</p>
        <div class="rpg-card-meta">${metaHtml}</div>
      </div>
    `;

    const actionsWrap = document.createElement('div');
    actionsWrap.style.display = 'flex';
    actionsWrap.style.gap = '6px';
    actionsWrap.style.flexShrink = '0';

    if (!owned) {
      const itemReq = pet.unlockItem;
      const canTame =
        profile.stones >= pet.unlockStones &&
        (!itemReq || (rpg.inventory[itemReq.itemId] || 0) >= itemReq.qty);
      const tameBtn = document.createElement('button');
      tameBtn.type = 'button';
      tameBtn.className = canTame ? 'wood-action-btn gold' : 'wood-action-btn';
      tameBtn.disabled = !canTame;
      tameBtn.style.opacity = canTame ? '1' : '0.58';
      tameBtn.textContent = t(UI_TEXT.btnUnlockPet);
      if (canTame) {
        tameBtn.addEventListener('click', () => {
          if (!profile) return;
          profile.stones = Math.max(0, profile.stones - pet.unlockStones);
          if (itemReq) {
            rpg.inventory[itemReq.itemId] = Math.max(0, (rpg.inventory[itemReq.itemId] || 0) - itemReq.qty);
          }
          rpg.ownedCompanions.push(pet.id);
          rpg.companionLevels[pet.id] = 1;
          rpg.activeCompanion = pet.id;
          applyGearToWorld();
          audioEngine.playUiJadeConfirm();
          okHaptic();
          stage.getVillage()?.spawnWorldFloat(`+${bi(pet.name)}`, 0x7ef5ca);
          saveProfile();
          renderHub();
          renderGearModal();
        });
      }
      actionsWrap.appendChild(tameBtn);
    } else {
      const summonBtn = document.createElement('button');
      summonBtn.type = 'button';
      summonBtn.className = isActive ? 'wood-action-btn' : 'wood-action-btn gold';
      summonBtn.disabled = isActive;
      summonBtn.style.opacity = isActive ? '0.68' : '1';
      summonBtn.textContent = isActive ? t(UI_TEXT.lblActivePet) : t(UI_TEXT.btnSummon);
      if (!isActive) {
        summonBtn.addEventListener('click', () => {
          rpg.activeCompanion = pet.id;
          applyGearToWorld();
          audioEngine.playUiJadeConfirm();
          tapHaptic();
          stage.getVillage()?.spawnWorldFloat(bi(pet.name), 0x8ef5d4);
          saveProfile();
          renderHub();
          renderGearModal();
        });
      }
      actionsWrap.appendChild(summonBtn);

      if (lv < 5) {
        const canFeed = treatQty > 0 || coreQty > 0;
        const feedBtn = document.createElement('button');
        feedBtn.type = 'button';
        feedBtn.className = canFeed ? 'wood-action-btn gold' : 'wood-action-btn';
        feedBtn.disabled = !canFeed;
        feedBtn.style.opacity = canFeed ? '1' : '0.55';
        feedBtn.textContent = t(UI_TEXT.btnFeedPet);
        if (canFeed) {
          feedBtn.addEventListener('click', () => {
            if ((rpg.inventory.linh_thu_dan || 0) > 0) {
              rpg.inventory.linh_thu_dan -= 1;
            } else if ((rpg.inventory.yeu_dan_so_cap || 0) > 0) {
              rpg.inventory.yeu_dan_so_cap -= 1;
            } else {
              return;
            }
            rpg.companionLevels[pet.id] = lv + 1;
            applyGearToWorld();
            audioEngine.playUiJadeConfirm();
            okHaptic();
            stage.getVillage()?.spawnWorldFloat(`${bi(pet.name)} Lv.${lv + 1}`, 0xffe484);
            saveProfile();
            renderHub();
            renderGearModal();
          });
        }
        actionsWrap.appendChild(feedBtn);
      }
    }

    row.appendChild(actionsWrap);
    list.appendChild(row);
  }
}

function renderTitlesTab(): void {
  if (!profile) return;
  const rpg = getRpg();
  const list = $('gear-panel-titles');
  list.innerHTML = '';

  const rates = getOfflineRates(profile.realm, rpg);
  const activeDef = getActiveTitleDef(profile.realm, rpg);
  const summary = document.createElement('div');
  summary.className = 'tower-summary-banner';
  summary.innerHTML = `
    <strong style="white-space:nowrap;">${getLang() === 'en' ? 'Active' : 'Đang Đeo'}: <span style="color:${activeDef.colorCss};">« ${bi(activeDef.name)} »</span></strong>
    <span>${getLang() === 'en' ? `Offline Vein: +${rates.qiPerHour} Qi/h · +${rates.stonesPerHour} Stones/h` : `Bế Quan: +${rates.qiPerHour} Linh khí/h · +${rates.stonesPerHour} Linh thạch/h`}</span>
  `;
  list.appendChild(summary);

  for (const td of TITLES) {
    const unlocked = isTitleUnlocked(td.id, profile.realm, rpg);
    const equipped = activeDef.id === td.id;
    const stats: string[] = [];
    if (td.atkBonus > 0) stats.push(`+${td.atkBonus} ${t(UI_TEXT.atkStatLabel)}`);
    if (td.hpBonus > 0) stats.push(`+${td.hpBonus} HP`);
    if (td.qiBonus > 0) stats.push(`+${td.qiBonus} ${t(UI_TEXT.qiLabel)}`);
    if (td.staminaBonus > 0) stats.push(`+${td.staminaBonus} ${t(UI_TEXT.staminaLabel)}`);
    if (td.speedBonus > 0) stats.push(`+${td.speedBonus}% ${getLang() === 'en' ? 'Spd' : 'Tốc'}`);
    if (td.cdReduce > 0) stats.push(`-${td.cdReduce}% CD`);

    const row = document.createElement('div');
    row.className = 'rpg-card-row';
    row.innerHTML = `
      <div class="item-art-frame t${td.tier}">
        <img src="${td.icon}" alt="">
      </div>
      <div class="rpg-card-copy">
        <div class="rpg-card-title">
          <span class="title-preview-pill" style="color:${td.colorCss};">« ${bi(td.name)} »</span>
        </div>
        <p class="rpg-card-desc">${bi(td.condition)}</p>
        <div class="rpg-card-meta" style="color:${unlocked ? '#1d7557' : '#8b5c34'};">
          ${stats.join(' · ')}
        </div>
      </div>
    `;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = equipped ? 'wood-action-btn' : unlocked ? 'wood-action-btn gold' : 'wood-action-btn';
    btn.disabled = equipped || !unlocked;
    btn.style.opacity = equipped ? '0.68' : unlocked ? '1' : '0.48';
    btn.textContent = equipped
      ? getLang() === 'en'
        ? 'Active'
        : 'Đang Đeo'
      : unlocked
        ? getLang() === 'en'
          ? 'Equip'
          : 'Đeo Danh Hiệu'
        : getLang() === 'en'
          ? 'Locked'
          : 'Chưa Đạt';

    if (unlocked && !equipped) {
      btn.addEventListener('click', () => {
        rpg.activeTitleId = td.id;
        applyGearToWorld();
        audioEngine.playUiJadeConfirm();
        okHaptic();
        stage.getVillage()?.spawnWorldFloat(`« ${bi(td.name)} »`, td.colorHex, -148);
        stage.getVillage()?.triggerInteractEffect(td.colorHex);
        saveProfile();
        renderHub();
        renderGearModal();
      });
    }
    row.appendChild(btn);
    list.appendChild(row);
  }
}

function renderGearModal(): void {
  const rpg = getRpg();

  document.querySelectorAll<HTMLButtonElement>('#gear-tabs .rpg-tab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.gtab === activeGearTab);
  });

  $('gear-panel-equip').style.display = activeGearTab === 'equip' ? 'grid' : 'none';
  $('gear-panel-manuals').style.display = activeGearTab === 'manuals' ? 'flex' : 'none';
  $('gear-panel-pets').style.display = activeGearTab === 'pets' ? 'flex' : 'none';
  $('gear-panel-titles').style.display = activeGearTab === 'titles' ? 'flex' : 'none';

  if (activeGearTab === 'manuals') {
    renderManualsTab();
    return;
  }
  if (activeGearTab === 'pets') {
    renderPetsTab();
    return;
  }
  if (activeGearTab === 'titles') {
    renderTitlesTab();
    return;
  }

  const slotsGrid = $('gear-slots-grid');
  slotsGrid.innerHTML = '';

  const slots: EquipSlot[] = ['weapon', 'robe', 'jade', 'boots'];
  for (const s of slots) {
    const eqId = rpg.equipped[s];
    const eq = eqId ? EQUIP_CATALOG[eqId] : null;
    const lv = eq ? getEquipEnhanceLevel(rpg, eq.id) : 0;
    const box = document.createElement('div');
    box.className =
      'gear-slot-box' + (eq ? ' filled' : '') + (lastEquippedSlot === s ? ' just-equipped' : '');
    const icoHtml = eq
      ? `<div class="item-art-frame t${eq.tier}"><img src="${getEquipIcon(eq.id)}" alt=""></div>`
      : `<div class="gear-slot-empty-ico">✦</div>`;
    const lvTag =
      lv > 0
        ? `<span class="enhance-lv-badge${lv >= MAX_EQUIP_ENHANCE ? ' max' : ''}">+${lv}</span>`
        : '';
    box.innerHTML = `
      ${icoHtml}
      <div class="gear-slot-text">
        <span class="gear-slot-lbl">${bi(SLOT_NAMES[s])}${lvTag}</span>
        <span class="gear-slot-val">${eq ? bi(eq.name) : '—'}</span>
      </div>
    `;
    slotsGrid.appendChild(box);
  }
  lastEquippedSlot = null;

  const b = computeGearBonuses(rpg);
  $('gear-bonus-bar').innerHTML = `
    <span>+${b.atkBonus} ${t(UI_TEXT.atkStatLabel)}</span>
    <span>+${b.maxHpBonus} HP</span>
    <span>+${b.qiBonus} ${t(UI_TEXT.qiLabel)}</span>
    <span>+${b.gatherBonus} ${getLang() === 'en' ? 'Yield' : 'Thu thập'}</span>
    <span>+${b.maxStaminaBonus} ${t(UI_TEXT.staminaLabel)}</span>
    <span>+${b.speedBonus}% ${getLang() === 'en' ? 'Speed' : 'Tốc độ'}</span>
    ${b.cdReductionPct > 0 ? `<span>-${b.cdReductionPct}% CD</span>` : ''}
  `;

  const bag = $('bag-items-list');
  bag.innerHTML = '';
  let count = 0;

  // 1. Owned Equipment pieces (with Tinh Luyện +1..+9 enhancement!)
  for (const eqId of rpg.ownedEquips) {
    const eq = EQUIP_CATALOG[eqId];
    if (!eq) continue;
    count++;
    const isEquipped = rpg.equipped[eq.slot] === eq.id;
    const lv = getEquipEnhanceLevel(rpg, eq.id);
    const maxed = lv >= MAX_EQUIP_ENHANCE;
    const st = getEnhancedEquipStats(eq, lv);
    const statBits: string[] = [];
    if (st.atkBonus > 0) statBits.push(`+${st.atkBonus} ${t(UI_TEXT.atkStatLabel)}`);
    if (st.maxHpBonus > 0) statBits.push(`+${st.maxHpBonus} HP`);
    if (st.qiBonus > 0) statBits.push(`+${st.qiBonus} ${t(UI_TEXT.qiLabel)}`);
    if (st.maxStaminaBonus > 0) statBits.push(`+${st.maxStaminaBonus} ${t(UI_TEXT.staminaLabel)}`);
    if (st.speedBonus > 0) statBits.push(`+${st.speedBonus}% ${getLang() === 'en' ? 'Spd' : 'Tốc'}`);
    if (st.gatherBonus > 0) statBits.push(`+${st.gatherBonus} ${getLang() === 'en' ? 'Yield' : 'Thu'}`);

    let enhanceMetaHtml = `<div class="rpg-card-meta" style="color:#1d7557;">${getLang() === 'en' ? 'Max Refined (+9)' : 'Tinh Luyện Tối Đa (+9)'}</div>`;
    let canEnhance = false;
    const cost = getEquipEnhanceCost(eq.id, lv);
    if (!maxed && profile) {
      const stonesOk = profile.stones >= cost.stones;
      const haveMat = rpg.inventory[cost.itemId] || 0;
      const matOk = haveMat >= cost.itemQty;
      canEnhance = stonesOk && matOk;
      const matName = ITEMS[cost.itemId] ? bi(ITEMS[cost.itemId].name) : cost.itemId;
      enhanceMetaHtml = `
        <div class="rpg-card-meta">
          <span style="color:${stonesOk ? '#1d7557' : '#a6382b'};">${cost.stones} ${t(UI_TEXT.stoneLabel)}</span> ·
          <span style="color:${matOk ? '#1d7557' : '#a6382b'};">${matName} ${haveMat}/${cost.itemQty}</span>
        </div>
      `;
    }

    const lvPill =
      lv > 0
        ? `<span class="enhance-lv-badge${maxed ? ' max' : ''}">+${lv}</span>`
        : '';

    const row = document.createElement('div');
    row.className = 'rpg-card-row';
    row.innerHTML = `
      <div class="item-art-frame t${eq.tier}">
        <img src="${getEquipIcon(eq.id)}" alt="">
      </div>
      <div class="rpg-card-copy">
        <div class="rpg-card-title">
          <span class="tier-pill t${eq.tier}">${bi(TIER_NAMES[eq.tier])}</span>
          ${bi(eq.name)}${lvPill}
        </div>
        <p class="rpg-card-desc">${statBits.join(' · ')}</p>
        ${enhanceMetaHtml}
      </div>
    `;

    const actionsCol = document.createElement('div');
    actionsCol.className = 'gear-card-actions';

    const eqBtn = document.createElement('button');
    eqBtn.type = 'button';
    eqBtn.className = isEquipped ? 'wood-action-btn' : 'wood-action-btn gold';
    eqBtn.disabled = isEquipped;
    eqBtn.style.opacity = isEquipped ? '0.68' : '1';
    eqBtn.textContent = isEquipped ? t(UI_TEXT.lblEquipped) : t(UI_TEXT.btnEquip);
    if (!isEquipped) {
      eqBtn.addEventListener('click', () => {
        rpg.equipped[eq.slot] = eq.id;
        lastEquippedSlot = eq.slot;
        applyGearToWorld();
        recordQuestAction('equip_any', 1);
        audioEngine.playUiJadeConfirm();
        okHaptic();
        stage.getVillage()?.triggerInteractEffect(0xffe484);
        saveProfile();
        renderHub();
        renderGearModal();
      });
    }
    actionsCol.appendChild(eqBtn);

    const enhBtn = document.createElement('button');
    enhBtn.type = 'button';
    enhBtn.className = canEnhance ? 'wood-action-btn enhance-btn' : 'wood-action-btn';
    enhBtn.disabled = !canEnhance;
    enhBtn.style.opacity = canEnhance ? '1' : '0.54';
    enhBtn.textContent = maxed
      ? getLang() === 'en'
        ? 'Max +9'
        : 'Tối Đa'
      : getLang() === 'en'
        ? `Refine +${lv + 1}`
        : `Luyện +${lv + 1}`;
    if (canEnhance) {
      enhBtn.addEventListener('click', () => {
        if (!profile) return;
        const curLv = getEquipEnhanceLevel(rpg, eq.id);
        if (curLv >= MAX_EQUIP_ENHANCE) return;
        const c = getEquipEnhanceCost(eq.id, curLv);
        if (profile.stones < c.stones || (rpg.inventory[c.itemId] || 0) < c.itemQty) return;
        profile.stones = Math.max(0, profile.stones - c.stones);
        rpg.inventory[c.itemId] = Math.max(0, (rpg.inventory[c.itemId] || 0) - c.itemQty);
        const nextLv = curLv + 1;
        rpg.equipLevels[eq.id] = nextLv;
        if (rpg.equipped[eq.slot] === eq.id) {
          lastEquippedSlot = eq.slot;
        }
        applyGearToWorld();
        audioEngine.playUiJadeConfirm();
        okHaptic();
        stage.getVillage()?.spawnWorldFloat(`${bi(eq.name)} +${nextLv}!`, 0xffe484);
        stage.getVillage()?.triggerInteractEffect(0xffe484);
        saveProfile();
        renderHub();
        renderGearModal();
        playGearEnhanceFx(getEquipIcon(eq.id), eq.tier, bi(eq.name), nextLv);
      });
    }
    actionsCol.appendChild(enhBtn);

    row.appendChild(actionsCol);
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
      <div class="item-art-frame t${def.tier}">
        <img src="${getItemIcon(itemId)}" alt="">
      </div>
      <div class="rpg-card-copy">
        <div class="rpg-card-title">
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

function renderMarketModal(): void {
  if (!profile) return;
  const rpg = getRpg();
  const list = $('market-list');
  list.innerHTML = '';

  document.querySelectorAll<HTMLButtonElement>('#market-tabs .rpg-tab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.mtab === activeMarketTab);
  });

  if (activeMarketTab === 'buy') {
    for (const offer of MARKET_BUY_OFFERS) {
      const def = ITEMS[offer.itemId];
      if (!def) continue;
      const canBuy = profile.stones >= offer.priceStones;
      const ownedQty = rpg.inventory[offer.itemId] || 0;

      const row = document.createElement('div');
      row.className = 'rpg-card-row';
      row.innerHTML = `
        <div class="item-art-frame t${def.tier}">
          <img src="${getItemIcon(offer.itemId)}" alt="">
        </div>
        <div class="rpg-card-copy">
          <div class="rpg-card-title">
            ${bi(def.name)} ×${offer.qty} <span>(${getLang() === 'en' ? 'Bag' : 'Túi'}: ${ownedQty})</span>
          </div>
          <p class="rpg-card-desc">${bi(def.desc)}</p>
          <div class="rpg-card-meta" style="color:${canBuy ? '#1d7557' : '#a6382b'};">
            ${offer.priceStones} ${t(UI_TEXT.stoneLabel)}
          </div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = canBuy ? 'wood-action-btn gold' : 'wood-action-btn';
      btn.disabled = !canBuy;
      btn.style.opacity = canBuy ? '1' : '0.56';
      btn.textContent = `${t(UI_TEXT.btnBuy)} (${offer.priceStones})`;
      if (canBuy) {
        btn.addEventListener('click', () => {
          if (!profile || profile.stones < offer.priceStones) return;
          profile.stones -= offer.priceStones;
          addItemToBag(offer.itemId, offer.qty);
          recordQuestAction('market_trade', 1);
          audioEngine.playUiJadeConfirm();
          okHaptic();
          stage.getVillage()?.spawnWorldFloat(`+${offer.qty} ${bi(def.name)}`, 0xffe484);
          saveProfile();
          renderHub();
          renderMarketModal();
        });
      }
      row.appendChild(btn);
      list.appendChild(row);
    }
  } else {
    let sellCount = 0;
    for (const [itemId, qty] of Object.entries(rpg.inventory)) {
      if (qty <= 0) continue;
      const unitPrice = ITEM_SELL_PRICES[itemId];
      const def = ITEMS[itemId];
      if (!unitPrice || !def) continue;
      sellCount++;

      const row = document.createElement('div');
      row.className = 'rpg-card-row';
      row.innerHTML = `
        <div class="item-art-frame t${def.tier}">
          <img src="${getItemIcon(itemId)}" alt="">
        </div>
        <div class="rpg-card-copy">
          <div class="rpg-card-title">
            ${bi(def.name)} <span>×${qty}</span>
          </div>
          <p class="rpg-card-desc">${bi(def.desc)}</p>
          <div class="rpg-card-meta" style="color:#1d7557;">
            +${unitPrice} ${t(UI_TEXT.stoneLabel)} / ${getLang() === 'en' ? 'each' : 'món'}
          </div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wood-action-btn gold';
      btn.textContent = `${t(UI_TEXT.btnSell)} (+${unitPrice})`;
      btn.addEventListener('click', () => {
        if (!profile || (rpg.inventory[itemId] || 0) <= 0) return;
        rpg.inventory[itemId] -= 1;
        recordQuestAction('market_trade', 1);
        audioEngine.playQiPickup();
        tapHaptic();
        addRewards(0, unitPrice, 0, `+${unitPrice} ${t(UI_TEXT.stoneLabel)}`);
        renderMarketModal();
      });
      row.appendChild(btn);
      list.appendChild(row);
    }

    if (sellCount === 0) {
      list.innerHTML = `<p class="rpg-card-desc" style="padding:14px;text-align:center;">${t(UI_TEXT.emptyBag)}</p>`;
    }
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
    const iconSrc =
      rec.resultType === 'equip' ? getEquipIcon(rec.resultId) : getItemIcon(rec.resultId);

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
      <div class="item-art-frame t${tier}">
        <img src="${iconSrc}" alt="">
      </div>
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
            lastEquippedSlot = eq.slot;
            applyGearToWorld();
            recordQuestAction('equip_any', 1);
          }
          recordQuestAction('craft_equip', 1);
        } else {
          addItemToBag(rec.resultId, rec.resultQty);
          recordQuestAction('craft_pill', 1);
        }
        audioEngine.playUiWoodClick();
        tapHaptic();
        stage.getVillage()?.spawnWorldFloat(`+${title}`, 0x9ef5c8);
        stage.getVillage()?.triggerInteractEffect(0xffe484);
        saveProfile();
        renderHub();
        renderCraftModal();
        playCraftFx(iconSrc, tier, title, rec.tab === 'forge');
      });
    }

    row.appendChild(btn);
    list.appendChild(row);
  }
}

function renderWorldMapModal(): void {
  if (!profile) return;
  const rpg = getRpg();
  const v = stage.getVillage();
  const atArray = canTeleportFromMap || (v?.isNearTeleportArray() ?? false);
  $('lbl-worldmap-title').textContent = atArray ? t(UI_TEXT.worldMapTitle) : t(UI_TEXT.worldMapAtlasTitle);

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
  const atlasNote =
    !atArray && !isCurrent && sel.playable && unlocked
      ? getLang() === 'en'
        ? ' — Walk to the Ancient Array to teleport.'
        : ' — Cần đi tới Cổ Trận Truyền Tống để dịch chuyển.'
      : '';
  $('wm-sel-desc').textContent = `${bi(sel.desc)} (${bi(sel.activities)})${atlasNote}`;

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
  } else if (!atArray) {
    tpBtn.textContent = t(UI_TEXT.btnGuideToArray);
    tpBtn.disabled = false;
    tpBtn.style.opacity = '1';
  } else {
    tpBtn.textContent = t(UI_TEXT.btnTeleport);
    tpBtn.disabled = false;
    tpBtn.style.opacity = '1';
  }
}

function closeAllRpgModals(): void {
  hideCraftFx();
  hideGearEnhanceFx();
  $('modal-quests').classList.remove('open');
  $('modal-gear').classList.remove('open');
  $('modal-craft').classList.remove('open');
  $('modal-market').classList.remove('open');
  $('modal-worldmap').classList.remove('open');
  $('modal-tower-result').classList.remove('open');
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
    onPerfectDodge: () => {
      audioEngine.playUiJadeConfirm();
      okHaptic();
    },
    onTowerClear: (floor) => {
      showTowerResult(floor, true);
    },
    onTowerFail: (floor, reason) => {
      showTowerResult(floor, false, reason);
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
      if (def.id.startsWith('tower_')) {
        recordQuestAction('daily_spar', 1);
        return;
      }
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
        if (def.id === 'hn_boss_giao_vuong') {
          recordQuestAction('defeat_water_boss', 1);
        }
        if (def.id === 'lt_boss_kiem_ton') {
          recordQuestAction('defeat_sword_boss', 1);
        }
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

  // Màn 5: Context-smart Interact / Gather / Market / Teleport Button
  $('btn-interact').addEventListener('click', () => {
    const v = stage.getVillage();
    const near = v?.getNearbyInteractable();
    if (!near || !profile) {
      playTone(soundEnabled, 320, 0.06, 'sine', 0.03);
      return;
    }

    if (near.kind === 'teleport') {
      joystick.reset();
      closeAllRpgModals();
      canTeleportFromMap = true;
      selectedWorldRegion = getRpg().regionId;
      renderWorldMapModal();
      $('modal-worldmap').classList.add('open');
      audioEngine.playPrologueScroll();
      tapHaptic();
      return;
    }

    if (near.id === 'phuong_thi' || near.id === 'tran_bao_cac_shop') {
      joystick.reset();
      closeAllRpgModals();
      renderMarketModal();
      $('modal-market').classList.add('open');
      audioEngine.playInteractChime();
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
  $('btn-seed-upgrade').addEventListener('click', () => {
    const item = activeInteractable;
    if (!item || item.id !== 'hat_giong' || !profile) return;
    const rpg = getRpg();
    if (rpg.seedTier >= 3) return;
    const curDef = SEED_TIERS[rpg.seedTier];
    const needStones = curDef.upgradeStoneCost || 0;
    const needItem = curDef.upgradeItem;
    if (profile.stones < needStones) return;
    if (needItem && (rpg.inventory[needItem.itemId] || 0) < needItem.qty) return;

    profile.stones -= needStones;
    if (needItem) {
      rpg.inventory[needItem.itemId] = Math.max(0, (rpg.inventory[needItem.itemId] || 0) - needItem.qty);
    }
    rpg.seedTier = (rpg.seedTier + 1) as 2 | 3;
    const nextDef = SEED_TIERS[rpg.seedTier];
    audioEngine.playUiJadeConfirm();
    okHaptic();
    stage.getVillage()?.triggerInteractEffect(0x68f2b8);
    stage.getVillage()?.spawnWorldFloat(bi(nextDef.name), 0x8ef5c8, -142);
    saveProfile();
    renderHub();
    openInteractModal(item, false);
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
    const rpg = getRpg();
    const bonuses = computeGearBonuses(rpg);
    const parts: string[] = [];
    let qiGain = item.qiGain > 0 ? item.qiGain + bonuses.qiBonus : 0;

    if (item.id === 'hat_giong') {
      const tierDef = SEED_TIERS[rpg.seedTier];
      qiGain = tierDef.qiGain + bonuses.qiBonus;
      parts.push(`+${qiGain} ${t(UI_TEXT.qiLabel)}`);
      tierDef.drops.forEach((d, idx) => {
        const qty = d.qty + (idx === 0 && bonuses.gatherBonus > 0 ? 1 : 0);
        addItemToBag(d.itemId, qty);
        if (ITEMS[d.itemId]) parts.push(`+${qty} ${bi(ITEMS[d.itemId].name)}`);
      });
    } else {
      if (qiGain > 0) parts.push(`+${qiGain} ${t(UI_TEXT.qiLabel)}`);
      if (item.stoneGain > 0) parts.push(`+${item.stoneGain} ${t(UI_TEXT.stoneLabel)}`);
      if (item.dropItemId && ITEMS[item.dropItemId]) {
        const qty = (item.dropQty || 1) + (bonuses.gatherBonus > 0 ? 1 : 0);
        addItemToBag(item.dropItemId, qty);
        parts.push(`+${qty} ${bi(ITEMS[item.dropItemId].name)}`);
      }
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

  // RPG Modal Openers & Closers
  const openQuests = () => {
    joystick.reset();
    closeAllRpgModals();
    renderQuestsModal();
    $('modal-quests').classList.add('open');
    audioEngine.playUiWoodClick();
    tapHaptic();
  };
  $('btn-open-quests').addEventListener('click', openQuests);
  $('quest-tracker-pill').addEventListener('click', () => {
    const rpg = getRpg();
    const q = getActiveTrackedQuest(rpg);
    if (!q) {
      openQuests();
      return;
    }
    const prog = Math.min(q.target, rpg.questProgress[q.id] || 0);
    if (prog >= q.target) {
      openQuests();
      return;
    }
    const spec = getQuestGuideSpec(q);
    const v = stage?.getVillage();
    v?.setQuestGuide(spec);
    v?.pulseQuestGuide();
    audioEngine.playInteractChime();
    tapHaptic();
    if (spec.modalShortcut === 'craft') {
      joystick.reset();
      closeAllRpgModals();
      activeCraftTab = q.action === 'craft_equip' ? 'forge' : 'alchemy';
      renderCraftModal();
      $('modal-craft').classList.add('open');
      return;
    }
    if (spec.modalShortcut === 'gear') {
      joystick.reset();
      closeAllRpgModals();
      activeGearTab = 'equip';
      renderGearModal();
      $('modal-gear').classList.add('open');
      return;
    }
    v?.spawnWorldFloat(bi(spec.hint), 0x7ef5d2, -138);
  });
  $('btn-close-quests').addEventListener('click', () => {
    audioEngine.playUiWoodClick();
    $('modal-quests').classList.remove('open');
  });
  document.querySelectorAll<HTMLButtonElement>('#quest-tabs .rpg-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qtab = btn.dataset.qtab;
      activeQuestTab = qtab === 'daily' ? 'daily' : qtab === 'tower' ? 'tower' : 'main';
      audioEngine.playUiWoodClick();
      renderQuestsModal();
    });
  });

  $('btn-wm-tower').addEventListener('click', () => {
    joystick.reset();
    closeAllRpgModals();
    activeQuestTab = 'tower';
    renderQuestsModal();
    $('modal-quests').classList.add('open');
    audioEngine.playUiWoodClick();
    tapHaptic();
  });

  $('btn-tower-exit').addEventListener('click', () => {
    closeAllRpgModals();
    stage.getVillage()?.exitTowerMode();
    audioEngine.playUiWoodClick();
    tapHaptic();
    renderHub();
  });

  $('btn-tower-return').addEventListener('click', () => {
    closeAllRpgModals();
    stage.getVillage()?.exitTowerMode();
    audioEngine.playUiWoodClick();
    tapHaptic();
    renderHub();
  });

  $('btn-tower-next').addEventListener('click', () => {
    closeAllRpgModals();
    const rpg = getRpg();
    const cur = lastTowerFloor;
    if (!cur) {
      stage.getVillage()?.exitTowerMode();
      return;
    }
    const cleared = rpg.towerClaimedFloors.includes(cur.floor);
    const targetFloorNum = cleared ? Math.min(TOWER_FLOORS.length, cur.floor + 1) : cur.floor;
    const nextFloor = TOWER_FLOORS.find((f) => f.floor === targetFloorNum) || cur;
    stage.getVillage()?.startTowerFloor(nextFloor);
    audioEngine.playUiJadeConfirm();
    okHaptic();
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
    hideGearEnhanceFx();
    audioEngine.playUiWoodClick();
    $('modal-gear').classList.remove('open');
  });
  $('gear-enhance-fx').addEventListener('click', () => {
    hideGearEnhanceFx();
  });
  document.querySelectorAll<HTMLButtonElement>('#gear-tabs .rpg-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.gtab;
      activeGearTab =
        tab === 'manuals' ? 'manuals' : tab === 'pets' ? 'pets' : tab === 'titles' ? 'titles' : 'equip';
      audioEngine.playUiWoodClick();
      renderGearModal();
    });
  });

  $('btn-offline-claim').addEventListener('click', () => {
    if (!profile || !pendingOffline) {
      $('modal-offline').classList.remove('open');
      return;
    }
    const rew = pendingOffline;
    pendingOffline = null;
    for (const it of rew.items) {
      addItemToBag(it.itemId, it.qty);
    }
    getRpg().lastActiveTs = Date.now();
    $('modal-offline').classList.remove('open');
    audioEngine.playUiJadeConfirm();
    okHaptic();
    stage.getVillage()?.triggerInteractEffect(0xffe88c);
    addRewards(
      rew.qiGain,
      rew.stoneGain,
      0,
      `+${fmt(rew.qiGain)} ${t(UI_TEXT.qiLabel)} · +${fmt(rew.stoneGain)} ${t(UI_TEXT.stoneLabel)}`
    );
  });

  $('btn-close-market').addEventListener('click', () => {
    audioEngine.playUiWoodClick();
    $('modal-market').classList.remove('open');
  });
  document.querySelectorAll<HTMLButtonElement>('#market-tabs .rpg-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeMarketTab = btn.dataset.mtab === 'sell' ? 'sell' : 'buy';
      audioEngine.playUiWoodClick();
      renderMarketModal();
    });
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
    hideCraftFx();
    audioEngine.playUiWoodClick();
    $('modal-craft').classList.remove('open');
  });
  $('craft-fx-stage').addEventListener('click', () => {
    hideCraftFx();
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
    canTeleportFromMap = stage.getVillage()?.isNearTeleportArray() ?? false;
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

    // Physical Teleportation Array Rule: players must walk to this region's Cổ Trận Truyền Tống to teleport!
    const atArray = canTeleportFromMap || (v?.isNearTeleportArray() ?? false);
    if (!atArray) {
      $('modal-worldmap').classList.remove('open');
      v?.guideToTeleportArray(35);
      v?.spawnWorldFloat(t(UI_TEXT.needArrayHint), 0x7ef7ce, -138);
      audioEngine.playUiJadeConfirm();
      tapHaptic();
      return;
    }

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
      stage.teleportRegion(target.id as PlayableRegionId);
      if (target.id === 'van_moc_son_coc') recordQuestAction('visit_van_moc', 1);
      if (target.id === 'huyen_ngoc_thuy_cac') recordQuestAction('visit_huyen_ngoc', 1);
      if (target.id === 'linh_tieu_tien_son') recordQuestAction('visit_linh_tieu', 1);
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

  const doArtSkill = () => {
    if (activeScreen !== 'hub' || !profile) return;
    const v = stage.getVillage();
    if (!v) return;
    const kit = v.getActiveSkillKit();
    if (profile.stamina < kit.artStaminaCost) {
      v.spawnWorldFloat(t(UI_TEXT.lowStamina), 0xf5b5a8);
      playTone(soundEnabled, 260, 0.1, 'sawtooth', 0.04);
      return;
    }
    const res = v.triggerArtSkill();
    if (res.ok) {
      profile.stamina = Math.max(0, profile.stamina - kit.artStaminaCost);
      renderHub();
      audioEngine.playSpiritWard();
      okHaptic();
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
  $('btn-art').addEventListener('click', doArtSkill);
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
    } else if (k === 'q' || k === 'u') {
      doArtSkill();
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
