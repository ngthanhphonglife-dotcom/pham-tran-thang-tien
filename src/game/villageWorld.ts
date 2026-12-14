import {
  Container,
  DisplacementFilter,
  Graphics,
  Sprite,
  Text,
  TextStyle,
  Texture,
  TilingSprite,
} from 'pixi.js';
import { bi } from './data';
import {
  InteractableDef,
  REGION_WORLDS,
  RegionWorldConfig,
  ZoneDef,
} from './villageData';
import { MODULAR_BLUEPRINTS, ModularRegionBlueprint, PlayableRegionId } from './modularData';
import {
  COMPANIONS,
  type CompanionId,
  type QuestGuideSpec,
  type RegionId,
  type TowerFloorDef,
} from './rpgSystems';
import {
  ENEMY_SPAWNS,
  EnemySpawnDef,
  EnemyVisualKind,
  HeroId,
  HeroSkillKit,
  UltimateVfxKind,
  getHeroSkillKit,
} from './combatData';

export interface HeroAnim24 {
  walkDown: Texture[];
  walkSide: Texture[];
  walkUp: Texture[];
  interact: Texture[];
  meditate: Texture[];
}

export interface VillageAssetPack {
  tileGrass: Texture;
  tileCobble: Texture;
  tileDirt: Texture;
  tileWater: Texture;
  tileCliff: Texture;
  waterDisp: Texture;
  seedPot: Texture;
  npcDuocSu: Texture;
  npcTraChu: Texture;
  npcChuSap: Texture;
  npcGrandElder: Texture;
  npcAlchemyMaster: Texture;
  npcSeniorBrother: Texture;
  craneFrames: Texture[];
  props: Record<string, Texture>;
  enemies: Record<EnemyVisualKind, Texture>;
  companions: Record<CompanionId, Texture>;
}

export interface MinimapEnemyDot {
  x: number;
  y: number;
  isBoss: boolean;
  hostile: boolean;
}

export interface ActiveBossHud {
  id: string;
  name: string;
  title: string;
  hp: number;
  maxHp: number;
}

export interface ActiveTowerHud {
  floor: number;
  name: string;
  remaining: number;
  total: number;
  timeLeftSec: number;
}

export interface VillageHudState {
  regionId: RegionId;
  x: number;
  y: number;
  worldW: number;
  worldH: number;
  zone: ZoneDef;
  nearby: InteractableDef | null;
  nearbyCooldownSec: number;
  meditating: boolean;
  dashCooldownRatio: number;
  interactables: InteractableDef[];
  gatherReadyMap: Record<string, boolean>;
  hp: number;
  maxHp: number;
  attackCdRatio: number;
  artCdRatio: number;
  artCdSec: number;
  buffActive: boolean;
  dodgeCounterActive: boolean;
  ultCdRatio: number;
  ultCdSec: number;
  enemies: MinimapEnemyDot[];
  activeBoss: ActiveBossHud | null;
  activeTower: ActiveTowerHud | null;
}

export interface CombatCallbacks {
  onEnemyDefeat?: (def: EnemySpawnDef) => void;
  onCombatHit?: (isCrit: boolean) => void;
  onPlayerHit?: (dmg: number, retreated: boolean) => void;
  onPerfectDodge?: () => void;
  onTowerClear?: (floor: TowerFloorDef) => void;
  onTowerFail?: (floor: TowerFloorDef, reason: 'hp' | 'timeout') => void;
}

interface QiOrb {
  gfx: Graphics;
  x: number;
  y: number;
  baseY: number;
  phase: number;
  value: number;
}

interface FloatingWord {
  txt: Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface Particle {
  gfx: Graphics;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface KoiFish {
  gfx: Graphics;
  progress: number;
  speed: number;
  lateral: number;
  phase: number;
}

interface WaterShimmer {
  gfx: Graphics;
  progress: number;
  speed: number;
  lateral: number;
  phase: number;
}

interface WaterRing {
  gfx: Graphics;
  x: number;
  y: number;
  phase: number;
  speed: number;
}

interface WaterfallStreak {
  gfx: Graphics;
  originX: number;
  originY: number;
  fallH: number;
  progress: number;
  speed: number;
}

interface WaterfallSpray {
  gfx: Graphics;
  baseX: number;
  baseY: number;
  phase: number;
  drift: number;
}

interface MistCloud {
  gfx: Graphics;
  baseX: number;
  baseY: number;
  ampX: number;
  speed: number;
  phase: number;
}

interface SmokePuff {
  gfx: Graphics;
  originX: number;
  originY: number;
  age: number;
  maxAge: number;
  driftX: number;
}

interface SkyCrane {
  sp: Sprite;
  shadow: Graphics;
  x: number;
  y: number;
  vx: number;
  vy: number;
  animPhase: number;
  scale: number;
}

interface Butterfly {
  wrap: Container;
  wingL: Graphics;
  wingR: Graphics;
  anchorX: number;
  anchorY: number;
  radX: number;
  radY: number;
  speed: number;
  phase: number;
}

interface Firefly {
  gfx: Graphics;
  baseX: number;
  baseY: number;
  phase: number;
  speed: number;
}

interface Petal {
  gfx: Graphics;
  vx: number;
  vy: number;
  phase: number;
  rotSpeed: number;
}

interface ParallaxPetal {
  gfx: Graphics;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  phase: number;
  rotSpeed: number;
  depth: number;
}

interface CloudShadow {
  gfx: Graphics;
  vx: number;
  baseY: number;
  phase: number;
}

interface LanternGlow {
  gfx: Graphics;
  phase: number;
}

interface GatherNodeVisual {
  def: InteractableDef;
  node: Container;
  orb: Graphics;
  ring: Graphics;
  label: Text;
  cooldown: number;
}

interface LandmarkMarker {
  def: InteractableDef;
  ring: Graphics;
  pill: Container;
  labelTxt: Text;
}

interface CombatEnemy {
  def: EnemySpawnDef;
  wrap: Container;
  aura: Graphics;
  body: Sprite;
  baseScale: number;
  facing: number;
  floatHeight: number;
  telegraph: Graphics;
  hpBg: Graphics;
  hpFill: Graphics;
  nameTxt: Text;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  respawnTimer: number;
  hitFlash: number;
  wobble: number;
  outOfCombatTimer: number;
  windupTimer: number;
  attackCd: number;
  attackCount: number;
  isHeavyStrike: boolean;
  heavyX: number;
  heavyY: number;
  noRespawn?: boolean;
  patrolAngle: number;
  patrolTimer: number;
  phase: number;
}

interface CombatProjectile {
  gfx: Graphics;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  dmg: number;
  color: number;
  accent: number;
  radius: number;
  hitIds: Set<string>;
  trailAccum?: number;
}

interface UltimateEffect {
  kind: UltimateVfxKind | 'bagua_seal';
  gfx: Graphics;
  x: number;
  y: number;
  radius: number;
  color: number;
  accent: number;
  age: number;
  duration: number;
  swords?: Array<{ ox: number; oy: number; delay: number; rot: number }>;
}

function pointInPoly(px: number, py: number, pts: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export class VillageWorld {
  readonly root = new Container();
  private worldLayer = new Container();
  private bgLayer = new Container();
  private waterFxLayer = new Container();
  private groundFxLayer = new Container();
  private ySortLayer = new Container();
  private fxLayer = new Container();
  private ambientLayer = new Container();
  private fgParallaxLayer = new Container();

  private assets: VillageAssetPack;
  private regionCfg: RegionWorldConfig = REGION_WORLDS.thanh_khe_thon;
  private blueprint: ModularRegionBlueprint = MODULAR_BLUEPRINTS.thanh_khe_thon;

  // Player state (24-frame directional + interact + meditate atlas)
  private heroAnim: HeroAnim24;
  private heroId: HeroId = 'diep_van_sinh';
  private playerWrap = new Container();
  private playerShadow = new Graphics();
  private playerSprite: Sprite;
  private playerNameBg = new Graphics();
  private playerNameTxt: Text;
  private playerTitleTxt: Text;
  private playerAura = new Graphics();
  private heroBaseScale = 1;
  private playerX = 480;
  private playerY = 505;
  private inputX = 0;
  private inputY = 0;
  private keys = new Set<string>();
  private dir: 'down' | 'up' | 'side' = 'down';
  private facing = 1;
  private animClock = 0;
  private actionTimer = 0;
  private actionDuration = 0.68;
  private footDustTimer = 0;
  private meditating = false;
  private speedMult = 1.0;

  // Real-Time 2.5D Xianxia Combat State (4 Hero Kits, 2nd Active Skill, Spirit Beasts & Bosses!)
  private heroHp = 120;
  private heroMaxHp = 120;
  private heroAtk = 24;
  private cdMult = 1.0;
  private attackCooldown = 0;
  private artCooldown = 0;
  private ultCooldown = 0;
  private heroBuffTimer = 0;
  private heroBuffAura = new Graphics();
  private heroInvulnTimer = 0;
  private heroHitFlash = 0;
  private heroOutOfCombat = 0;
  private shakeTimer = 0;
  private shakeAmp = 0;
  private enemies: CombatEnemy[] = [];
  private projectiles: CombatProjectile[] = [];
  private ultEffects: UltimateEffect[] = [];
  private combatCbs: CombatCallbacks = {};

  // Spirit Companion 2.5D AI (Hand-painted Studio Ghibli Sprite: Tiểu Hạc Tiên · Bạch Linh Hồ · Bích Mộc Tiểu Tinh)
  private companionId: CompanionId = 'tieu_hac_tien';
  private companionLevel = 1;
  private companionHealPerSec = 0;
  private companionWrap = new Container();
  private companionShadow = new Graphics();
  private companionAura = new Graphics();
  private companionSprite: Sprite;
  private compBaseScale = 1;
  private compFacing = 1;
  private compX = 435;
  private compY = 485;
  private compAtkCd = 1.2;

  // Heavenly Tribulation Lightning VFX (Đột Phá Độ Kiếp!)
  private tribTimer = 0;
  private readonly tribDuration = 1.85;
  private tribGfx: Graphics | null = null;

  // Dash (Khinh Công) + Afterimage Ghosts
  private dashTimer = 0;
  private dashCooldown = 0;
  private readonly dashDuration = 0.24;
  private readonly dashMaxCd = 2.4;
  private dashDirX = 1;
  private dashDirY = 0;
  private dashGhostTimer = 0;
  private dashGhosts: Array<{ sp: Sprite; life: number; maxLife: number }> = [];

  // Cinematic 3-Phase Ancient Teleportation Light-Pillar VFX (Phàm Nhân Tu Tiên style!)
  private tpSeqTimer = 0;
  private readonly tpSeqDuration = 1.55;
  private tpSeqSwitched = false;
  private tpSeqMidCb: (() => void) | null = null;
  private tpSeqDoneCb: (() => void) | null = null;
  private tpSeqFlashCb: ((alpha: number, phase: 'charge' | 'peak' | 'arrive') => void) | null = null;
  private tpBeamGfx: Graphics | null = null;
  private tpRuneGfx: Graphics | null = null;

  // Camera
  private camX = 480;
  private camY = 505;

  // Modular 2.5D live water shader, wind-swaying foliage & bobbing lotus
  private waterBaseTile: TilingSprite | null = null;
  private waterCausticTile: TilingSprite | null = null;
  private waterDispSprite: Sprite | null = null;
  private swayingProps: Array<{ sp: Sprite; amp: number; speed: number; phase: number }> = [];
  private lotusSprites: Array<{ sp: Sprite; baseY: number; phase: number }> = [];

  // World living elements
  private teleportArrayNode: Container | null = null;
  private teleportOuterRing: Graphics | null = null;
  private teleportInnerRing: Graphics | null = null;
  private spiritArrays: Array<{ wrap: Container; outer: Graphics; inner: Graphics; phase: number }> = [];
  private seedAura: Graphics | null = null;
  private sunbeamLayer: Graphics | null = null;
  private cloudShadows: CloudShadow[] = [];
  private landmarkMarkers: LandmarkMarker[] = [];
  private gatherNodes: GatherNodeVisual[] = [];
  private npcs: Array<{ sp: Sprite; baseScale: number; phase: number }> = [];
  private lanterns: LanternGlow[] = [];
  private koiList: KoiFish[] = [];
  private waterShimmers: WaterShimmer[] = [];
  private waterRings: WaterRing[] = [];
  private waterfallStreaks: WaterfallStreak[] = [];
  private waterfallSprays: WaterfallSpray[] = [];
  private mistClouds: MistCloud[] = [];
  private smokePuffs: SmokePuff[] = [];
  private skyCranes: SkyCrane[] = [];
  private butterflies: Butterfly[] = [];
  private fireflies: Firefly[] = [];
  private qiOrbs: QiOrb[] = [];
  private petals: Petal[] = [];
  private fgPetals: ParallaxPetal[] = [];
  private particles: Particle[] = [];
  private floats: FloatingWord[] = [];
  private guideArrowGfx = new Graphics();
  private questGuideSpec: QuestGuideSpec | null = null;
  private manualGuideTarget: { x: number; y: number; color: number; timer: number } | null = null;
  private guidePulseTimer = 0;
  private dodgeCounterTimer = 0;
  private towerFloor: TowerFloorDef | null = null;
  private towerTimeLeft = 0;
  private towerReturnState: { regionId: PlayableRegionId; x: number; y: number } | null = null;
  private towerTotalEnemies = 0;

  private elapsed = 0;
  private meditateTick = 0;
  private hudTick = 0;
  private onHud?: (state: VillageHudState) => void;
  private onQiPickup?: (amount: number) => void;

  constructor(defaultHeroAnim: HeroAnim24, assets: VillageAssetPack) {
    this.assets = assets;
    this.heroAnim = defaultHeroAnim;
    this.root.visible = false;
    this.root.addChild(this.worldLayer, this.fgParallaxLayer);
    this.worldLayer.addChild(
      this.bgLayer,
      this.waterFxLayer,
      this.groundFxLayer,
      this.ySortLayer,
      this.fxLayer,
      this.ambientLayer
    );

    // Build player container
    this.playerShadow.ellipse(0, 2, 24, 9).fill({ color: 0x26180a, alpha: 0.36 });
    this.playerWrap.addChild(this.playerShadow);

    this.playerAura.visible = false;
    this.playerWrap.addChild(this.playerAura);

    this.heroBuffAura.visible = false;
    this.playerWrap.addChild(this.heroBuffAura);

    this.guideArrowGfx.visible = false;
    this.playerWrap.addChild(this.guideArrowGfx);

    const initTex = defaultHeroAnim.walkDown[0];
    this.playerSprite = new Sprite(initTex);
    this.playerSprite.anchor.set(0.5, 0.94);
    this.applyHeroScale(initTex);
    this.playerWrap.addChild(this.playerSprite);

    this.playerNameTxt = new Text({
      text: 'Diệp Vân Sinh',
      style: new TextStyle({
        fontFamily: '"Nunito", -apple-system, sans-serif',
        fontSize: 13,
        fontWeight: '800',
        fill: 0xfdebb8,
      }),
    });
    this.playerNameTxt.anchor.set(0.5);
    this.playerNameBg.y = -120;
    this.playerNameTxt.y = -120;

    this.playerTitleTxt = new Text({
      text: '« Thanh Khê Tân Tu »',
      style: new TextStyle({
        fontFamily: '"Nunito", -apple-system, sans-serif',
        fontSize: 11.5,
        fontWeight: '900',
        fill: 0x8ef5c8,
        stroke: { color: 0x261004, width: 3.4 },
      }),
    });
    this.playerTitleTxt.anchor.set(0.5);
    this.playerTitleTxt.y = -139;

    this.playerWrap.addChild(this.playerNameBg, this.playerNameTxt, this.playerTitleTxt);
    this.redrawNameplate();

    // Build Hand-Painted Spirit Companion container (follows hero gracefully in 2.5D!)
    this.companionShadow.ellipse(0, 2, 16, 6).fill({ color: 0x1e1308, alpha: 0.28 });
    this.companionSprite = new Sprite(this.assets.companions.tieu_hac_tien);
    this.companionSprite.anchor.set(0.5, 0.88);
    this.applyCompanionScale(this.assets.companions.tieu_hac_tien);
    this.companionWrap.addChild(this.companionShadow, this.companionAura, this.companionSprite);

    this.buildRegion('thanh_khe_thon');
    this.bindKeyboard();
  }

  private applyCompanionScale(tex: Texture): void {
    const targetH = this.companionId === 'bach_linh_ho' ? 66 : 70;
    this.compBaseScale = targetH / Math.max(1, tex.height);
    this.companionSprite.scale.set(this.compBaseScale);
  }

  private applyHeroScale(tex: Texture): void {
    const targetH = 114;
    this.heroBaseScale = targetH / Math.max(1, tex.height);
    this.playerSprite.scale.set(this.heroBaseScale);
  }

  private redrawNameplate(): void {
    const w = Math.max(82, this.playerNameTxt.width + 20);
    this.playerNameBg.clear();
    this.playerNameBg
      .roundRect(-w / 2, -11, w, 22, 11)
      .fill({ color: 0x3b1d0b, alpha: 0.88 })
      .stroke({ color: 0xd8a649, width: 1.6 });
  }

  /** Set glowing Cultivation Title displayed directly above the hero's nameplate in 2.5D. */
  setHeroTitle(label: string | null, colorHex = 0xffe484): void {
    if (!label) {
      this.playerTitleTxt.visible = false;
      return;
    }
    this.playerTitleTxt.visible = true;
    this.playerTitleTxt.text = `« ${label} »`;
    this.playerTitleTxt.style.fill = colorHex;
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        this.keys.add(k);
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
    });
    window.addEventListener('blur', () => this.keys.clear());
  }

  setCallbacks(onHud: (state: VillageHudState) => void, onQiPickup: (amount: number) => void): void {
    this.onHud = onHud;
    this.onQiPickup = onQiPickup;
  }

  setCombatCallbacks(cbs: CombatCallbacks): void {
    this.combatCbs = cbs;
  }

  setCombatStats(maxHp: number, atk: number, cdReductionPct = 0, companionHealPerSec = 0): void {
    const safeMax = Math.max(80, Math.round(maxHp));
    const ratio = this.heroMaxHp > 0 ? this.heroHp / this.heroMaxHp : 1;
    this.heroMaxHp = safeMax;
    this.heroHp = Math.min(safeMax, Math.max(1, Math.round(ratio * safeMax)));
    this.heroAtk = Math.max(12, Math.round(atk));
    this.cdMult = Math.max(0.55, 1 - Math.max(0, Math.min(45, cdReductionPct)) / 100);
    this.companionHealPerSec = Math.max(0, companionHealPerSec);
  }

  setCompanion(id: CompanionId, level = 1): void {
    this.companionId = id;
    this.companionLevel = Math.max(1, level);
    const tex = this.assets.companions[id] || this.assets.companions.tieu_hac_tien;
    this.companionSprite.texture = tex;
    this.applyCompanionScale(tex);
  }

  /** Plays a dramatic Heavenly Tribulation Lightning & Ascension VFX on Realm Breakthrough! */
  playTribulationSequence(bannerText?: string): void {
    this.tribTimer = this.tribDuration;
    this.shakeTimer = 0.55;
    this.shakeAmp = 7.5;
    if (!this.tribGfx || this.tribGfx.destroyed) {
      this.tribGfx = new Graphics();
      this.fxLayer.addChild(this.tribGfx);
    }
    this.heroHp = this.heroMaxHp;
    if (bannerText) {
      this.spawnWorldFloat(bannerText, 0xffe884, -152);
    }
    // Ascending golden-azure heavenly ascension sparks
    for (let i = 0; i < 28; i++) {
      const p = new Graphics();
      p.circle(0, 0, 3 + Math.random() * 3.5).fill({ color: i % 2 === 0 ? 0xffe484 : 0x7ef7ff, alpha: 0.96 });
      const a = (Math.PI * 2 * i) / 28;
      const rad = 18 + Math.random() * 68;
      p.position.set(this.playerX + Math.cos(a) * rad, this.playerY + Math.sin(a) * rad * 0.52 - 10);
      this.fxLayer.addChild(p);
      this.particles.push({
        gfx: p,
        vx: Math.cos(a) * (30 + Math.random() * 55),
        vy: -120 - Math.random() * 140,
        life: 0.95 + Math.random() * 0.35,
        maxLife: 1.25,
      });
    }
  }

  healHero(amount: number): void {
    if (amount <= 0) return;
    const prev = this.heroHp;
    this.heroHp = Math.min(this.heroMaxHp, Math.round(this.heroHp + amount));
    const gained = this.heroHp - prev;
    if (gained > 0) {
      this.spawnWorldFloat(`+${gained} HP`, 0x7ef5ba, -124);
    }
  }

  getActiveSkillKit(): HeroSkillKit {
    return getHeroSkillKit(this.heroId);
  }

  setSpeedMultiplier(mult: number): void {
    this.speedMult = Math.max(1.0, mult);
  }

  getRegionId(): RegionId {
    return this.regionCfg.id;
  }

  getRegionConfig(): RegionWorldConfig {
    return this.regionCfg;
  }

  playHeroAction(duration = 0.68, targetX?: number): void {
    this.meditating = false;
    this.actionDuration = duration;
    this.actionTimer = duration;
    if (typeof targetX === 'number' && Math.abs(targetX - this.playerX) > 4) {
      this.facing = targetX >= this.playerX ? 1 : -1;
    } else {
      const near = this.getNearbyInteractable();
      if (near && Math.abs(near.x - this.playerX) > 4) {
        this.facing = near.x >= this.playerX ? 1 : -1;
      }
    }
  }

  /**
   * Plays a 3-phase cinematic Xianxia Ancient Teleportation Array sequence:
   * 1) Sacred rune spin + spiral Qi ascent + rising Jade-Gold Light Pillar (0..0.72s)
   * 2) Sky-piercing radiance peak + seamless realm swap (0.72s)
   * 3) Descending beam + arrival shockwave & petals on destination array (0.72..1.55s)
   */
  playTeleportSequence(
    onMidpointSwitch: () => void,
    onFlash?: (alpha: number, phase: 'charge' | 'peak' | 'arrive') => void,
    onComplete?: () => void
  ): boolean {
    if (this.tpSeqTimer > 0) return false;
    this.meditating = false;
    this.actionTimer = 0;
    this.dashTimer = 0;
    this.tpSeqTimer = this.tpSeqDuration;
    this.tpSeqSwitched = false;
    this.tpSeqMidCb = onMidpointSwitch;
    this.tpSeqFlashCb = onFlash ?? null;
    this.tpSeqDoneCb = onComplete ?? null;
    this.ensureTeleportBeamNodes();
    this.spawnTeleportBurst(this.playerX, this.playerY, 0x6ef7c8, 18);
    return true;
  }

  isTeleporting(): boolean {
    return this.tpSeqTimer > 0;
  }

  private ensureTeleportBeamNodes(): void {
    if (!this.tpRuneGfx || this.tpRuneGfx.destroyed) {
      this.tpRuneGfx = new Graphics();
      this.groundFxLayer.addChild(this.tpRuneGfx);
    }
    if (!this.tpBeamGfx || this.tpBeamGfx.destroyed) {
      this.tpBeamGfx = new Graphics();
      this.fxLayer.addChild(this.tpBeamGfx);
    }
  }

  private spawnTeleportBurst(cx: number, cy: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const g = new Graphics();
      g.circle(0, 0, 2.5 + Math.random() * 3.5).fill({ color: i % 2 === 0 ? color : 0xffe896, alpha: 0.95 });
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.25;
      const rad = 18 + Math.random() * 44;
      g.position.set(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.52 - 6);
      this.fxLayer.addChild(g);
      this.particles.push({
        gfx: g,
        vx: Math.cos(ang) * (22 + Math.random() * 45),
        vy: -95 - Math.random() * 140,
        life: 0.72 + Math.random() * 0.3,
        maxLife: 0.95,
      });
    }
  }

  private renderTeleportBeam(px: number, py: number, p: number, phase: 'charge' | 'arrive'): void {
    const rune = this.tpRuneGfx;
    const beam = this.tpBeamGfx;
    if (!rune || !beam) return;
    rune.clear();
    beam.clear();

    const intensity = phase === 'charge' ? Math.sin(p * Math.PI * 0.5) : Math.max(0, 1 - p);
    const beamW = phase === 'charge' ? 28 + intensity * 68 : 94 * (1 - p * 0.78);
    const beamH = 680;

    // 1. Expanding Sacred Ancient Rune Circle & Arrival Shockwave on Ground
    const baseR = phase === 'charge' ? 58 + p * 54 : 84 + p * 75;
    rune
      .ellipse(px, py, baseR, baseR * 0.54)
      .fill({ color: 0x52f2c0, alpha: 0.16 * intensity })
      .stroke({ color: 0xffe594, width: 3.2, alpha: 0.9 * intensity });
    rune
      .ellipse(px, py, baseR * 0.74, baseR * 0.4)
      .stroke({ color: 0x7ef7ce, width: 2.2, alpha: 0.85 * intensity });

    // Rotating 8-point sacred runes around hero
    const rot = this.elapsed * (phase === 'charge' ? 5.5 : 3.2);
    for (let i = 0; i < 8; i++) {
      const a = rot + (Math.PI * 2 * i) / 8;
      const rx = px + Math.cos(a) * baseR * 0.88;
      const ry = py + Math.sin(a) * baseR * 0.88 * 0.54;
      rune.circle(rx, ry, 4.2).fill({ color: i % 2 === 0 ? 0xfff3ba : 0x7ef7ce, alpha: 0.92 * intensity });
    }

    // 2. Sky-Piercing Layered Jade-Gold Light Pillar (Phàm Nhân Tu Tiên style!)
    if (intensity > 0.04) {
      // Soft wide emerald-jade spiritual halo
      beam
        .rect(px - beamW * 1.15, py - beamH, beamW * 2.3, beamH + 12)
        .fill({ color: 0x3ef0b8, alpha: 0.22 * intensity });
      // Mid warm golden-jade column
      beam
        .rect(px - beamW * 0.68, py - beamH, beamW * 1.36, beamH + 8)
        .fill({ color: 0xffe48f, alpha: 0.34 * intensity });
      // Brilliant luminous core
      beam
        .rect(px - beamW * 0.3, py - beamH, beamW * 0.6, beamH + 4)
        .fill({ color: 0xfffdf0, alpha: 0.68 * intensity });

      // 4 Rising Luminous Qi Rings spiraling up the light column!
      for (let r = 0; r < 4; r++) {
        const ringProg = (p * 2.2 + r * 0.25) % 1;
        const ry = py - ringProg * 360;
        const rr = beamW * (0.72 + Math.sin(ringProg * Math.PI) * 0.35);
        beam
          .ellipse(px, ry, rr, rr * 0.34)
          .stroke({ color: r % 2 === 0 ? 0xffe896 : 0x8efae0, width: 2.6, alpha: (1 - ringProg) * 0.9 * intensity });
      }
    }
  }

  setPlayer(
    anim: HeroAnim24,
    daoHieu: string,
    regionId: RegionId = 'thanh_khe_thon',
    startX?: number,
    startY?: number,
    characterId = 'diep_van_sinh'
  ): void {
    const validRegion: PlayableRegionId =
      regionId === 'linh_tieu_tien_son'
        ? 'linh_tieu_tien_son'
        : regionId === 'huyen_ngoc_thuy_cac'
          ? 'huyen_ngoc_thuy_cac'
          : regionId === 'van_moc_son_coc'
            ? 'van_moc_son_coc'
            : 'thanh_khe_thon';
    if (this.regionCfg.id !== validRegion) {
      this.buildRegion(validRegion);
    }

    this.heroAnim = anim;
    this.heroId = getHeroSkillKit(characterId).heroId;
    this.dir = 'down';
    this.facing = 1;
    this.animClock = 0;
    this.actionTimer = 0;
    this.attackCooldown = 0;
    this.artCooldown = 0;
    this.ultCooldown = 0;
    this.heroBuffTimer = 0;
    this.heroHp = this.heroMaxHp;
    this.playerSprite.texture = anim.walkDown[0];
    this.applyHeroScale(anim.walkDown[0]);
    this.playerNameTxt.text = daoHieu;
    this.redrawNameplate();

    this.playerX = startX ?? this.regionCfg.playerStart.x;
    this.playerY = startY ?? this.regionCfg.playerStart.y;
    // Safety clamp if loaded from an older save outside the new pixel-exact walkable polygons
    if (!this.isWalkable(this.playerX, this.playerY)) {
      this.playerX = this.regionCfg.playerStart.x;
      this.playerY = this.regionCfg.playerStart.y;
    }
    this.compX = this.playerX - 46;
    this.compY = this.playerY - 18;
    this.camX = this.playerX;
    this.camY = this.playerY;
    this.meditating = false;
    this.updatePlayerVisual();
  }

  switchRegion(regionId: PlayableRegionId, screenW: number, screenH: number): void {
    this.buildRegion(regionId);
    this.playerX = this.regionCfg.playerStart.x;
    this.playerY = this.regionCfg.playerStart.y;
    this.compX = this.playerX - 46;
    this.compY = this.playerY - 18;
    this.camX = this.playerX;
    this.camY = this.playerY;
    this.dir = 'down';
    this.actionTimer = 0;
    this.meditating = false;
    this.heroHp = this.heroMaxHp;
    this.updatePlayerVisual();
    this.snapCamera(screenW, screenH);
    this.triggerInteractEffect(0x52e5b2);
  }

  private clearRegionLayers(): void {
    this.bgLayer.removeChildren();
    this.waterFxLayer.removeChildren();
    this.groundFxLayer.removeChildren();
    // Detach player & companion before clearing ySortLayer so we keep them intact
    if (this.playerWrap.parent === this.ySortLayer) {
      this.ySortLayer.removeChild(this.playerWrap);
    }
    if (this.companionWrap.parent === this.ySortLayer) {
      this.ySortLayer.removeChild(this.companionWrap);
    }
    this.ySortLayer.removeChildren();
    this.fxLayer.removeChildren();
    this.ambientLayer.removeChildren();
    this.fgParallaxLayer.removeChildren();
    this.dashGhosts = [];
    this.enemies = [];
    this.projectiles = [];
    this.ultEffects = [];
    this.tpBeamGfx = null;
    this.tpRuneGfx = null;
    this.tribGfx = null;

    this.waterBaseTile = null;
    this.waterCausticTile = null;
    this.waterDispSprite = null;
    this.swayingProps = [];
    this.lotusSprites = [];
    this.teleportArrayNode = null;
    this.teleportOuterRing = null;
    this.teleportInnerRing = null;
    this.spiritArrays = [];
    this.manualGuideTarget = null;
    this.seedAura = null;
    this.sunbeamLayer = null;
    this.cloudShadows = [];
    this.landmarkMarkers = [];
    this.gatherNodes = [];
    this.npcs = [];
    this.lanterns = [];
    this.koiList = [];
    this.waterShimmers = [];
    this.waterRings = [];
    this.waterfallStreaks = [];
    this.waterfallSprays = [];
    this.mistClouds = [];
    this.smokePuffs = [];
    this.skyCranes = [];
    this.butterflies = [];
    this.fireflies = [];
    this.qiOrbs = [];
    this.petals = [];
    this.fgPetals = [];
    this.particles = [];
    this.floats = [];
  }

  private buildRegion(regionId: PlayableRegionId): void {
    this.clearRegionLayers();
    this.regionCfg = REGION_WORLDS[regionId];
    const bp = MODULAR_BLUEPRINTS[regionId];
    this.blueprint = bp;
    const W = this.regionCfg.worldW;
    const H = this.regionCfg.worldH;

    // 1A. Seamless Studio Ghibli High-Res Base Terrain (2.6x-3.1x supersampled on Retina 3x!)
    const baseTex = bp.baseTile === 'cliff' ? this.assets.tileCliff : this.assets.tileGrass;
    const baseTile = new TilingSprite({ texture: baseTex, width: W, height: H });
    baseTile.tileScale.set(bp.baseTile === 'cliff' ? 0.25 : 0.36);
    baseTile.tint = bp.baseTint;
    this.bgLayer.addChild(baseTile);

    // Helper: smooth Chaikin corner-cutting subdivision turning angular polygons into natural organic Ghibli curves!
    const smoothPoly = (pts: Array<[number, number]>, iters = 3): number[] => {
      let cur = pts;
      for (let it = 0; it < iters; it++) {
        const next: Array<[number, number]> = [];
        for (let i = 0; i < cur.length; i++) {
          const [x0, y0] = cur[i];
          const [x1, y1] = cur[(i + 1) % cur.length];
          next.push([x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25]);
          next.push([x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75]);
        }
        cur = next;
      }
      return cur.flat();
    };

    // 1B. Organic Curved Dirt Trails (2-pass seamless junctions!) & Crisp Fine-Grained Cobblestone / Slate Plazas
    const dirtPatches = bp.groundPatches.filter((p) => p.kind === 'dirt');
    const stonePatches = bp.groundPatches.filter((p) => p.kind !== 'dirt');

    // Pass 1: Soft earthy borders for ALL dirt trails first so crossroads & T-junctions merge seamlessly!
    const smoothedDirt = dirtPatches.map((patch) => ({ patch, smoothFlat: smoothPoly(patch.pts, 3) }));
    for (const { patch, smoothFlat } of smoothedDirt) {
      const border = new Graphics();
      border.poly(smoothFlat).stroke({ color: 0x869e5c, width: 28, alpha: 0.26 });
      border.poly(smoothFlat).stroke({ color: patch.borderColor ?? 0xa59262, width: 14, alpha: 0.42 });
      this.bgLayer.addChild(border);
    }
    // Pass 2: Seamless dirt texture fill on top of all dirt borders
    for (const { smoothFlat } of smoothedDirt) {
      const patchTile = new TilingSprite({ texture: this.assets.tileDirt, width: W, height: H });
      patchTile.tileScale.set(0.48);
      patchTile.tint = 0xe8d9b8;
      const maskGfx = new Graphics().poly(smoothFlat).fill(0xffffff);
      patchTile.mask = maskGfx;
      this.bgLayer.addChild(patchTile, maskGfx);
    }

    // Pass 3: Crisp fine-grained Cobblestone & Slate Plazas on top of trails with delicate mossy curbs
    for (const patch of stonePatches) {
      const smoothFlat = smoothPoly(patch.pts, 3);
      const border = new Graphics();
      border.poly(smoothFlat).stroke({ color: 0x4b5e3c, width: 18, alpha: 0.30 });
      border.poly(smoothFlat).stroke({ color: patch.borderColor ?? 0x8a826a, width: 9, alpha: 0.62 });
      border.poly(smoothFlat).stroke({ color: 0x3b2a19, width: 1.8, alpha: 0.38 });
      this.bgLayer.addChild(border);

      const tex = patch.kind === 'cobble' ? this.assets.tileCobble : this.assets.tileCliff;
      // Finer tileScale for razor-sharp flagstones on Retina (eliminates giant blurry blocks!)
      const tScale = patch.kind === 'cobble' ? 0.21 : 0.24;
      const patchTile = new TilingSprite({ texture: tex, width: W, height: H });
      patchTile.tileScale.set(tScale);
      patchTile.tint = patch.kind === 'cobble' ? 0xf2e9d5 : 0xe5efe8;
      const maskGfx = new Graphics().poly(smoothFlat).fill(0xffffff);
      patchTile.mask = maskGfx;
      this.bgLayer.addChild(patchTile, maskGfx);

      // Scatter delicate organic moss & edge stones along cobblestone/slate curbs so edges feel hand-laid!
      const edgeDeco = new Graphics();
      for (let i = 0; i < smoothFlat.length; i += 8) {
        const ex = smoothFlat[i];
        const ey = smoothFlat[i + 1];
        const r = 4.2 + ((i * 5) % 4);
        edgeDeco
          .ellipse(ex, ey, r * 1.15, r * 0.68)
          .fill({ color: i % 16 === 0 ? 0x6f9e52 : 0xc8bfa4, alpha: 0.52 })
          .stroke({ color: 0x45321e, width: 0.85, alpha: 0.32 });
      }
      this.bgLayer.addChild(edgeDeco);
    }

    // 1C. LIVE ANIMATED FLOWING TURQUOISE STREAM WITH PIXIJS 8 DISPLACEMENT SHADER!
    const smoothRiver = smoothPoly(bp.riverPoly, 3);
    // Layered mossy earthen riverbank + sunlit foam shoreline rim
    const bankGfx = new Graphics();
    bankGfx.poly(smoothRiver).stroke({ color: 0x446b4c, width: 42, alpha: 0.36 });
    bankGfx.poly(smoothRiver).stroke({ color: 0x355e50, width: 24, alpha: 0.68 });
    bankGfx.poly(smoothRiver).stroke({ color: 0x64997a, width: 12, alpha: 0.62 });
    bankGfx.poly(smoothRiver).stroke({ color: bp.riverFoamColor, width: 4.5, alpha: 0.65 });
    this.bgLayer.addChild(bankGfx);

    // Painterly mossy grass tufts & soft sunlit shoreline pebbles blended gently along both curved riverbanks
    const bankStones = new Graphics();
    for (let i = 0; i < smoothRiver.length; i += 6) {
      const rx = smoothRiver[i];
      const ry = smoothRiver[i + 1];
      if (ry < 18 || ry > H - 18) continue;
      const sz = 6 + ((i * 7) % 6);
      // Soft mossy bank tuft
      bankStones
        .ellipse(rx, ry, sz * 1.35, sz * 0.65)
        .fill({ color: i % 12 === 0 ? 0x6ea458 : 0x568b54, alpha: 0.48 });
      // Occasional tiny warm watercolor pebble nestled inside the moss
      if (i % 18 === 0) {
        bankStones
          .ellipse(rx + 2, ry + 1, sz * 0.65, sz * 0.42)
          .fill({ color: 0xb5b39c, alpha: 0.55 })
          .stroke({ color: 0x455842, width: 0.9, alpha: 0.35 });
      }
    }

    // Compute tight horizontal river bounds so DisplacementFilter only shades water pixels (33x faster GPU!)
    const riverXs = bp.riverPoly.map((p) => p[0]);
    const rMinX = Math.max(0, Math.min(...riverXs) - 24);
    const rMaxX = Math.min(W, Math.max(...riverXs) + 24);
    const rW = Math.max(200, rMaxX - rMinX);

    const riverWrap = new Container();
    const riverMask = new Graphics().poly(smoothRiver).fill(0xffffff);
    riverWrap.mask = riverMask;

    const wBase = new TilingSprite({ texture: this.assets.tileWater, width: rW, height: H });
    wBase.position.set(rMinX, 0);
    wBase.tileScale.set(0.62);
    // Rich Miyazaki jade-turquoise water tone (luminous depth without washed-out white!)
    wBase.tint = regionId === 'van_moc_son_coc' ? 0x7ed8dc : 0x7ad6d0;
    const wCaustic = new TilingSprite({ texture: this.assets.tileWater, width: rW, height: H });
    wCaustic.position.set(rMinX, 0);
    wCaustic.tileScale.set(0.92);
    wCaustic.alpha = 0.24;
    wCaustic.tint = 0xe4ffff;
    riverWrap.addChild(wBase, wCaustic);

    // Attach real-time scrolling DisplacementFilter at resolution 1 (silky 60fps on iPhone!)
    this.assets.waterDisp.source.style.addressMode = 'repeat';
    const dispSp = new Sprite(this.assets.waterDisp);
    dispSp.position.set(rMinX, 0);
    dispSp.width = 512;
    dispSp.height = 512;
    dispSp.renderable = false;
    riverWrap.addChild(dispSp);
    const waterFilter = new DisplacementFilter({ sprite: dispSp, scale: { x: 14, y: 10 }, resolution: 1 });
    riverWrap.filters = [waterFilter];

    this.bgLayer.addChild(riverWrap, riverMask, bankStones);
    this.waterBaseTile = wBase;
    this.waterCausticTile = wCaustic;
    this.waterDispSprite = dispSp;

    // 1D. Bobbing Hand-Painted Full-Bloom Floating Lotus Pads + Gentle Water Ripples on Stream
    const lotusTex = this.assets.props.lotus_pad;
    if (lotusTex) {
      const lotusNorm = 142 / Math.max(1, lotusTex.width);
      bp.lotusSpots.forEach((ls, idx) => {
        // Subtle water contact shadow & shimmering ripple ring under every floating lotus cluster
        const lSh = new Graphics();
        lSh.ellipse(ls.x, ls.y + 10, 48 * ls.scale, 18 * ls.scale).fill({ color: 0x16525a, alpha: 0.22 });
        this.waterFxLayer.addChild(lSh);

        const lRing = new Graphics();
        lRing.ellipse(0, 0, 56 * ls.scale, 23 * ls.scale).stroke({ color: 0xf0fffc, width: 1.4, alpha: 0.52 });
        lRing.position.set(ls.x, ls.y + 8);
        this.waterFxLayer.addChild(lRing);
        this.waterRings.push({ gfx: lRing, x: ls.x, y: ls.y + 8, phase: idx * 0.72, speed: 0.34 });

        const sp = new Sprite(lotusTex);
        sp.anchor.set(0.5);
        const sc = lotusNorm * ls.scale;
        sp.scale.set((ls.flipX ? -1 : 1) * sc, sc);
        sp.position.set(ls.x, ls.y);
        this.waterFxLayer.addChild(sp);
        this.lotusSprites.push({ sp, baseY: ls.y, phase: idx * 1.35 });
      });
    }

    // 1E. Split-Handrail Level Horizontal Arched Bridges (Deck below player + Front Curved Handrail Y-sorted ABOVE player!)
    for (const br of bp.bridges) {
      const deckTex = br.kind === 'stone' ? this.assets.props.bridge_stone : this.assets.props.bridge_wood;
      const railTex = br.kind === 'stone' ? this.assets.props.bridge_stone_rail : this.assets.props.bridge_wood_rail;
      if (deckTex) {
        const sc = br.width / Math.max(1, deckTex.width);
        const sh = new Graphics();
        sh.ellipse(br.x, br.y + 38, br.width * 0.40, 24).fill({ color: 0x162b26, alpha: 0.28 });
        this.groundFxLayer.addChild(sh);

        const deckSp = new Sprite(deckTex);
        deckSp.anchor.set(0.5, 0.56);
        deckSp.position.set(br.x, br.y);
        deckSp.scale.set((br.flipX ? -1 : 1) * sc, sc);
        this.groundFxLayer.addChild(deckSp);

        if (railTex) {
          const railSp = new Sprite(railTex);
          railSp.anchor.set(0.5, 0.56);
          railSp.position.set(br.x, br.y);
          railSp.scale.set((br.flipX ? -1 : 1) * sc, sc);
          railSp.zIndex = br.railBaseY;
          this.ySortLayer.addChild(railSp);
        }
      }
    }

    // 2. Swimming Orange Koi Fish along Thanh Khê stream
    if (this.regionCfg.koiPath && this.regionCfg.koiPath.length >= 2) {
      for (let i = 0; i < 6; i++) {
        const g = new Graphics();
        g.ellipse(0, 0, 9.5, 4.2).fill({ color: i % 2 === 0 ? 0xf27d3c : 0xffa64d, alpha: 0.88 });
        g.poly([-8, 0, -14, -4, -14, 4]).fill({ color: 0xffd2a6, alpha: 0.78 });
        g.circle(4, 0, 2.1).fill({ color: 0xfff8e6, alpha: 0.85 });
        this.waterFxLayer.addChild(g);
        this.koiList.push({
          gfx: g,
          progress: i / 6,
          speed: 0.022 + (i % 3) * 0.006,
          lateral: (i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 8),
          phase: i * 1.4,
        });
      }
    }

    // 3. Glowing Secret Ancient Teleportation Array (Cổ Truyền Tống Trận — Phàm Nhân Tu Tiên style!)
    const tp = this.regionCfg.teleportPos;
    const tpNode = new Container();
    tpNode.position.set(tp.x, tp.y);

    const tpBase = new Graphics();
    tpBase.ellipse(0, 0, 92, 50).fill({ color: 0x3ef2be, alpha: 0.14 });
    tpBase.ellipse(0, 0, 74, 40).fill({ color: 0x1b332c, alpha: 0.42 });
    tpBase.ellipse(0, 0, 70, 38).stroke({ color: 0x56e8b8, width: 2.6, alpha: 0.84 });
    tpBase.ellipse(0, 0, 60, 32).stroke({ color: 0xf7d881, width: 1.6, alpha: 0.72 });
    tpNode.addChild(tpBase);

    const outer = new Graphics();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      outer.circle(Math.cos(a) * 58, Math.sin(a) * 58, 3.8).fill({ color: 0x9effdc, alpha: 0.94 });
      outer.circle(Math.cos(a) * 58, Math.sin(a) * 58, 6.8).stroke({ color: 0xf7d881, width: 1.15, alpha: 0.65 });
    }
    outer.circle(0, 0, 58).stroke({ color: 0xf7d881, width: 2.2, alpha: 0.86 });
    outer.circle(0, 0, 45).stroke({ color: 0x67f2c2, width: 1.4, alpha: 0.72 });
    outer.scale.set(1, 0.54);
    tpNode.addChild(outer);

    const inner = new Graphics();
    inner.poly([0, -37, 32, 18.5, -32, 18.5]).stroke({ color: 0x67f2c2, width: 2.0, alpha: 0.88 });
    inner.poly([0, 37, 32, -18.5, -32, -18.5]).stroke({ color: 0xf6d47e, width: 1.9, alpha: 0.86 });
    inner.circle(0, 0, 17).fill({ color: 0xa8ffe0, alpha: 0.38 });
    inner.circle(0, 0, 17).stroke({ color: 0xffe89e, width: 1.5, alpha: 0.8 });
    inner.scale.set(1, 0.54);
    tpNode.addChild(inner);

    this.groundFxLayer.addChild(tpNode);
    this.teleportArrayNode = tpNode;
    this.teleportOuterRing = outer;
    this.teleportInnerRing = inner;

    // 3B. Luminous Rotating Tụ Linh Trận Cổ (Ancient Spirit-Gathering Formation beneath Meditation Arrays!)
    const spiritArraySpecs: Array<{ x: number; y: number; color: number; accent: number; radius: number; pillars?: Array<[number, number]> }> = [];
    if (regionId === 'van_moc_son_coc') {
      spiritArraySpecs.push({
        x: 855,
        y: 1045,
        color: 0x58f2bc,
        accent: 0xffe484,
        radius: 132,
        pillars: [
          [705, 965],
          [1005, 965],
          [715, 1152],
          [998, 1154],
        ],
      });
    } else if (regionId === 'huyen_ngoc_thuy_cac') {
      spiritArraySpecs.push({
        x: 760,
        y: 1050,
        color: 0x68f5d6,
        accent: 0xffd6e8,
        radius: 112,
        pillars: [
          [615, 965],
          [915, 965],
        ],
      });
    } else if (regionId === 'linh_tieu_tien_son') {
      spiritArraySpecs.push({
        x: 765,
        y: 1055,
        color: 0xffe482,
        accent: 0x7ef7ff,
        radius: 116,
        pillars: [
          [615, 965],
          [920, 965],
        ],
      });
    }
    spiritArraySpecs.forEach((sa, idx) => {
      const wrap = new Container();
      wrap.position.set(sa.x, sa.y);

      const base = new Graphics();
      // Soft glowing spirit pool & inscribed ancient jade-gold ground rings
      base.ellipse(0, 0, sa.radius * 1.06, sa.radius * 0.62).fill({ color: sa.color, alpha: 0.11 });
      base.ellipse(0, 0, sa.radius * 0.88, sa.radius * 0.51).stroke({ color: sa.color, width: 2.2, alpha: 0.68 });
      base.ellipse(0, 0, sa.radius * 0.72, sa.radius * 0.42).stroke({ color: sa.accent, width: 1.5, alpha: 0.62 });
      // Luminous Qi ley lines linking the surrounding Sword-Steles directly into the center of the Spirit Array!
      if (sa.pillars) {
        for (const [px, py] of sa.pillars) {
          const lx = px - sa.x;
          const ly = py - sa.y;
          base.moveTo(lx, ly).lineTo(0, 0).stroke({ color: sa.color, width: 5.5, alpha: 0.18 });
          base.moveTo(lx, ly).lineTo(0, 0).stroke({ color: sa.accent, width: 1.6, alpha: 0.58 });
          base.ellipse(lx, ly, 24, 12).stroke({ color: sa.color, width: 1.6, alpha: 0.55 });
        }
      }
      wrap.addChild(base);

      const saOuter = new Graphics();
      const rOut = sa.radius * 0.8;
      saOuter.circle(0, 0, rOut).stroke({ color: sa.accent, width: 1.8, alpha: 0.75 });
      for (let k = 0; k < 8; k++) {
        const a = (Math.PI * 2 * k) / 8;
        const rx = Math.cos(a) * rOut;
        const ry = Math.sin(a) * rOut;
        saOuter.circle(rx, ry, 4.2).fill({ color: k % 2 === 0 ? sa.color : sa.accent, alpha: 0.88 });
        // Delicate Bagua trigram dashes along rim
        const a2 = a + Math.PI / 8;
        saOuter
          .moveTo(Math.cos(a2 - 0.12) * (rOut - 10), Math.sin(a2 - 0.12) * (rOut - 10))
          .lineTo(Math.cos(a2 + 0.12) * (rOut - 10), Math.sin(a2 + 0.12) * (rOut - 10))
          .stroke({ color: sa.color, width: 2.0, alpha: 0.65 });
      }
      saOuter.scale.set(1, 0.58);
      wrap.addChild(saOuter);

      const saInner = new Graphics();
      const rIn = sa.radius * 0.54;
      saInner.poly([0, -rIn, rIn * 0.866, rIn * 0.5, -rIn * 0.866, rIn * 0.5]).stroke({ color: sa.color, width: 1.8, alpha: 0.72 });
      saInner.poly([0, rIn, rIn * 0.866, -rIn * 0.5, -rIn * 0.866, -rIn * 0.5]).stroke({ color: sa.accent, width: 1.7, alpha: 0.72 });
      saInner.scale.set(1, 0.58);
      wrap.addChild(saInner);

      this.groundFxLayer.addChild(wrap);
      this.spiritArrays.push({ wrap, outer: saOuter, inner: saInner, phase: idx * 1.4 });
    });

    // 4. Mysterious Seed Clay Pot in Thanh Khê Home Courtyard
    if (this.regionCfg.seedPotPos) {
      const sp = this.regionCfg.seedPotPos;
      const aura = new Graphics();
      aura.ellipse(0, 0, 38, 20).fill({ color: 0x7effa8, alpha: 0.28 });
      aura.ellipse(0, -16, 26, 26).fill({ color: 0xc2ffbe, alpha: 0.2 });
      aura.position.set(sp.x, sp.y);
      this.groundFxLayer.addChild(aura);
      this.seedAura = aura;

      const potWrap = new Container();
      potWrap.position.set(sp.x, sp.y);
      potWrap.zIndex = sp.y;
      const potSh = new Graphics();
      potSh.ellipse(0, 2, 22, 8).fill({ color: 0x2a1a0c, alpha: 0.32 });
      const potSp = new Sprite(this.assets.seedPot);
      potSp.anchor.set(0.5, 0.9);
      const s = 54 / Math.max(1, potSp.texture.height);
      potSp.scale.set(s);
      potWrap.addChild(potSh, potSp);
      this.ySortLayer.addChild(potWrap);
    }

    // 5. Landmarks, NPCs & Respawning Gatherable Nodes
    const npcTexMap: Record<string, Texture> = {
      './art/npc_duoc_su.png': this.assets.npcDuocSu,
      './art/npc_tra_chu.png': this.assets.npcTraChu,
      './art/npc_chu_sap.png': this.assets.npcChuSap,
      npcDuocSu: this.assets.npcDuocSu,
      npcTraChu: this.assets.npcTraChu,
      npcChuSap: this.assets.npcChuSap,
      npcGrandElder: this.assets.npcGrandElder,
      npcAlchemyMaster: this.assets.npcAlchemyMaster,
      npcSeniorBrother: this.assets.npcSeniorBrother,
    };

    for (const item of this.regionCfg.interactables) {
      if (item.kind === 'gather') {
        const gNode = new Container();
        gNode.position.set(item.x, item.y);
        gNode.zIndex = item.y;

        const ring = new Graphics();
        ring.ellipse(0, 2, 26, 13).fill({ color: item.nodeColor ?? 0x66e8a8, alpha: 0.22 })
          .stroke({ color: 0xf7e19c, width: 1.5, alpha: 0.72 });

        const orb = new Graphics();
        orb.circle(0, -12, 9).fill({ color: item.nodeColor ?? 0x66e8a8, alpha: 0.92 })
          .stroke({ color: 0xfff7d6, width: 1.8 });
        orb.circle(-2.5, -14.5, 3).fill({ color: 0xffffff, alpha: 0.85 });

        const label = new Text({
          text: bi(item.name),
          style: new TextStyle({
            fontFamily: '"Nunito", -apple-system, sans-serif',
            fontSize: 11,
            fontWeight: '800',
            fill: 0xfff6d4,
            stroke: { color: 0x2c1507, width: 3 },
          }),
        });
        label.anchor.set(0.5);
        label.y = -32;

        gNode.addChild(ring, orb, label);
        this.ySortLayer.addChild(gNode);
        this.gatherNodes.push({ def: item, node: gNode, orb, ring, label, cooldown: 0 });
      } else {
        // Optional hand-painted NPC sprite at landmark
        if (item.npcSprite && npcTexMap[item.npcSprite]) {
          const npcWrap = new Container();
          npcWrap.position.set(item.x, item.y - 6);
          npcWrap.zIndex = item.y - 6;
          const sh = new Graphics();
          sh.ellipse(0, 2, 24, 8.5).fill({ color: 0x26170a, alpha: 0.34 });
          const sp = new Sprite(npcTexMap[item.npcSprite]);
          sp.anchor.set(0.5, 0.92);
          const isSectNpc = item.npcSprite === 'npcGrandElder' || item.npcSprite === 'npcAlchemyMaster' || item.npcSprite === 'npcSeniorBrother';
          const targetNpcH = isSectNpc ? 108 : 92;
          const bs = targetNpcH / Math.max(1, sp.texture.height);
          sp.scale.set(bs);
          npcWrap.addChild(sh, sp);
          this.ySortLayer.addChild(npcWrap);
          this.npcs.push({ sp, baseScale: bs, phase: Math.random() * Math.PI * 2 });
        }

        // Subtle glowing interaction ring + carved wood floating label
        const ring = new Graphics();
        const ringCol = item.kind === 'teleport' ? 0x55e6b5 : 0xf5cc6a;
        ring.ellipse(0, 0, 34, 17).stroke({ color: ringCol, width: 1.8, alpha: 0.55 });
        ring.position.set(item.x, item.y + 4);
        this.groundFxLayer.addChild(ring);

        const pill = new Container();
        const lbl = new Text({
          text: bi(item.name),
          style: new TextStyle({
            fontFamily: '"Nunito", -apple-system, sans-serif',
            fontSize: 11.5,
            fontWeight: '800',
            fill: 0xfde8b2,
          }),
        });
        lbl.anchor.set(0.5);
        const pw = Math.max(84, lbl.width + 18);
        const pbg = new Graphics();
        pbg.roundRect(-pw / 2, -10, pw, 20, 10)
          .fill({ color: item.kind === 'teleport' ? 0x164a3a : 0x42210d, alpha: 0.86 })
          .stroke({ color: 0xd9a648, width: 1.4 });
        pill.addChild(pbg, lbl);
        const pillOffsetY = item.kind === 'teleport' ? 44 : item.npcSprite ? -96 : -44;
        pill.position.set(item.x, item.y + pillOffsetY);
        this.fxLayer.addChild(pill);
        this.landmarkMarkers.push({ def: item, ring, pill, labelTxt: lbl });
      }
    }

    // 6. Isolated Hand-Painted Studio Ghibli Modular 2.5D Props (Buildings, Stalls, Swaying Trees, Bamboo, Lanterns, Crystals!)
    bp.props.forEach((prop, idx) => {
      const tex = this.assets.props[prop.sprite];
      if (!tex) return;

      // Grounded soft ambient-occlusion contact shadow beneath every building, tree, stall & lantern
      if (prop.shadowRx && prop.shadowRy) {
        const sh = new Graphics();
        sh.ellipse(prop.x, prop.y + 4, prop.shadowRx, prop.shadowRy).fill({ color: 0x1b2b1e, alpha: 0.28 });
        this.groundFxLayer.addChild(sh);
      }

      const sc = prop.width / Math.max(1, tex.width);
      const sp = new Sprite(tex);
      sp.anchor.set(0.5, 0.94);
      sp.position.set(prop.x, prop.y);
      sp.scale.set((prop.flipX ? -1 : 1) * sc, sc);
      sp.zIndex = prop.flatOnGround ? 1 : prop.y;

      if (prop.flatOnGround) {
        this.groundFxLayer.addChild(sp);
      } else {
        this.ySortLayer.addChild(sp);
      }

      // Register trees & bamboo for silky 60fps individual wind sway around their grounded roots!
      if (prop.sway && prop.sway > 0) {
        this.swayingProps.push({
          sp,
          amp: prop.sway,
          speed: prop.swaySpeed ?? 1.4,
          phase: idx * 0.95,
        });
      }

      // Optional warm flickering lantern / glowing crystal aura
      if (prop.glowColor && prop.glowRadius) {
        const g = new Graphics();
        g.circle(0, 0, prop.glowRadius).fill({ color: prop.glowColor, alpha: 0.16 });
        g.circle(0, 0, prop.glowRadius * 0.46).fill({ color: 0xfff5d6, alpha: 0.24 });
        g.position.set(prop.x, prop.y + (prop.glowOffsetY ?? -64));
        this.ambientLayer.addChild(g);
        this.lanterns.push({ gfx: g, phase: idx * 1.15 });
      }
    });

    // 7. Animated Shimmering Water Ripples & Concentric Pond Rings
    if (this.regionCfg.waterShimmerPath && this.regionCfg.waterShimmerPath.length >= 2) {
      for (let i = 0; i < 24; i++) {
        const g = new Graphics();
        const rw = 16 + (i % 4) * 7;
        g.moveTo(-rw / 2, 0)
          .quadraticCurveTo(0, -3.2, rw / 2, 0)
          .stroke({ color: 0xeafffb, width: 2.1, alpha: 0.62 });
        this.waterFxLayer.addChild(g);
        this.waterShimmers.push({
          gfx: g,
          progress: i / 24,
          speed: 0.036 + (i % 4) * 0.008,
          lateral: ((i % 5) - 2) * 0.22,
          phase: i * 0.9,
        });
      }
      // Expanding subtle pond rings around stream pools & lotus pads
      for (let i = 0; i < 6; i++) {
        const seg = this.regionCfg.waterShimmerPath[Math.min(this.regionCfg.waterShimmerPath.length - 1, 1 + (i % 3))];
        const rx = seg.x + ((i % 2 === 0 ? -1 : 1) * seg.w * 0.24);
        const ry = seg.y + ((i % 3) - 1) * 38;
        const rg = new Graphics();
        rg.ellipse(0, 0, 22, 11).stroke({ color: 0xf0fffc, width: 1.5, alpha: 0.55 });
        rg.position.set(rx, ry);
        this.waterFxLayer.addChild(rg);
        this.waterRings.push({ gfx: rg, x: rx, y: ry, phase: i * 1.15, speed: 0.42 + (i % 3) * 0.09 });
      }
    }

    // 8. Animated Cascading Waterfalls + Billowing Mist Spray (Vân Mộc Sơn Cốc!)
    if (this.regionCfg.waterfalls) {
      for (const wf of this.regionCfg.waterfalls) {
        for (let i = 0; i < 12; i++) {
          const g = new Graphics();
          const sw = 3.5 + (i % 3) * 2.2;
          const sh = 24 + (i % 4) * 14;
          g.roundRect(-sw / 2, 0, sw, sh, sw / 2).fill({ color: i % 2 === 0 ? 0xf2ffff : 0xcbf7ff, alpha: 0.58 });
          const ox = wf.x + (Math.random() - 0.5) * wf.w * 0.82;
          this.waterFxLayer.addChild(g);
          this.waterfallStreaks.push({
            gfx: g,
            originX: ox,
            originY: wf.y,
            fallH: wf.h,
            progress: i / 12,
            speed: 0.95 + (i % 4) * 0.22,
          });
        }
        // Boiling white foam spray clouds at waterfall base
        for (let j = 0; j < 5; j++) {
          const sp = new Graphics();
          sp.ellipse(0, 0, 24 + j * 5, 11 + j * 2).fill({ color: 0xf5ffff, alpha: 0.34 });
          const bx = wf.x + (j - 2) * (wf.w * 0.22);
          const by = wf.y + wf.h;
          sp.position.set(bx, by);
          this.waterFxLayer.addChild(sp);
          this.waterfallSprays.push({ gfx: sp, baseX: bx, baseY: by, phase: j * 1.3, drift: 8 + j * 3 });
        }
      }
    }

    // 9. Warm flickering golden lantern halos
    for (let i = 0; i < this.regionCfg.lanterns.length; i++) {
      const l = this.regionCfg.lanterns[i];
      const g = new Graphics();
      g.circle(0, 0, l.r).fill({ color: 0xffd26a, alpha: 0.16 });
      g.circle(0, 0, l.r * 0.45).fill({ color: 0xffeba0, alpha: 0.26 });
      g.position.set(l.x, l.y);
      this.ambientLayer.addChild(g);
      this.lanterns.push({ gfx: g, phase: i * 1.1 });
    }

    // 10. Drifting Valley Mist Ribbons (Aerial Perspective Depth!)
    if (this.regionCfg.mistZones) {
      for (let i = 0; i < this.regionCfg.mistZones.length; i++) {
        const mz = this.regionCfg.mistZones[i];
        const mg = new Graphics();
        mg.ellipse(0, 0, mz.rx, mz.ry).fill({ color: 0xf7fbf2, alpha: 0.14 });
        mg.ellipse(mz.rx * 0.35, -mz.ry * 0.18, mz.rx * 0.65, mz.ry * 0.72).fill({ color: 0xffffff, alpha: 0.11 });
        mg.position.set(mz.x, mz.y);
        this.ambientLayer.addChild(mg);
        this.mistClouds.push({
          gfx: mg,
          baseX: mz.x,
          baseY: mz.y,
          ampX: 48 + (i % 3) * 26,
          speed: 0.18 + (i % 3) * 0.06,
          phase: i * 1.7,
        });
      }
    }

    // 11. Rising Hearth Chimney / Bronze Cauldron Incense Smoke Wisps
    if (this.regionCfg.chimneys) {
      for (const ch of this.regionCfg.chimneys) {
        for (let i = 0; i < 6; i++) {
          const sg = new Graphics();
          sg.circle(0, 0, 11).fill({ color: 0xf7f1e3, alpha: 0.36 });
          sg.circle(6, -4, 8).fill({ color: 0xffffff, alpha: 0.24 });
          this.ambientLayer.addChild(sg);
          this.smokePuffs.push({
            gfx: sg,
            originX: ch.x,
            originY: ch.y,
            age: (i / 6) * 4.5,
            maxAge: 4.5,
            driftX: 28 + (i % 3) * 8,
          });
        }
      }
    }

    // 12. Soft drifting cloud shadows & volumetric golden morning sunbeams (2.5D atmosphere)
    for (let i = 0; i < 3; i++) {
      const cg = new Graphics();
      cg.ellipse(0, 0, 260 + i * 70, 95 + i * 24).fill({ color: 0x1b2b22, alpha: 0.055 });
      cg.ellipse(120, 24, 175, 68).fill({ color: 0x1b2b22, alpha: 0.04 });
      const cy = 280 + i * 360;
      cg.position.set(i * 850, cy);
      this.groundFxLayer.addChild(cg);
      this.cloudShadows.push({ gfx: cg, vx: 14 + i * 4.5, baseY: cy, phase: i * 2.1 });
    }

    const beams = new Graphics();
    const beamColor = regionId === 'van_moc_son_coc' ? 0xd8fff0 : 0xffe8a8;
    const beamSpecs = [
      { x: 420, w: 170, alpha: 0.07 },
      { x: 1020, w: 220, alpha: 0.08 },
      { x: 1620, w: 190, alpha: 0.07 },
      { x: 2140, w: 180, alpha: 0.06 },
    ];
    for (const b of beamSpecs) {
      beams
        .poly([b.x, 0, b.x + b.w, 0, b.x + b.w - 420, this.regionCfg.worldH, b.x - 420, this.regionCfg.worldH])
        .fill({ color: beamColor, alpha: b.alpha });
    }
    this.ambientLayer.addChild(beams);
    this.sunbeamLayer = beams;

    // 13. Live Hand-Painted 6-Frame Flying White Cranes WITH Ground Shadows (Instant 2.5D Altitude!)
    if (this.assets.craneFrames.length > 0) {
      const craneConfigs = [
        { x: 320, y: 240, vx: 68, vy: -14, scale: 0.42, phase: 0 },
        { x: 1420, y: 520, vx: 56, vy: -11, scale: 0.36, phase: 2.7 },
      ];
      for (const cc of craneConfigs) {
        const sh = new Graphics();
        sh.ellipse(0, 0, 28, 10).fill({ color: 0x1a2820, alpha: 0.22 });
        this.groundFxLayer.addChild(sh);
        const sp = new Sprite(this.assets.craneFrames[0]);
        sp.anchor.set(0.5);
        sp.scale.set(cc.scale);
        this.ambientLayer.addChild(sp);
        this.skyCranes.push({
          sp,
          shadow: sh,
          x: cc.x,
          y: cc.y,
          vx: cc.vx,
          vy: cc.vy,
          animPhase: cc.phase,
          scale: cc.scale,
        });
      }
    }

    // 14. Fluttering Delicate 4-Wing Meadow Butterflies (strictly over land meadows, never hovering over rivers!)
    const bColors = [0xffdf78, 0xffb3c8, 0xfff3b8, 0xffd088];
    for (let i = 0; i < 6; i++) {
      const col = bColors[i % bColors.length];
      const wrap = new Container();
      const body = new Graphics();
      body.ellipse(0, 0, 1.1, 4.2).fill({ color: 0x4b2f16, alpha: 0.92 });
      const wingL = new Graphics();
      wingL
        .ellipse(-4.6, -2.2, 4.6, 3.0)
        .fill({ color: col, alpha: 0.88 })
        .stroke({ color: 0x6b4423, width: 0.65, alpha: 0.72 })
        .ellipse(-3.4, 2.0, 3.1, 2.2)
        .fill({ color: 0xfff5d6, alpha: 0.82 })
        .stroke({ color: 0x6b4423, width: 0.55, alpha: 0.62 });
      const wingR = new Graphics();
      wingR
        .ellipse(4.6, -2.2, 4.6, 3.0)
        .fill({ color: col, alpha: 0.88 })
        .stroke({ color: 0x6b4423, width: 0.65, alpha: 0.72 })
        .ellipse(3.4, 2.0, 3.1, 2.2)
        .fill({ color: 0xfff5d6, alpha: 0.82 })
        .stroke({ color: 0x6b4423, width: 0.55, alpha: 0.62 });
      wrap.addChild(wingL, wingR, body);
      // Place 3 on west meadow (x: 320..880) and 3 on east meadow (x: 1620..2120) — well clear of the central river!
      const isEast = i >= 3;
      const ax = isEast ? 1660 + (i - 3) * 210 : 340 + i * 240;
      const ay = 360 + (i % 2) * 460 + (i % 3) * 75;
      wrap.position.set(ax, ay);
      this.fxLayer.addChild(wrap);
      this.butterflies.push({
        wrap,
        wingL,
        wingR,
        anchorX: ax,
        anchorY: ay,
        radX: 38 + (i % 3) * 18,
        radY: 24 + (i % 2) * 14,
        speed: 0.85 + (i % 4) * 0.2,
        phase: i * 1.4,
      });
    }

    for (let i = 0; i < 16; i++) {
      const fg = new Graphics();
      const col = i % 2 === 0 ? 0xffe98a : 0x7ef5c6;
      fg.circle(0, 0, 7.5).fill({ color: col, alpha: 0.22 });
      fg.circle(0, 0, 2.6).fill({ color: 0xfffce0, alpha: 0.95 });
      const fx = 220 + Math.random() * (this.regionCfg.worldW - 440);
      const fy = 320 + Math.random() * (this.regionCfg.worldH - 420);
      fg.position.set(fx, fy);
      this.ambientLayer.addChild(fg);
      this.fireflies.push({
        gfx: fg,
        baseX: fx,
        baseY: fy,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 0.8,
      });
    }

    // 15. Collectible floating Spirit Qi Orbs (guaranteed strictly on walkable paths!)
    for (let i = 0; i < 12; i++) {
      const pt = this.randomWalkablePoint();
      const g = new Graphics();
      g.circle(0, 0, 9.5).fill({ color: 0x7df5bc, alpha: 0.25 });
      g.circle(0, 0, 5.2).fill({ color: 0xfef4c2, alpha: 0.92 }).stroke({ color: 0x52c794, width: 1.2 });
      g.position.set(pt.x, pt.y);
      this.fxLayer.addChild(g);
      this.qiOrbs.push({
        gfx: g,
        x: pt.x,
        y: pt.y,
        baseY: pt.y,
        phase: Math.random() * Math.PI * 2,
        value:
          regionId === 'linh_tieu_tien_son'
            ? 8
            : regionId === 'huyen_ngoc_thuy_cac'
              ? 6
              : regionId === 'van_moc_son_coc'
                ? 4
                : 2,
      });
    }

    // 16. Mid-plane drifting peach petals / bamboo leaves
    for (let i = 0; i < 26; i++) {
      const g = new Graphics();
      g.ellipse(0, 0, 5.5, 2.5).fill({ color: this.regionCfg.petalsColor, alpha: 0.8 });
      g.position.set(Math.random() * this.regionCfg.worldW, Math.random() * this.regionCfg.worldH);
      this.ambientLayer.addChild(g);
      this.petals.push({
        gfx: g,
        vx: 16 + Math.random() * 14,
        vy: 10 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 2.5,
      });
    }

    // 17. Multi-Plane Foreground Parallax (closer drifting petals & golden sunlit pollen at 1.20x–1.34x camera speed!)
    for (let i = 0; i < 20; i++) {
      const g = new Graphics();
      if (i % 3 === 0) {
        // Soft foreground sunlit pollen mote
        const r = 3.5 + (i % 3) * 1.6;
        g.circle(0, 0, r * 2.2).fill({ color: 0xfff0b5, alpha: 0.16 });
        g.circle(0, 0, r).fill({ color: 0xfff8d6, alpha: 0.52 });
      } else {
        const sz = 8.5 + (i % 4) * 2.6;
        g.ellipse(0, 0, sz, sz * 0.46).fill({ color: this.regionCfg.petalsColor, alpha: 0.58 });
      }
      this.fgParallaxLayer.addChild(g);
      this.fgPetals.push({
        gfx: g,
        baseX: Math.random() * 1600,
        baseY: Math.random() * 900,
        vx: 24 + Math.random() * 20,
        vy: 12 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 3.1,
        depth: 1.20 + (i % 4) * 0.045,
      });
    }

    // 18. Spawn Hand-Painted Studio Ghibli Spirit Beasts, Martial Dummy & Bosses for active region!
    this.buildEnemiesForRegion(regionId);

    // Re-attach player & Spirit Companion into y-sorted layer
    this.ySortLayer.sortableChildren = true;
    this.ySortLayer.addChild(this.playerWrap, this.companionWrap);
  }

  private getEnemyTargetHeight(visual: EnemyVisualKind): number {
    switch (visual) {
      case 'treant_boss':
        return 172;
      case 'water_dragon_boss':
        return 176;
      case 'sword_sovereign_boss':
        return 166;
      case 'crane_sentinel':
        return 126;
      case 'jade_golem':
        return 112;
      case 'thunder_spirit':
        return 108;
      case 'water_serpent':
        return 104;
      case 'jade_tortoise':
        return 94;
      case 'dummy':
        return 106;
      case 'leaf_spirit':
      default:
        return 90;
    }
  }

  private getEnemyBarY(visual: EnemyVisualKind, isBoss: boolean): number {
    if (isBoss) return -180;
    if (visual === 'crane_sentinel') return -134;
    if (visual === 'jade_golem' || visual === 'thunder_spirit') return -120;
    if (visual === 'dummy' || visual === 'water_serpent') return -114;
    return -102;
  }

  private buildEnemiesForRegion(regionId: PlayableRegionId): void {
    const spawns = ENEMY_SPAWNS.filter((s) => s.regionId === regionId);
    for (const def of spawns) {
      this.spawnSingleEnemy(def, false);
    }
  }

  private clearActiveEnemies(): void {
    for (const e of this.enemies) {
      e.wrap.destroy({ children: true });
      e.telegraph.destroy();
    }
    this.enemies = [];
    for (const pr of this.projectiles) {
      pr.gfx.destroy();
    }
    this.projectiles = [];
  }

  private spawnSingleEnemy(def: EnemySpawnDef, noRespawn: boolean): void {
    const wrap = new Container();
    wrap.position.set(def.x, def.y);
    wrap.zIndex = def.y;

    const telegraph = new Graphics();
    telegraph.visible = false;
    this.groundFxLayer.addChild(telegraph);

    const shadow = new Graphics();
    const srx = def.isBoss ? 54 : def.visual === 'jade_golem' || def.visual === 'crane_sentinel' ? 34 : 26;
    shadow.ellipse(0, 3, srx, srx * 0.34).fill({ color: 0x221408, alpha: 0.36 });
    wrap.addChild(shadow);

    // Subtle sacred glowing Boss Seal Ring under Bosses (pure VFX, never obscures hand-painted art!)
    const aura = new Graphics();
    if (def.isBoss) {
      const ringCol =
        def.visual === 'water_dragon_boss'
          ? 0x5be8ff
          : def.visual === 'sword_sovereign_boss'
            ? 0xffe478
            : 0x56f2bc;
      aura
        .ellipse(0, 2, 62, 26)
        .fill({ color: ringCol, alpha: 0.13 })
        .stroke({ color: 0xffe284, width: 2.2, alpha: 0.8 });
      aura.ellipse(0, 2, 46, 19).stroke({ color: ringCol, width: 1.5, alpha: 0.72 });
    }
    wrap.addChild(aura);

    const tex = this.assets.enemies[def.visual] || this.assets.enemies.leaf_spirit;
    const targetH = this.getEnemyTargetHeight(def.visual);
    const baseScale = targetH / Math.max(1, tex.height);
    const body = new Sprite(tex);
    body.anchor.set(0.5, 0.94);
    body.scale.set(baseScale);
    wrap.addChild(body);

    const floatHeight =
      def.visual === 'leaf_spirit' || def.visual === 'thunder_spirit' || def.visual === 'sword_sovereign_boss'
        ? 9
        : def.visual === 'water_dragon_boss'
          ? 5
          : 0;

    const barW = def.isBoss ? 92 : 58;
    const barY = this.getEnemyBarY(def.visual, def.isBoss);

    const hpBg = new Graphics();
    hpBg
      .roundRect(-barW / 2 - 1.5, barY - 1.5, barW + 3, 9, 4.5)
      .fill({ color: 0x2a1206, alpha: 0.9 })
      .stroke({ color: def.isBoss ? 0xf6cf68 : 0xc79540, width: 1.4 });
    const hpFill = new Graphics();

    const nameTxt = new Text({
      text: bi(def.name),
      style: new TextStyle({
        fontFamily: '"Nunito", -apple-system, sans-serif',
        fontSize: def.isBoss ? 13 : 11.5,
        fontWeight: '900',
        fill: def.isBoss ? 0xffe488 : def.hostile ? 0xffd7c8 : 0xf4efc6,
        stroke: { color: 0x2d1206, width: 3.4 },
      }),
    });
    nameTxt.anchor.set(0.5);
    nameTxt.y = barY - 11;

    wrap.addChild(hpBg, hpFill, nameTxt);
    this.ySortLayer.addChild(wrap);

    const enemy: CombatEnemy = {
      def,
      wrap,
      aura,
      body,
      baseScale,
      facing: 1,
      floatHeight,
      telegraph,
      hpBg,
      hpFill,
      nameTxt,
      x: def.x,
      y: def.y,
      vx: 0,
      vy: 0,
      hp: def.maxHp,
      maxHp: def.maxHp,
      alive: true,
      respawnTimer: 0,
      hitFlash: 0,
      wobble: 0,
      outOfCombatTimer: 0,
      windupTimer: 0,
      attackCd: 0.55,
      attackCount: 0,
      isHeavyStrike: false,
      heavyX: def.x,
      heavyY: def.y,
      noRespawn,
      patrolAngle: Math.random() * Math.PI * 2,
      patrolTimer: 1.5 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
    };
    this.redrawEnemyHpBar(enemy);
    this.enemies.push(enemy);
  }

  /** Launch a real-time 2.5D Cửu Trọng Thí Luyện Tháp trial wave! */
  startTowerFloor(floor: TowerFloorDef): void {
    if (!this.towerReturnState) {
      this.towerReturnState = {
        regionId: this.regionCfg.id as PlayableRegionId,
        x: this.playerX,
        y: this.playerY,
      };
    }
    this.towerFloor = floor;
    this.towerTimeLeft = floor.timeLimitSec;
    this.towerTotalEnemies = floor.enemies.length;

    // Load the scenic biome plaza for this tier of floors
    this.buildRegion(floor.arenaRegion);
    this.clearActiveEnemies();

    // Place hero cleanly on the west side of the spacious Boss Sanctuary plaza
    const heroX = 1710;
    const heroY = 1025;
    this.playerX = heroX;
    this.playerY = heroY;
    this.camX = heroX;
    this.camY = heroY;
    this.facing = 1;
    this.dir = 'side';
    this.meditating = false;
    this.heroHp = this.heroMaxHp;
    this.heroInvulnTimer = 0.8;
    this.dodgeCounterTimer = 0;

    floor.enemies.forEach((sp, idx) => {
      const def: EnemySpawnDef = {
        id: `tower_f${floor.floor}_e${idx}`,
        regionId: floor.arenaRegion,
        visual: sp.visual,
        name: sp.name,
        title: sp.title,
        x: heroX + sp.ox,
        y: heroY + sp.oy,
        maxHp: sp.maxHp,
        atk: sp.atk,
        moveSpeed: sp.isBoss ? 72 : 84,
        aggroRadius: 720,
        leashRadius: 680,
        attackRange: sp.isBoss ? 124 : 76,
        attackWindup: sp.isBoss ? 0.86 : 0.72,
        attackCooldown: sp.isBoss ? 1.85 : 1.7,
        hostile: true,
        isBoss: sp.isBoss,
        bodyRadius: sp.isBoss ? 44 : 28,
        respawnSec: 9999,
        rewardQi: 0,
        rewardStones: 0,
        drops: [],
      };
      this.spawnSingleEnemy(def, true);
    });

    this.triggerInteractEffect(0xffe484);
    this.spawnWorldFloat(bi(floor.name), 0xffe88c, -142);
    this.updatePlayerVisual();
  }

  /** Exit Cửu Trọng Thí Luyện Tháp back to the hero's previous world region & coordinates. */
  exitTowerMode(): void {
    const ret = this.towerReturnState;
    this.towerFloor = null;
    this.towerTimeLeft = 0;
    this.towerTotalEnemies = 0;
    this.towerReturnState = null;
    this.dodgeCounterTimer = 0;
    if (ret) {
      this.buildRegion(ret.regionId);
      this.playerX = ret.x;
      this.playerY = ret.y;
      this.camX = ret.x;
      this.camY = ret.y;
    } else {
      this.buildRegion(this.regionCfg.id as PlayableRegionId);
    }
    this.heroHp = Math.max(Math.round(this.heroMaxHp * 0.6), this.heroHp);
    this.updatePlayerVisual();
  }

  isInTowerMode(): boolean {
    return this.towerFloor !== null;
  }

  private redrawEnemyHpBar(e: CombatEnemy): void {
    const barW = e.def.isBoss ? 92 : 58;
    const barY = this.getEnemyBarY(e.def.visual, e.def.isBoss);
    const pct = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
    e.hpFill.clear();
    if (pct > 0) {
      const col = e.def.isBoss ? 0xf59e38 : e.def.hostile ? 0xe85a4a : 0x56d99a;
      e.hpFill.roundRect(-barW / 2, barY, barW * pct, 6, 3).fill(col);
    }
  }

  private findNearestEnemy(maxRange: number): CombatEnemy | null {
    let best: CombatEnemy | null = null;
    let bestD = maxRange;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.x - this.playerX, e.y - this.playerY);
      if (d <= bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  private getEffectiveAtk(): number {
    const wardMult = this.heroBuffTimer > 0 ? 1.3 : 1.0;
    const dodgeMult = this.dodgeCounterTimer > 0 ? 1.5 : 1.0;
    return Math.round(this.heroAtk * wardMult * dodgeMult);
  }

  /** Trigger active hero's unique Basic Attack (Auto-aims nearest enemy or fires along facing direction!) */
  triggerBasicAttack(): boolean {
    if (this.attackCooldown > 0 || this.tpSeqTimer > 0) return false;
    const kit = this.getActiveSkillKit();
    this.attackCooldown = kit.basicCooldown * this.cdMult;
    this.meditating = false;

    const target = this.findNearestEnemy(kit.basicRange + 95);
    let dx = this.dir === 'side' ? this.facing : 0;
    let dy = this.dir === 'up' ? -1 : this.dir === 'down' ? 1 : 0;
    if (target) {
      const len = Math.hypot(target.x - this.playerX, target.y - this.playerY) || 1;
      dx = (target.x - this.playerX) / len;
      dy = (target.y - this.playerY) / len;
      if (Math.abs(dx) > 0.15) this.facing = dx >= 0 ? 1 : -1;
    } else if (dx === 0 && dy === 0) {
      dx = this.facing;
    }

    this.playHeroAction(0.32, target ? target.x : this.playerX + dx * 40);
    this.spawnBasicProjectile(kit, dx, dy);
    return true;
  }

  /** Trigger active hero's 2nd Active Skill (Tâm Pháp Hộ Thể — Shield Aura + Shockwave + Heal + +30% ATK!) */
  triggerArtSkill(): { ok: boolean; kit: HeroSkillKit } {
    const kit = this.getActiveSkillKit();
    if (this.artCooldown > 0 || this.tpSeqTimer > 0) {
      return { ok: false, kit };
    }
    this.artCooldown = kit.artCooldown * this.cdMult;
    this.heroBuffTimer = kit.artBuffSec;
    this.meditating = false;
    this.playHeroAction(0.42);
    this.spawnWorldFloat(bi(kit.artName), kit.artAccent, -134);
    if (kit.artHealHp > 0) this.healHero(kit.artHealHp);
    this.triggerInteractEffect(kit.artColor);
    this.shakeTimer = 0.16;
    this.shakeAmp = 4;

    const g = new Graphics();
    this.fxLayer.addChild(g);
    this.ultEffects.push({
      kind: 'zither_wave',
      gfx: g,
      x: this.playerX,
      y: this.playerY,
      radius: kit.artRadius,
      color: kit.artColor,
      accent: kit.artAccent,
      age: 0,
      duration: 0.62,
    });

    // Rotating golden-jade Bagua seal + 12 ascending Qi sparks around hero!
    const baguaGfx = new Graphics();
    this.fxLayer.addChild(baguaGfx);
    this.ultEffects.push({
      kind: 'bagua_seal',
      gfx: baguaGfx,
      x: this.playerX,
      y: this.playerY,
      radius: Math.max(76, kit.artRadius * 0.72),
      color: kit.artColor,
      accent: kit.artAccent,
      age: 0,
      duration: 0.78,
    });
    for (let i = 0; i < 12; i++) {
      const sp = new Graphics();
      const col = i % 2 === 0 ? kit.artColor : kit.artAccent;
      sp.circle(0, 0, 2.8 + Math.random() * 2.4).fill({ color: col, alpha: 0.92 });
      const a = (Math.PI * 2 * i) / 12;
      const r = 24 + Math.random() * 26;
      sp.position.set(this.playerX + Math.cos(a) * r, this.playerY - 6 + Math.sin(a) * r * 0.52);
      this.fxLayer.addChild(sp);
      this.particles.push({
        gfx: sp,
        vx: Math.cos(a) * 28,
        vy: -78 - Math.random() * 52,
        life: 0.56 + Math.random() * 0.22,
        maxLife: 0.78,
      });
    }

    let hitAny = false;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.x - this.playerX, e.y - this.playerY);
      if (d <= kit.artRadius + e.def.bodyRadius) {
        const dmg = Math.round(this.getEffectiveAtk() * kit.artDmgMult);
        this.damageEnemy(e, dmg, false, kit.artColor);
        hitAny = true;
      }
    }
    if (hitAny) this.combatCbs.onCombatHit?.(false);
    return { ok: true, kit };
  }

  /** Trigger active hero's Signature Ultimate AoE Skill! */
  triggerUltimateSkill(): { ok: boolean; kit: HeroSkillKit } {
    const kit = this.getActiveSkillKit();
    if (this.ultCooldown > 0 || this.tpSeqTimer > 0) {
      return { ok: false, kit };
    }
    this.ultCooldown = kit.ultCooldown * this.cdMult;
    this.meditating = false;

    const target = this.findNearestEnemy(kit.ultRadius + 135);
    const cx = target ? target.x : this.playerX + (this.dir === 'side' ? this.facing * 70 : 0);
    const cy = target ? target.y : this.playerY + (this.dir === 'up' ? -60 : this.dir === 'down' ? 60 : 0);

    this.playHeroAction(0.56, cx);
    this.spawnUltimateVfx(kit, cx, cy);
    const ultBagua = new Graphics();
    this.fxLayer.addChild(ultBagua);
    this.ultEffects.push({
      kind: 'bagua_seal',
      gfx: ultBagua,
      x: cx,
      y: cy,
      radius: kit.ultRadius * 0.92,
      color: kit.ultColor,
      accent: 0xffe484,
      age: 0,
      duration: 0.92,
    });
    this.spawnWorldFloat(bi(kit.ultName), kit.ultAccent, -138);

    // Apply immediate hero Ultimate heal (e.g. Lâm Thanh Dao's Bách Thảo Linh Trận!)
    if (kit.ultHealHp > 0) {
      this.healHero(kit.ultHealHp);
    }

    // Screen micro-shake for tactile martial arts impact!
    this.shakeTimer = 0.24;
    this.shakeAmp = 5.5;

    // Deal AoE Ultimate damage to all living enemies within radius
    let hitAny = false;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const dist = Math.hypot(e.x - cx, e.y - cy);
      if (dist <= kit.ultRadius + e.def.bodyRadius) {
        const dmg = Math.round(this.getEffectiveAtk() * kit.ultDmgMult * (0.96 + Math.random() * 0.14));
        this.damageEnemy(e, dmg, true, kit.ultColor);
        hitAny = true;
      }
    }
    if (hitAny) this.combatCbs.onCombatHit?.(true);
    return { ok: true, kit };
  }

  private updateCompanion(dt: number, teleporting: boolean): void {
    const targetX = this.playerX - this.facing * 52;
    const targetY = this.playerY - 12;
    const lerp = 1 - Math.exp(-5.5 * dt);
    const dxMove = (targetX - this.compX) * lerp;
    this.compX += dxMove;
    this.compY += (targetY - this.compY) * lerp;
    if (Math.abs(dxMove) > 0.25) {
      this.compFacing = dxMove >= 0 ? 1 : -1;
    } else {
      this.compFacing = this.facing;
    }

    this.companionWrap.position.set(this.compX, this.compY);
    this.companionWrap.zIndex = this.compY;
    this.companionWrap.visible = !teleporting;

    // 60fps silky hover, breathing & soft luminous spirit halo around hand-painted companion Sprite!
    const t = this.elapsed;
    const isFox = this.companionId === 'bach_linh_ho';
    const hoverY = isFox ? -4 + Math.abs(Math.sin(t * 5.2)) * -5.5 : -16 + Math.sin(t * 4.4) * 5.5;
    const breath = Math.sin(t * (isFox ? 5.2 : 6.4)) * 0.045;
    this.companionSprite.y = hoverY;
    this.companionSprite.scale.set(
      this.compFacing * this.compBaseScale * (1 + breath),
      this.compBaseScale * (1 - breath)
    );
    this.companionSprite.rotation = Math.sin(t * 3.6) * 0.055 + Math.max(-0.14, Math.min(0.14, dxMove * 0.03));

    const auraCol =
      this.companionId === 'bach_linh_ho'
        ? 0xffa6c4
        : this.companionId === 'bic_moc_tinh'
          ? 0x6ef5b8
          : 0x72f5cc;
    this.companionAura.clear();
    this.companionAura
      .circle(0, hoverY - 28, 26 + Math.sin(t * 4.2) * 3)
      .fill({ color: auraCol, alpha: 0.14 });

    if (teleporting) return;

    if (this.companionHealPerSec > 0 && this.heroHp < this.heroMaxHp) {
      this.heroHp = Math.min(this.heroMaxHp, this.heroHp + this.companionHealPerSec * dt);
    }

    const compDef = COMPANIONS.find((c) => c.id === this.companionId) || COMPANIONS[0];
    const magnetR = compDef.orbMagnetBase + (this.companionLevel - 1) * 18;
    for (const orb of this.qiOrbs) {
      const dist = Math.hypot(this.playerX - orb.x, this.playerY - orb.baseY);
      if (dist > 30 && dist < magnetR) {
        const pull = 215 * dt;
        orb.x += ((this.playerX - orb.x) / dist) * pull;
        orb.baseY += ((this.playerY - orb.baseY) / dist) * pull;
      }
    }

    this.compAtkCd -= dt;
    if (this.compAtkCd <= 0) {
      const target = this.findNearestEnemy(290);
      if (target) {
        this.compAtkCd = Math.max(1.3, 2.2 - (this.companionLevel - 1) * 0.16);
        const len = Math.hypot(target.x - this.compX, target.y - 28 - (this.compY - 22)) || 1;
        const dx = (target.x - this.compX) / len;
        const dy = (target.y - 28 - (this.compY - 22)) / len;
        const col =
          this.companionId === 'bach_linh_ho'
            ? 0xff85a8
            : this.companionId === 'bic_moc_tinh'
              ? 0x62f29c
              : 0x64f2d0;
        const g = new Graphics();
        g.circle(0, 0, 7.5).fill({ color: col, alpha: 0.92 }).stroke({ color: 0xfff8d6, width: 1.8 });
        g.position.set(this.compX, this.compY - 22);
        this.fxLayer.addChild(g);
        const dmg = Math.round(this.getEffectiveAtk() * (0.46 + (this.companionLevel - 1) * 0.1));
        this.projectiles.push({
          gfx: g,
          x: this.compX,
          y: this.compY - 22,
          vx: dx * 480,
          vy: dy * 480,
          life: 0.68,
          maxLife: 0.68,
          dmg,
          color: col,
          accent: 0xfff8d6,
          radius: 18,
          hitIds: new Set(),
        });
      } else {
        this.compAtkCd = 0.5;
      }
    }
  }

  private updateTribulation(dt: number): void {
    if (this.tribTimer <= 0) return;
    this.tribTimer = Math.max(0, this.tribTimer - dt);
    const g = this.tribGfx;
    if (!g || g.destroyed) return;
    g.clear();
    if (this.tribTimer <= 0) return;

    const p = 1 - this.tribTimer / this.tribDuration;
    const px = this.playerX;
    const py = this.playerY;
    const alpha = p < 0.15 ? p / 0.15 : Math.max(0, 1 - (p - 0.15) / 0.85);

    const rad = 64 + p * 125;
    g.ellipse(px, py, rad, rad * 0.52)
      .fill({ color: 0x64e8ff, alpha: 0.16 * alpha })
      .stroke({ color: 0xffe684, width: 3.6, alpha: 0.95 * alpha });
    g.ellipse(px, py, rad * 0.68, rad * 0.36)
      .stroke({ color: 0x9cf8ff, width: 2.2, alpha: 0.88 * alpha });

    if (p < 0.62) {
      const boltIntensity = Math.sin((p / 0.62) * Math.PI);
      const offsets = [0, -34, 34];
      for (let b = 0; b < offsets.length; b++) {
        const bx = px + offsets[b];
        const pts: number[] = [bx + (b - 1) * 18, py - 460];
        for (let seg = 1; seg <= 6; seg++) {
          const frac = seg / 6;
          const jitter = seg === 6 ? 0 : Math.sin(this.elapsed * 42 + seg * 3.1 + b * 2) * 26;
          pts.push(bx + jitter, py - 460 * (1 - frac) - 18);
        }
        g.poly(pts, false).stroke({ color: 0x6beeff, width: 8 * boltIntensity, alpha: 0.45 * boltIntensity });
        g.poly(pts, false).stroke({ color: 0xfff8d4, width: 3.2 * boltIntensity, alpha: 0.95 * boltIntensity });
      }
      g.circle(px, py - 42, 46 * boltIntensity).fill({ color: 0xfffbe6, alpha: 0.38 * boltIntensity });
    }
  }

  private spawnBasicProjectile(kit: HeroSkillKit, dx: number, dy: number): void {
    const g = new Graphics();
    const ang = Math.atan2(dy, dx);
    if (kit.basicStyle === 'wind_blade') {
      // Sweeping emerald bamboo-fan wind crescent
      g.arc(0, 0, 22, -1.05, 1.05).stroke({ color: kit.basicColor, width: 6.5, alpha: 0.92 });
      g.arc(2, 0, 19, -0.85, 0.85).stroke({ color: kit.basicAccent, width: 2.6, alpha: 0.95 });
      g.ellipse(-6, -12, 6, 2.8).fill(0x7ef5be);
      g.ellipse(-6, 12, 6, 2.8).fill(0x7ef5be);
    } else if (kit.basicStyle === 'sonic_arc') {
      // Luminous azure-gold Guqin soundwave crescent
      g.arc(0, 0, 20, -1.1, 1.1).stroke({ color: kit.basicColor, width: 5.5, alpha: 0.92 });
      g.arc(-7, 0, 14, -0.95, 0.95).stroke({ color: kit.basicAccent, width: 3.2, alpha: 0.9 });
      g.circle(16, 0, 4).fill(0xfff4c2);
    } else if (kit.basicStyle === 'petal_dart') {
      // Twin fluttering pink-jade spirit petals
      g.ellipse(8, -6, 11, 5.2).fill(kit.basicColor).stroke({ color: 0x6b1d3a, width: 1.4 });
      g.ellipse(8, 6, 11, 5.2).fill(kit.basicAccent).stroke({ color: 0x16523c, width: 1.4 });
      g.circle(14, 0, 4.2).fill(0xfff5dc);
    } else {
      // Crisp Azure Frost crescent sword wave
      g.poly([24, 0, 4, -19, 10, 0, 4, 19]).fill({ color: kit.basicColor, alpha: 0.92 }).stroke({ color: 0x1d4e66, width: 1.5 });
      g.poly([20, 0, 8, -12, 13, 0, 8, 12]).fill({ color: kit.basicAccent, alpha: 0.95 });
    }
    const sx = this.playerX + dx * 28;
    const sy = this.playerY - 38 + dy * 18;
    g.position.set(sx, sy);
    g.rotation = ang;
    this.fxLayer.addChild(g);

    const dmg = Math.round(this.getEffectiveAtk() * kit.basicDmgMult * (0.94 + Math.random() * 0.14));
    const maxLife = kit.basicRange / kit.basicSpeed;
    this.projectiles.push({
      gfx: g,
      x: sx,
      y: sy,
      vx: dx * kit.basicSpeed,
      vy: dy * kit.basicSpeed,
      life: maxLife,
      maxLife,
      dmg,
      color: kit.basicColor,
      accent: kit.basicAccent,
      radius: 26,
      hitIds: new Set(),
    });
  }

  private spawnUltimateVfx(kit: HeroSkillKit, cx: number, cy: number): void {
    const gfx = new Graphics();
    this.fxLayer.addChild(gfx);
    const swords =
      kit.ultVfx === 'sword_rain'
        ? Array.from({ length: 9 }, (_, i) => {
            const a = (Math.PI * 2 * i) / 9 + 0.2;
            const r = i === 0 ? 0 : 48 + (i % 2) * 52;
            return { ox: Math.cos(a) * r, oy: Math.sin(a) * r * 0.56, delay: i * 0.045, rot: (Math.random() - 0.5) * 0.14 };
          })
        : undefined;

    this.ultEffects.push({
      kind: kit.ultVfx,
      gfx,
      x: cx,
      y: cy,
      radius: kit.ultRadius,
      color: kit.ultColor,
      accent: kit.ultAccent,
      age: 0,
      duration: 0.95,
      swords,
    });

    // Spawn 20 ambient luminous skill burst particles
    for (let i = 0; i < 20; i++) {
      const p = new Graphics();
      const col = i % 2 === 0 ? kit.ultColor : kit.ultAccent;
      p.circle(0, 0, 3.2 + Math.random() * 3.5).fill({ color: col, alpha: 0.92 });
      const a = (Math.PI * 2 * i) / 20 + Math.random() * 0.2;
      const spd = 75 + Math.random() * 135;
      p.position.set(cx + Math.cos(a) * 16, cy - 16 + Math.sin(a) * 10);
      this.fxLayer.addChild(p);
      this.particles.push({
        gfx: p,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd * 0.55 - 42,
        life: 0.55 + Math.random() * 0.28,
        maxLife: 0.8,
      });
    }
  }

  private damageEnemy(e: CombatEnemy, rawDmg: number, forceCrit: boolean, burstColor: number): void {
    if (!e.alive) return;
    const isCrit = forceCrit || Math.random() < 0.18;
    const finalDmg = isCrit ? Math.round(rawDmg * (forceCrit ? 1.0 : 1.45)) : rawDmg;
    e.hp = Math.max(0, e.hp - finalDmg);
    e.hitFlash = 0.15;
    e.wobble = 0.34;
    e.outOfCombatTimer = 0;
    this.heroOutOfCombat = 0;
    this.redrawEnemyHpBar(e);

    // Subtle knockback away from hero (non-dummy)
    if (e.def.hostile) {
      const len = Math.hypot(e.x - this.playerX, e.y - this.playerY) || 1;
      const kb = e.def.isBoss ? 10 : 22;
      const nx = e.x + ((e.x - this.playerX) / len) * kb;
      const ny = e.y + ((e.y - this.playerY) / len) * kb;
      if (this.isWalkable(nx, ny)) {
        e.x = nx;
        e.y = ny;
      }
    }

    // Floating damage number right above the enemy!
    const txt = new Text({
      text: isCrit ? `✦ -${finalDmg}!` : `-${finalDmg}`,
      style: new TextStyle({
        fontFamily: '"Nunito", -apple-system, sans-serif',
        fontSize: isCrit ? 20 : 16,
        fontWeight: '900',
        fill: isCrit ? 0xffe26a : 0xfff5df,
        stroke: { color: 0x4a1608, width: 4 },
      }),
    });
    txt.anchor.set(0.5);
    txt.position.set(e.x + (Math.random() - 0.5) * 24, e.y - (e.def.isBoss ? 105 : 68));
    this.fxLayer.addChild(txt);
    this.floats.push({ txt, vy: -48, life: 0.85, maxLife: 0.85 });

    // Impact sparks
    for (let i = 0; i < (isCrit ? 10 : 6); i++) {
      const sp = new Graphics();
      sp.circle(0, 0, isCrit ? 4 : 2.8).fill({ color: i % 2 === 0 ? burstColor : 0xfff0b2, alpha: 0.95 });
      sp.position.set(e.x, e.y - 34);
      this.fxLayer.addChild(sp);
      const a = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 115;
      this.particles.push({
        gfx: sp,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd * 0.7 - 30,
        life: 0.34,
        maxLife: 0.34,
      });
    }

    if (e.hp <= 0) {
      e.alive = false;
      e.respawnTimer = e.def.respawnSec;
      e.windupTimer = 0;
      e.telegraph.visible = false;
      e.wrap.visible = false;

      // Grand spirit orb burst on defeat!
      for (let i = 0; i < (e.def.isBoss ? 24 : 14); i++) {
        const orb = new Graphics();
        orb.circle(0, 0, e.def.isBoss ? 5.5 : 4).fill({ color: i % 2 === 0 ? 0xffe68a : 0x62f5c4, alpha: 0.95 });
        orb.position.set(e.x, e.y - 32);
        this.fxLayer.addChild(orb);
        const a = (Math.PI * 2 * i) / (e.def.isBoss ? 24 : 14);
        const spd = 60 + Math.random() * 115;
        this.particles.push({
          gfx: orb,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd * 0.65 - 55,
          life: 0.75,
          maxLife: 0.75,
        });
      }
      if (e.def.isBoss) {
        this.shakeTimer = 0.32;
        this.shakeAmp = 7;
      }
      this.combatCbs.onEnemyDefeat?.(e.def);
    }
  }

  private updateCombat(dt: number, teleporting: boolean): void {
    this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    this.artCooldown = Math.max(0, this.artCooldown - dt);
    this.ultCooldown = Math.max(0, this.ultCooldown - dt);
    this.heroBuffTimer = Math.max(0, this.heroBuffTimer - dt);
    this.heroInvulnTimer = Math.max(0, this.heroInvulnTimer - dt);
    this.heroHitFlash = Math.max(0, this.heroHitFlash - dt);
    this.heroOutOfCombat += dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    // 2nd Active Skill (Tâm Pháp Hộ Thể) golden-jade barrier aura around hero
    if (this.heroBuffTimer > 0 && !teleporting) {
      const kit = this.getActiveSkillKit();
      const pulse = 1 + Math.sin(this.elapsed * 7) * 0.08;
      this.heroBuffAura.visible = true;
      this.heroBuffAura.clear();
      this.heroBuffAura
        .ellipse(0, -34, 34 * pulse, 44 * pulse)
        .fill({ color: kit.artColor, alpha: 0.14 })
        .stroke({ color: kit.artAccent, width: 2.4, alpha: 0.85 });
    } else {
      this.heroBuffAura.visible = false;
    }

    this.updateCompanion(dt, teleporting);
    this.updateTribulation(dt);

    // Hero hit flash tint feedback
    this.playerSprite.tint = this.heroHitFlash > 0 ? 0xff8a7a : 0xffffff;

    // Gentle HP regeneration when meditating (+14 HP/s) or out of combat (+4.5 HP/s)
    if (this.heroHp < this.heroMaxHp) {
      if (this.meditating) {
        this.heroHp = Math.min(this.heroMaxHp, this.heroHp + 14 * dt);
      } else if (this.heroOutOfCombat > 3.2) {
        this.heroHp = Math.min(this.heroMaxHp, this.heroHp + 4.5 * dt);
      }
    }

    // 1. Update Hero Projectiles & Hit Detection
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.gfx.position.set(pr.x, pr.y);
      pr.gfx.alpha = Math.min(1, (pr.life / pr.maxLife) * 2.4);

      // Luminous motion-trail afterglow sparks behind flying skill projectile!
      pr.trailAccum = (pr.trailAccum || 0) + dt;
      if (pr.trailAccum >= 0.026) {
        pr.trailAccum = 0;
        const tr = new Graphics();
        const col = Math.random() < 0.5 ? pr.color : pr.accent;
        tr.circle(0, 0, 3.2 + Math.random() * 2.4).fill({ color: col, alpha: 0.78 });
        tr.position.set(pr.x + (Math.random() - 0.5) * 8, pr.y + (Math.random() - 0.5) * 6);
        this.fxLayer.addChild(tr);
        this.particles.push({
          gfx: tr,
          vx: -pr.vx * 0.14 + (Math.random() - 0.5) * 26,
          vy: -pr.vy * 0.14 - 16,
          life: 0.22,
          maxLife: 0.22,
        });
      }

      let consumed = false;
      for (const e of this.enemies) {
        if (!e.alive || pr.hitIds.has(e.def.id)) continue;
        const d = Math.hypot(pr.x - e.x, pr.y - (e.y - 34));
        if (d <= pr.radius + e.def.bodyRadius) {
          pr.hitIds.add(e.def.id);
          this.damageEnemy(e, pr.dmg, false, pr.color);
          // 8-spark luminous impact starburst on hit!
          for (let s = 0; s < 8; s++) {
            const sp = new Graphics();
            const a = (Math.PI * 2 * s) / 8 + Math.random() * 0.25;
            const col = s % 2 === 0 ? pr.accent : pr.color;
            sp.circle(0, 0, 2.8 + (s % 2) * 1.4).fill({ color: col, alpha: 0.95 });
            sp.position.set(pr.x, pr.y);
            this.fxLayer.addChild(sp);
            this.particles.push({
              gfx: sp,
              vx: Math.cos(a) * (88 + Math.random() * 64),
              vy: Math.sin(a) * (54 + Math.random() * 42) - 18,
              life: 0.3,
              maxLife: 0.3,
            });
          }
          this.combatCbs.onCombatHit?.(false);
          consumed = true;
          break;
        }
      }

      if (consumed || pr.life <= 0) {
        pr.gfx.destroy();
        this.projectiles.splice(i, 1);
      }
    }

    // 2. Render Signature Hero Ultimate AoE VFX & Bagua Seals!
    for (let i = this.ultEffects.length - 1; i >= 0; i--) {
      const fx = this.ultEffects[i];
      fx.age += dt;
      if (fx.age >= fx.duration) {
        fx.gfx.destroy();
        this.ultEffects.splice(i, 1);
        continue;
      }
      const p = fx.age / fx.duration;
      const alpha = p < 0.2 ? p / 0.2 : Math.max(0, 1 - (p - 0.2) / 0.8);
      const g = fx.gfx;
      g.clear();

      if (fx.kind === 'bagua_seal') {
        // Rotating Xianxia Golden-Jade Bagua 8-Trigram Ground Seal!
        const rad = fx.radius * (0.45 + Math.min(1, p * 2.4) * 0.55);
        const rot = fx.age * 2.15;
        g.ellipse(fx.x, fx.y, rad, rad * 0.54)
          .fill({ color: fx.color, alpha: 0.1 * alpha })
          .stroke({ color: fx.accent, width: 3.0, alpha: 0.88 * alpha });
        g.ellipse(fx.x, fx.y, rad * 0.78, rad * 0.42)
          .stroke({ color: fx.color, width: 2.0, alpha: 0.82 * alpha });
        const octPts: number[] = [];
        for (let k = 0; k < 8; k++) {
          const a = rot + (Math.PI * 2 * k) / 8;
          const vx = fx.x + Math.cos(a) * rad * 0.88;
          const vy = fx.y + Math.sin(a) * rad * 0.475;
          octPts.push(vx, vy);
          // Crisp Bagua rune star node at each vertex
          g.circle(vx, vy, 3.6).fill({ color: 0xfff2ba, alpha: 0.94 * alpha });
        }
        g.poly(octPts, true).stroke({ color: 0xffe484, width: 2.2, alpha: 0.86 * alpha });
        // Inner rotated square star linking alternating Bagua corners
        for (let offset = 0; offset < 2; offset++) {
          const sqPts: number[] = [];
          for (let k = 0; k < 4; k++) {
            const a = -rot * 0.8 + ((k * 2 + offset) * Math.PI) / 4;
            sqPts.push(fx.x + Math.cos(a) * rad * 0.66, fx.y + Math.sin(a) * rad * 0.36);
          }
          g.poly(sqPts, true).stroke({ color: offset === 0 ? fx.accent : fx.color, width: 1.7, alpha: 0.72 * alpha });
        }
      } else if (fx.kind === 'leaf_storm') {
        // Diệp Vân Sinh: Vạn Diệp Phong Bạo — swirling emerald-gold cyclone vortex!
        const rad = fx.radius * (0.35 + Math.min(1, p * 1.6) * 0.65);
        g.ellipse(fx.x, fx.y, rad, rad * 0.54)
          .fill({ color: fx.color, alpha: 0.16 * alpha })
          .stroke({ color: fx.accent, width: 3.5, alpha: 0.88 * alpha });
        g.ellipse(fx.x, fx.y - 18 * p, rad * 0.72, rad * 0.38)
          .stroke({ color: 0x7ef5be, width: 3, alpha: 0.85 * alpha });
        for (let k = 0; k < 14; k++) {
          const a = fx.age * 9.5 + (Math.PI * 2 * k) / 14;
          const lr = rad * (0.42 + (k % 3) * 0.24);
          const lx = fx.x + Math.cos(a) * lr;
          const ly = fx.y - 10 - p * 52 + Math.sin(a) * lr * 0.54;
          g.ellipse(lx, ly, 9, 4).fill({ color: k % 2 === 0 ? 0x52f2ae : 0xffe484, alpha: 0.92 * alpha });
        }
      } else if (fx.kind === 'zither_wave') {
        // Tô Miên: Cửu Tiêu Tiên Khúc — 3 expanding concentric celestial golden-cyan harmonic rings!
        for (let r = 0; r < 3; r++) {
          const rp = Math.max(0, Math.min(1, p * 1.45 - r * 0.18));
          if (rp <= 0) continue;
          const rad = fx.radius * rp;
          const ra = (1 - rp) * 0.95;
          g.ellipse(fx.x, fx.y, rad, rad * 0.56)
            .stroke({ color: r % 2 === 0 ? fx.color : fx.accent, width: 5.5 - r, alpha: ra });
        }
        g.ellipse(fx.x, fx.y, fx.radius * 0.45, fx.radius * 0.25)
          .fill({ color: fx.color, alpha: 0.2 * alpha });
        for (let k = 0; k < 8; k++) {
          const a = -fx.age * 3.2 + (Math.PI * 2 * k) / 8;
          const nx = fx.x + Math.cos(a) * fx.radius * 0.72 * p;
          const ny = fx.y - p * 45 + Math.sin(a) * fx.radius * 0.4 * p;
          g.circle(nx, ny, 4.5).fill({ color: 0xffe994, alpha: 0.95 * alpha });
        }
      } else if (fx.kind === 'lotus_nova') {
        // Lâm Thanh Dao: Bách Thảo Linh Trận — giant blooming 8-petal pink-jade Spirit Lotus mandala!
        const bloom = Math.min(1, p * 2.1);
        const rad = fx.radius * (0.3 + bloom * 0.7);
        g.ellipse(fx.x, fx.y, rad, rad * 0.54)
          .fill({ color: fx.accent, alpha: 0.18 * alpha })
          .stroke({ color: fx.color, width: 3.2, alpha: 0.9 * alpha });
        for (let k = 0; k < 8; k++) {
          const a = fx.age * 1.6 + (Math.PI * 2 * k) / 8;
          const px = fx.x + Math.cos(a) * rad * 0.56;
          const py = fx.y + Math.sin(a) * rad * 0.31;
          g.ellipse(px, py, 24 * bloom, 12 * bloom)
            .fill({ color: k % 2 === 0 ? 0xf89ec0 : 0x76f5c2, alpha: 0.55 * alpha })
            .stroke({ color: 0xfff3d4, width: 1.5, alpha: 0.8 * alpha });
        }
        g.circle(fx.x, fx.y - 8, 18 * bloom).fill({ color: 0xffe88c, alpha: 0.65 * alpha });
      } else {
        // Thẩm Thanh Y: Vạn Kiếm Quy Tông — glowing ground sword sigil + 9 descending frost-gold spirit swords!
        const rad = fx.radius;
        g.ellipse(fx.x, fx.y, rad, rad * 0.54)
          .fill({ color: fx.color, alpha: 0.14 * alpha })
          .stroke({ color: fx.color, width: 3.2, alpha: 0.88 * alpha });
        g.ellipse(fx.x, fx.y, rad * 0.65, rad * 0.35)
          .stroke({ color: fx.accent, width: 2.2, alpha: 0.85 * alpha });
        for (const sw of fx.swords || []) {
          const sp = Math.max(0, Math.min(1, (fx.age - sw.delay) / 0.34));
          if (sp <= 0) continue;
          const drop = (1 - Math.min(1, sp * 1.35)) * 220;
          const sx = fx.x + sw.ox;
          const sy = fx.y + sw.oy - drop;
          // Crisp luminous falling spirit blade
          g.poly([sx, sy, sx - 6, sy - 46, sx, sy - 56, sx + 6, sy - 46])
            .fill({ color: 0x8ef2ff, alpha: 0.94 * alpha })
            .stroke({ color: 0x164a66, width: 1.4, alpha: alpha });
          g.poly([sx, sy - 4, sx - 2.5, sy - 44, sx + 2.5, sy - 44]).fill({ color: 0xffffff, alpha: 0.95 * alpha });
          g.roundRect(sx - 10, sy - 48, 20, 4.5, 2).fill({ color: 0xffe484, alpha: 0.95 * alpha });
          // Impact frost ring when sword lands
          if (drop <= 2) {
            g.ellipse(sx, sy, 22 * (1 - alpha * 0.3), 10 * (1 - alpha * 0.3))
              .stroke({ color: 0x9ef4ff, width: 2.2, alpha: 0.8 * alpha });
          }
        }
      }
    }

    // 3. Update Enemies, Respawns, AI Chase, Heavy Boss Red AoE Telegraphs & Trial Tower Waves
    if (this.dodgeCounterTimer > 0) {
      this.dodgeCounterTimer = Math.max(0, this.dodgeCounterTimer - dt);
    }

    let aliveTowerEnemies = 0;
    for (const e of this.enemies) {
      if (!e.alive) {
        if (e.noRespawn) continue;
        e.respawnTimer -= dt;
        if (e.respawnTimer <= 0) {
          e.alive = true;
          e.hp = e.maxHp;
          e.x = e.def.x;
          e.y = e.def.y;
          e.windupTimer = 0;
          e.isHeavyStrike = false;
          e.attackCd = 0.8;
          e.wrap.position.set(e.x, e.y);
          e.wrap.zIndex = e.y;
          e.wrap.visible = true;
          this.redrawEnemyHpBar(e);
        }
        continue;
      }
      aliveTowerEnemies++;

      e.outOfCombatTimer += dt;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.wobble > 0) e.wobble = Math.max(0, e.wobble - dt);
      if (e.attackCd > 0) e.attackCd = Math.max(0, e.attackCd - dt);

      // Dummy regenerates calmly after 5s untouched
      if (!e.def.hostile && e.outOfCombatTimer > 5 && e.hp < e.maxHp) {
        e.hp = Math.min(e.maxHp, e.hp + 25 * dt);
        this.redrawEnemyHpBar(e);
      }

      // 60fps silky Sprite breathing, floating hover, auto-facing, wind-up anticipation & hit-flash!
      const animT = this.elapsed + e.phase;
      if (e.def.hostile && Math.abs(this.playerX - e.x) > 10) {
        e.facing = this.playerX > e.x ? -1 : 1;
      }
      const isWindup = e.windupTimer > 0;
      const breath = Math.sin(animT * (e.def.isBoss ? 2.8 : 3.6)) * (isWindup ? 0.065 : 0.032);
      const windupStretch = isWindup ? (e.isHeavyStrike ? 0.12 : 0.07) : 0;
      e.body.scale.set(
        e.facing * e.baseScale * (1 + breath + windupStretch),
        e.baseScale * (1 - breath - windupStretch * 0.5)
      );
      e.body.y = e.floatHeight > 0 ? -e.floatHeight + Math.sin(animT * 3.2) * 5.5 : 0;
      e.body.tint = e.hitFlash > 0 ? 0xffe4aa : e.isHeavyStrike && isWindup ? 0xff9e8a : isWindup ? 0xffd2b8 : 0xffffff;
      e.body.rotation =
        e.wobble > 0
          ? Math.sin(e.wobble * 48) * (e.def.visual === 'dummy' ? 0.2 : 0.11)
          : isWindup
            ? Math.sin(animT * 26) * (e.isHeavyStrike ? 0.07 : 0.045)
            : 0;
      if (e.def.isBoss) {
        const aPulse = 1 + Math.sin(animT * 2.6) * 0.06;
        e.aura.scale.set(aPulse);
      }

      if (!e.def.hostile || teleporting) {
        e.telegraph.visible = false;
        e.wrap.position.set(e.x, e.y);
        e.wrap.zIndex = e.y;
        continue;
      }

      const distHero = Math.hypot(this.playerX - e.x, this.playerY - e.y);
      const distHome = Math.hypot(e.x - e.def.x, e.y - e.def.y);

      if (e.windupTimer > 0) {
        // Enemy is charging a telegraphed strike — Boss Heavy AoE locks a wide crimson danger circle!
        e.windupTimer -= dt;
        const maxWind = e.isHeavyStrike ? 1.25 : e.def.attackWindup;
        const prog = 1 - Math.max(0, e.windupTimer) / maxWind;
        const cx = e.isHeavyStrike ? e.heavyX : e.x;
        const cy = e.isHeavyStrike ? e.heavyY : e.y;
        const strikeR = e.isHeavyStrike ? 136 : e.def.attackRange + (e.def.isBoss ? 22 : 12);

        e.telegraph.visible = true;
        e.telegraph.clear();
        if (e.isHeavyStrike) {
          // Dramatic pulsing Crimson-Gold Boss Heavy Danger Ring with 4 crosshairs!
          const pulseRim = 1 + Math.sin(this.elapsed * 22) * 0.03;
          e.telegraph
            .ellipse(cx, cy, strikeR * pulseRim, strikeR * 0.55 * pulseRim)
            .fill({ color: 0xd92626, alpha: 0.16 + prog * 0.28 })
            .stroke({ color: 0xff3b3b, width: 3.6, alpha: 0.96 });
          e.telegraph
            .ellipse(cx, cy, strikeR * 0.92, strikeR * 0.5)
            .stroke({ color: 0xffe484, width: 1.8, alpha: 0.85 });
          e.telegraph
            .ellipse(cx, cy, strikeR * prog, strikeR * 0.55 * prog)
            .fill({ color: 0xff4c38, alpha: 0.34 });
          // 4 directional warning spikes
          for (let k = 0; k < 4; k++) {
            const a = this.elapsed * 2.2 + (Math.PI / 2) * k;
            const sx = cx + Math.cos(a) * strikeR * 0.72;
            const sy = cy + Math.sin(a) * strikeR * 0.4;
            const ex = cx + Math.cos(a) * strikeR * 1.04;
            const ey = cy + Math.sin(a) * strikeR * 0.57;
            e.telegraph.moveTo(sx, sy).lineTo(ex, ey).stroke({ color: 0xffe896, width: 2.4, alpha: 0.92 });
          }
        } else {
          e.telegraph
            .ellipse(cx, cy, strikeR, strikeR * 0.54)
            .fill({ color: 0xe84838, alpha: 0.12 + prog * 0.22 })
            .stroke({ color: 0xffd268, width: 2.4, alpha: 0.9 });
          e.telegraph
            .ellipse(cx, cy, strikeR * prog, strikeR * 0.54 * prog)
            .fill({ color: 0xff6248, alpha: 0.24 });
        }

        if (e.windupTimer <= 0) {
          const wasHeavy = e.isHeavyStrike;
          e.isHeavyStrike = false;
          e.telegraph.visible = false;
          e.attackCd = e.def.attackCooldown;

          // Strike detonation shockwave VFX
          const sparkCount = wasHeavy ? 18 : 10;
          for (let k = 0; k < sparkCount; k++) {
            const sp = new Graphics();
            sp.circle(0, 0, wasHeavy ? 5.2 : e.def.isBoss ? 4.5 : 3).fill({
              color: wasHeavy && k % 2 === 0 ? 0xff4638 : 0xffa854,
              alpha: 0.94,
            });
            sp.position.set(cx, cy - 12);
            this.fxLayer.addChild(sp);
            const a = (Math.PI * 2 * k) / sparkCount;
            const spd = wasHeavy ? 155 : 115;
            this.particles.push({ gfx: sp, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd * 0.56, life: 0.38, maxLife: 0.38 });
          }
          if (wasHeavy) {
            this.shakeTimer = 0.24;
            this.shakeAmp = 7.2;
          }

          // Fair check: hero can cleanly dodge with Khinh Công (dashTimer > 0) or stepping out of the ring!
          const strikeDist = Math.hypot(this.playerX - cx, this.playerY - cy);
          if (strikeDist <= strikeR && this.heroInvulnTimer <= 0 && this.dashTimer <= 0) {
            this.applyHeroDamage(wasHeavy ? Math.round(e.def.atk * 1.65) : e.def.atk);
          }
        }
      } else if (distHero <= (e.def.isBoss ? e.def.attackRange + 55 : e.def.attackRange) && e.attackCd <= 0) {
        // Begin telegraphed attack wind-up (every 2nd Boss strike is a Red AoE Heavy Strike!)
        e.attackCount += 1;
        if (e.def.isBoss && e.attackCount % 2 === 0) {
          e.isHeavyStrike = true;
          e.windupTimer = 1.25;
          e.heavyX = this.playerX;
          e.heavyY = this.playerY;
          this.spawnWorldFloat('⚠ Sát Chiêu Đỏ! Khinh Công né!', 0xff8a7a, -148);
        } else {
          e.isHeavyStrike = false;
          e.windupTimer = e.def.attackWindup;
        }
      } else if (distHero <= e.def.aggroRadius && distHome < e.def.leashRadius) {
        // Chase hero smoothly
        const len = distHero || 1;
        const step = e.def.moveSpeed * dt;
        const nx = e.x + ((this.playerX - e.x) / len) * step;
        const ny = e.y + ((this.playerY - e.y) / len) * step;
        if (this.isWalkable(nx, ny)) {
          e.x = nx;
          e.y = ny;
        }
        e.telegraph.visible = false;
      } else if (distHome > 24) {
        // Gently return toward spawn point & recover HP
        const len = distHome || 1;
        const step = e.def.moveSpeed * 0.72 * dt;
        const nx = e.x + ((e.def.x - e.x) / len) * step;
        const ny = e.y + ((e.def.y - e.y) / len) * step;
        if (this.isWalkable(nx, ny)) {
          e.x = nx;
          e.y = ny;
        }
        if (e.outOfCombatTimer > 4 && e.hp < e.maxHp) {
          e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.14 * dt);
          this.redrawEnemyHpBar(e);
        }
        e.telegraph.visible = false;
      } else {
        // Calm idle patrol sway around spawn
        e.patrolTimer -= dt;
        if (e.patrolTimer <= 0) {
          e.patrolTimer = 2.2 + Math.random() * 2.4;
          e.patrolAngle = Math.random() * Math.PI * 2;
        }
        const nx = e.x + Math.cos(e.patrolAngle) * e.def.moveSpeed * 0.26 * dt;
        const ny = e.y + Math.sin(e.patrolAngle) * e.def.moveSpeed * 0.26 * dt;
        if (Math.hypot(nx - e.def.x, ny - e.def.y) < 48 && this.isWalkable(nx, ny)) {
          e.x = nx;
          e.y = ny;
        }
        e.telegraph.visible = false;
      }

      e.wrap.position.set(e.x, e.y);
      e.wrap.zIndex = e.y;
    }

    // 4. Trial Tower Wave Timer & Victory Check
    if (this.towerFloor && !teleporting) {
      this.towerTimeLeft = Math.max(0, this.towerTimeLeft - dt);
      if (aliveTowerEnemies === 0) {
        const cleared = this.towerFloor;
        this.towerFloor = null;
        this.triggerInteractEffect(0xffe88c);
        this.combatCbs.onTowerClear?.(cleared);
      } else if (this.towerTimeLeft <= 0) {
        const failed = this.towerFloor;
        this.towerFloor = null;
        this.combatCbs.onTowerFail?.(failed, 'timeout');
      }
    }
  }

  private applyHeroDamage(dmg: number): void {
    const finalDmg = this.heroBuffTimer > 0 ? Math.max(1, Math.round(dmg * 0.6)) : dmg;
    this.heroHp = Math.max(0, this.heroHp - finalDmg);
    this.heroInvulnTimer = 0.75;
    this.heroHitFlash = 0.22;
    this.heroOutOfCombat = 0;
    this.meditating = false;
    this.shakeTimer = 0.16;
    this.shakeAmp = 4;
    this.spawnWorldFloat(`-${finalDmg} HP`, 0xff8b7b, -120);

    let retreated = false;
    if (this.heroHp <= 0) {
      if (this.towerFloor) {
        const failed = this.towerFloor;
        this.towerFloor = null;
        this.heroHp = Math.round(this.heroMaxHp * 0.65);
        this.combatCbs.onTowerFail?.(failed, 'hp');
        return;
      }
      retreated = true;
      this.heroHp = this.heroMaxHp;
      this.playerX = this.regionCfg.playerStart.x;
      this.playerY = this.regionCfg.playerStart.y;
      this.triggerInteractEffect(0x7ef5c4);
    }
    this.combatCbs.onPlayerHit?.(dmg, retreated);
  }

  refreshLanguage(): void {
    for (const m of this.landmarkMarkers) {
      m.labelTxt.text = bi(m.def.name);
      const pbg = m.pill.children[0] as Graphics | undefined;
      if (pbg) {
        const pw = Math.max(84, m.labelTxt.width + 18);
        pbg.clear();
        pbg.roundRect(-pw / 2, -10, pw, 20, 10)
          .fill({ color: m.def.kind === 'teleport' ? 0x164a3a : 0x42210d, alpha: 0.86 })
          .stroke({ color: 0xd9a648, width: 1.4 });
      }
    }
    for (const g of this.gatherNodes) {
      g.label.text = bi(g.def.name);
    }
    for (const e of this.enemies) {
      e.nameTxt.text = bi(e.def.name);
    }
  }

  setInput(x: number, y: number): void {
    this.inputX = x;
    this.inputY = y;
    if (Math.hypot(x, y) > 0.15 && this.meditating) {
      this.meditating = false;
    }
  }

  toggleMeditating(): boolean {
    this.meditating = !this.meditating;
    if (this.meditating) {
      this.triggerInteractEffect(0x72ebb4);
    }
    return this.meditating;
  }

  triggerDash(): boolean {
    if (this.dashCooldown > 0 || this.tpSeqTimer > 0) return false;
    this.meditating = false;
    this.dashTimer = this.dashDuration;
    this.dashCooldown = this.dashMaxCd;
    this.dashGhostTimer = 0;

    // Perfect Dodge Counter check: if dashing out of an active Enemy/Boss red telegraph zone!
    let perfectDodge = false;
    for (const e of this.enemies) {
      if (!e.alive || e.windupTimer <= 0) continue;
      const cx = e.isHeavyStrike ? e.heavyX : e.x;
      const cy = e.isHeavyStrike ? e.heavyY : e.y;
      const strikeR = e.isHeavyStrike ? 136 : e.def.attackRange + (e.def.isBoss ? 22 : 12);
      if (Math.hypot(this.playerX - cx, this.playerY - cy) <= strikeR + 22) {
        perfectDodge = true;
        break;
      }
    }
    if (perfectDodge && this.dodgeCounterTimer < 3.6) {
      this.dodgeCounterTimer = 4.2;
      this.heroInvulnTimer = Math.max(this.heroInvulnTimer, 0.55);
      this.spawnWorldFloat('⚡ Thân Pháp Tuyệt Luân! +50% Công', 0x7ef5ff, -144);
      this.triggerInteractEffect(0x6bf5ff);
      for (let k = 0; k < 14; k++) {
        const sp = new Graphics();
        sp.circle(0, 0, 3.6).fill({ color: k % 2 === 0 ? 0x7ef5ff : 0xffe484, alpha: 0.94 });
        sp.position.set(this.playerX, this.playerY - 20);
        this.fxLayer.addChild(sp);
        const a = (Math.PI * 2 * k) / 14;
        this.particles.push({ gfx: sp, vx: Math.cos(a) * 125, vy: Math.sin(a) * 72 - 18, life: 0.42, maxLife: 0.42 });
      }
      this.combatCbs.onPerfectDodge?.();
    }

    let dx = this.inputX;
    let dy = this.inputY;
    if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;
    if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;
    const len = Math.hypot(dx, dy);
    if (len > 0.15) {
      this.dashDirX = dx / len;
      this.dashDirY = dy / len;
    } else if (this.dir === 'up') {
      this.dashDirX = 0;
      this.dashDirY = -1;
    } else if (this.dir === 'down') {
      this.dashDirX = 0;
      this.dashDirY = 1;
    } else {
      this.dashDirX = this.facing;
      this.dashDirY = 0;
    }
    this.triggerInteractEffect(0x7af0c2);
    return true;
  }

  teleportToHome(): void {
    this.meditating = false;
    this.playerX = this.regionCfg.playerStart.x;
    this.playerY = this.regionCfg.playerStart.y;
    this.triggerInteractEffect(0xf7d77e);
  }

  getPosition(): { x: number; y: number } {
    return { x: Math.round(this.playerX), y: Math.round(this.playerY) };
  }

  getNearbyInteractable(): InteractableDef | null {
    let best: InteractableDef | null = null;
    let bestD = Infinity;
    for (const item of this.regionCfg.interactables) {
      const d = Math.hypot(this.playerX - item.x, this.playerY - item.y);
      if (d <= item.radius && d < bestD) {
        best = item;
        bestD = d;
      }
    }
    return best;
  }

  getGatherCooldown(id: string): number {
    const g = this.gatherNodes.find((n) => n.def.id === id);
    return g ? Math.ceil(g.cooldown) : 0;
  }

  consumeGatherNode(id: string): boolean {
    const g = this.gatherNodes.find((n) => n.def.id === id);
    if (!g || g.cooldown > 0) return false;
    g.cooldown = g.def.respawnSec ?? 24;
    this.playHeroAction(0.74);
    this.triggerInteractEffect(g.def.nodeColor ?? 0x66e8a8);
    return true;
  }

  triggerInteractEffect(color = 0xf7d278): void {
    for (let i = 0; i < 14; i++) {
      const g = new Graphics();
      g.circle(0, 0, 2.8 + Math.random() * 2.8).fill({ color, alpha: 0.92 });
      g.position.set(this.playerX, this.playerY - 46);
      this.fxLayer.addChild(g);
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.3;
      const spd = 45 + Math.random() * 75;
      this.particles.push({
        gfx: g,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 24,
        life: 0.65,
        maxLife: 0.65,
      });
    }
  }

  spawnWorldFloat(text: string, color = 0xfff3c4, offsetY = -126): void {
    let spawnY = this.playerY + offsetY;
    for (let guard = 0; guard < 5; guard++) {
      const collides = this.floats.some(
        (f) => Math.abs(f.txt.x - this.playerX) < 90 && Math.abs(f.txt.y - spawnY) < 22
      );
      if (!collides) break;
      spawnY -= 24;
    }
    const txt = new Text({
      text,
      style: new TextStyle({
        fontFamily: '"Nunito", -apple-system, sans-serif',
        fontSize: 16,
        fontWeight: '900',
        fill: color,
        stroke: { color: 0x381b09, width: 4 },
      }),
    });
    txt.anchor.set(0.5);
    txt.position.set(this.playerX, spawnY);
    this.fxLayer.addChild(txt);
    this.floats.push({ txt, vy: -46, life: 1.25, maxLife: 1.25 });
  }

  private isPointWalkable(px: number, py: number): boolean {
    const pad = 56;
    if (px < pad || px > this.regionCfg.worldW - pad || py < 120 || py > this.regionCfg.worldH - pad) {
      return false;
    }
    const bp = this.blueprint;
    // 1. Arched bridge decks cleanly override underlying river water!
    for (const br of bp.bridges) {
      const d = br.deck;
      if (px >= d.x && px <= d.x + d.w && py >= d.y && py <= d.y + d.h) {
        return true;
      }
    }
    // 2. River polygon blocks walking into deep water
    if (pointInPoly(px, py, bp.riverPoly)) {
      return false;
    }
    // 3. Exact base solid footprint of EVERY building, stall, tree trunk, bamboo cluster, lantern, crystal & stele!
    for (const prop of bp.props) {
      if (!prop.solid) continue;
      const cx = prop.x + prop.solid.ox;
      const cy = prop.y + prop.solid.oy;
      if (Math.abs(px - cx) < prop.solid.hw && Math.abs(py - cy) < prop.solid.hh) {
        return false;
      }
    }
    return true;
  }

  private isWalkable(nx: number, ny: number): boolean {
    // Check hero foot footprint (center + ±12px X + -6/+5px Y) so shoulders/feet NEVER visibly clip into walls or fences!
    return (
      this.isPointWalkable(nx, ny) &&
      this.isPointWalkable(nx - 12, ny) &&
      this.isPointWalkable(nx + 12, ny) &&
      this.isPointWalkable(nx, ny - 6) &&
      this.isPointWalkable(nx, ny + 5)
    );
  }

  private randomWalkablePoint(): { x: number; y: number } {
    for (let attempt = 0; attempt < 90; attempt++) {
      const rx = 120 + Math.random() * (this.regionCfg.worldW - 240);
      const ry = 260 + Math.random() * (this.regionCfg.worldH - 340);
      if (this.isWalkable(rx, ry)) {
        return { x: rx, y: ry };
      }
    }
    return { x: this.regionCfg.playerStart.x + 60, y: this.regionCfg.playerStart.y + 40 };
  }

  private getCurrentZone(): ZoneDef {
    for (const z of this.regionCfg.zones) {
      if (
        this.playerX >= z.x &&
        this.playerX <= z.x + z.w &&
        this.playerY >= z.y &&
        this.playerY <= z.y + z.h
      ) {
        return z;
      }
    }
    return this.regionCfg.zones[0];
  }

  private getCameraZoom(screenW: number, screenH: number): number {
    // Zoomed-out panoramic 2.5D framing (user explicitly requested wider camera!)
    const minZoomW = screenW / this.regionCfg.worldW;
    const minZoomH = screenH / this.regionCfg.worldH;
    const minCover = Math.max(minZoomW, minZoomH);
    const desired = Math.min(0.84, Math.max(0.68, screenW / 1240));
    return Math.max(minCover, desired);
  }

  snapCamera(screenW: number, screenH: number): void {
    const zoom = this.getCameraZoom(screenW, screenH);
    this.worldLayer.scale.set(zoom);
    const halfW = screenW / (2 * zoom);
    const halfH = screenH / (2 * zoom);
    this.camX = Math.max(halfW, Math.min(this.regionCfg.worldW - halfW, this.playerX));
    this.camY = Math.max(halfH, Math.min(this.regionCfg.worldH - halfH, this.playerY));
    this.worldLayer.position.set(screenW / 2 - this.camX * zoom, screenH / 2 - this.camY * zoom);
  }

  private updatePlayerVisual(): void {
    this.playerWrap.position.set(this.playerX, this.playerY);
    this.playerWrap.zIndex = this.playerY;
  }

  update(dt: number, screenW: number, screenH: number): void {
    this.elapsed += dt;
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.actionTimer > 0) this.actionTimer = Math.max(0, this.actionTimer - dt);

    // Update fading Khinh Công afterimage ghosts
    for (let i = this.dashGhosts.length - 1; i >= 0; i--) {
      const gh = this.dashGhosts[i];
      gh.life -= dt;
      if (gh.life <= 0) {
        gh.sp.parent?.removeChild(gh.sp);
        gh.sp.destroy();
        this.dashGhosts.splice(i, 1);
      } else {
        gh.sp.alpha = 0.46 * (gh.life / gh.maxLife);
      }
    }

    // CINEMATIC 3-PHASE ANCIENT TELEPORTATION LIGHT-PILLAR SEQUENCE
    const teleporting = this.tpSeqTimer > 0;
    let tpLiftY = 0;
    let tpHeroAlpha = 1;
    if (teleporting) {
      this.tpSeqTimer = Math.max(0, this.tpSeqTimer - dt);
      const tNorm = 1 - this.tpSeqTimer / this.tpSeqDuration; // 0 -> 1
      this.ensureTeleportBeamNodes();
      const px = this.playerX;
      const py = this.playerY;

      // Phase 1: Charge & Ascend (0.0 -> 0.46)
      if (tNorm < 0.46) {
        const p = tNorm / 0.46; // 0..1
        const ease = p * p;
        tpLiftY = -ease * 42;
        tpHeroAlpha = 1 - ease * 0.72;
        this.renderTeleportBeam(px, py, p, 'charge');
        if (Math.random() < 0.65) {
          this.spawnTeleportBurst(px, py, 0x67f2c2, 2);
        }
        const flashAlpha = p > 0.62 ? ((p - 0.62) / 0.38) * 0.88 : 0;
        this.tpSeqFlashCb?.(flashAlpha, p > 0.88 ? 'peak' : 'charge');
      } else {
        // Trigger seamless realm switch at peak radiance!
        if (!this.tpSeqSwitched) {
          this.tpSeqSwitched = true;
          this.tpSeqMidCb?.();
          this.ensureTeleportBeamNodes();
          this.spawnTeleportBurst(this.playerX, this.playerY, 0xffe48e, 24);
        }
        // Phase 2 & 3: Peak & Arrival Shockwave (0.46 -> 1.0)
        const p = (tNorm - 0.46) / 0.54; // 0..1
        const decel = 1 - (1 - p) * (1 - p);
        tpLiftY = -(1 - decel) * 34;
        tpHeroAlpha = 0.25 + decel * 0.75;
        this.renderTeleportBeam(this.playerX, this.playerY, p, 'arrive');
        const flashAlpha = Math.max(0, (1 - p * 2.1) * 0.9);
        this.tpSeqFlashCb?.(flashAlpha, p < 0.16 ? 'peak' : 'arrive');
      }

      if (this.tpSeqTimer <= 0) {
        this.tpBeamGfx?.clear();
        this.tpRuneGfx?.clear();
        this.tpSeqFlashCb?.(0, 'arrive');
        this.tpSeqDoneCb?.();
        this.tpSeqMidCb = null;
        this.tpSeqDoneCb = null;
        this.tpSeqFlashCb = null;
      }
    }

    // Combine virtual joystick + keyboard WASD/arrows (disabled briefly during cinematic teleport)
    let mx = teleporting ? 0 : this.inputX;
    let my = teleporting ? 0 : this.inputY;
    if (!teleporting) {
      if (this.keys.has('a') || this.keys.has('arrowleft')) mx -= 1;
      if (this.keys.has('d') || this.keys.has('arrowright')) mx += 1;
      if (this.keys.has('w') || this.keys.has('arrowup')) my -= 1;
      if (this.keys.has('s') || this.keys.has('arrowdown')) my += 1;
    }
    const mag = Math.hypot(mx, my);
    if (mag > 1) {
      mx /= mag;
      my /= mag;
    }
    if (mag > 0.12 && this.meditating) {
      this.meditating = false;
    }

    // Movement & Khinh Công Dash
    let vx = 0;
    let vy = 0;
    const isDashing = !teleporting && this.dashTimer > 0;
    if (isDashing) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      const dashSpd = 640 * this.speedMult;
      vx = this.dashDirX * dashSpd;
      vy = this.dashDirY * dashSpd;

      // Spawn jade-tinted afterimage ghost every 0.055s during Khinh Công!
      this.dashGhostTimer -= dt;
      if (this.dashGhostTimer <= 0) {
        this.dashGhostTimer = 0.055;
        const gh = new Sprite(this.playerSprite.texture);
        gh.anchor.copyFrom(this.playerSprite.anchor);
        gh.scale.copyFrom(this.playerSprite.scale);
        gh.rotation = this.playerSprite.rotation;
        gh.position.set(this.playerX, this.playerY + this.playerSprite.y);
        gh.zIndex = this.playerY - 1;
        gh.tint = 0x7ef5ca;
        gh.alpha = 0.48;
        this.ySortLayer.addChild(gh);
        this.dashGhosts.push({ sp: gh, life: 0.24, maxLife: 0.24 });
      }
      if (Math.random() < 0.72) {
        const g = new Graphics();
        g.circle(0, 0, 5.5).fill({ color: 0x8ef5c8, alpha: 0.65 });
        g.position.set(this.playerX, this.playerY - 30);
        this.fxLayer.addChild(g);
        this.particles.push({ gfx: g, vx: -vx * 0.12, vy: -12, life: 0.28, maxLife: 0.28 });
      }
    } else if (mag > 0.08) {
      const moveSpd = 238 * this.speedMult;
      vx = mx * moveSpd;
      vy = my * moveSpd;
    }

    const moving = Math.hypot(vx, vy) > 8;
    let actuallyMoved = false;
    if (moving) {
      // Smooth diagonal hysteresis so thumb jitter near 45° never flickers facing direction
      const avx = Math.abs(vx);
      const avy = Math.abs(vy);
      if (this.dir === 'side') {
        if (avy > avx * 1.28) {
          this.dir = vy < 0 ? 'up' : 'down';
        } else if (avx > 6) {
          this.facing = vx >= 0 ? 1 : -1;
        }
      } else {
        if (avx > avy * 1.28) {
          this.dir = 'side';
          this.facing = vx >= 0 ? 1 : -1;
        } else if (avy > 6) {
          this.dir = vy < 0 ? 'up' : 'down';
        }
      }

      // Pixel-exact walkable collision with smooth wall sliding
      const dx = vx * dt;
      const dy = vy * dt;
      const prevX = this.playerX;
      const prevY = this.playerY;

      if (this.isWalkable(this.playerX + dx, this.playerY + dy)) {
        this.playerX += dx;
        this.playerY += dy;
      } else {
        let slid = false;
        if (Math.abs(dx) > 0.01 && this.isWalkable(this.playerX + dx, this.playerY)) {
          this.playerX += dx;
          slid = true;
        }
        if (Math.abs(dy) > 0.01 && this.isWalkable(this.playerX, this.playerY + dy)) {
          this.playerY += dy;
          slid = true;
        }
        if (!slid) {
          const step = Math.hypot(dx, dy) * 0.62;
          const tryDirs: Array<[number, number]> = [
            [dx, step],
            [dx, -step],
            [step, dy],
            [-step, dy],
          ];
          for (const [tx, ty] of tryDirs) {
            if (this.isWalkable(this.playerX + tx, this.playerY + ty)) {
              this.playerX += tx * 0.6;
              this.playerY += ty * 0.6;
              break;
            }
          }
        }
      }

      actuallyMoved = Math.hypot(this.playerX - prevX, this.playerY - prevY) > 0.25;
      if (actuallyMoved) {
        this.animClock += dt * (isDashing ? 16 : 10.5) * this.speedMult;

        // Subtle warm cobblestone dust puff under feet while walking
        this.footDustTimer += dt;
        if (this.footDustTimer >= 0.22) {
          this.footDustTimer = 0;
          const dust = new Graphics();
          dust.ellipse(0, 0, 5.5, 3.2).fill({ color: 0xe8d7b4, alpha: 0.48 });
          dust.position.set(this.playerX - vx * 0.04, this.playerY - 2);
          this.groundFxLayer.addChild(dust);
          this.particles.push({
            gfx: dust,
            vx: -vx * 0.08 + (Math.random() - 0.5) * 14,
            vy: -10 - Math.random() * 8,
            life: 0.38,
            maxLife: 0.38,
          });
        }
      }
    }

    // 24-Frame Multi-Direction + Interact + Lotus Meditate Animation Controller
    const bs = this.heroBaseScale;
    const anim = this.heroAnim;
    this.playerSprite.alpha = tpHeroAlpha;
    if (teleporting && anim.meditate.length > 0) {
      // Priority 0: Cinematic Teleport Ascension / Descent Pose!
      const idx = Math.floor(this.elapsed * 6) % anim.meditate.length;
      this.playerSprite.texture = anim.meditate[idx];
      this.playerSprite.y = tpLiftY;
      this.playerSprite.rotation = 0;
      this.playerSprite.scale.set(bs, bs);
      this.playerAura.visible = false;
    } else if (this.actionTimer > 0 && anim.interact.length > 0) {
      // Priority 1: Harvest / Interact / Hero Signature Action (3 frames, auto-facing target!)
      this.playerAura.visible = false;
      this.meditateTick = 0;
      const prog = 1 - this.actionTimer / Math.max(0.01, this.actionDuration);
      const idx = Math.min(anim.interact.length - 1, Math.floor(prog * anim.interact.length));
      this.playerSprite.texture = anim.interact[idx];
      const pulse = Math.sin(prog * Math.PI);
      this.playerSprite.y = -pulse * 4;
      this.playerSprite.rotation = 0;
      this.playerSprite.scale.set(bs * this.facing * (1 + pulse * 0.03), bs * (1 + pulse * 0.03));
    } else if (this.meditating && anim.meditate.length > 0) {
      // Priority 2: Floating Golden Lotus Meditation (3 frames)
      const idx = Math.floor(this.elapsed * 3.4) % anim.meditate.length;
      this.playerSprite.texture = anim.meditate[idx];
      const floatY = Math.sin(this.elapsed * 2.5) * 4.5 - 7;
      this.playerSprite.y = floatY;
      this.playerSprite.rotation = 0;
      this.playerSprite.scale.set(bs, bs * (1 + Math.sin(this.elapsed * 2.4) * 0.014));
      this.playerAura.visible = true;
      this.playerAura.clear();
      const pulse = 1 + Math.sin(this.elapsed * 3.2) * 0.09;
      this.playerAura
        .ellipse(0, 0, 44 * pulse, 20 * pulse)
        .fill({ color: 0x62e5b2, alpha: 0.22 })
        .stroke({ color: 0xf7d87c, width: 2.2, alpha: 0.85 });
      this.playerAura
        .ellipse(0, 0, 28 * pulse, 12 * pulse)
        .stroke({ color: 0x9effdc, width: 1.5, alpha: 0.7 });

      this.meditateTick += dt;
      if (this.meditateTick >= 2.1) {
        this.meditateTick = 0;
        this.onQiPickup?.(this.regionCfg.id === 'van_moc_son_coc' ? 5 : 3);
      }
    } else {
      this.playerAura.visible = false;
      this.meditateTick = 0;
      const frames =
        this.dir === 'up'
          ? anim.walkUp
          : this.dir === 'side'
            ? anim.walkSide
            : anim.walkDown;
      const flip = this.dir === 'side' ? this.facing : 1;

      if (moving && actuallyMoved) {
        // Priority 3: Smooth 6-frame Directional Walk Cycle (+ aerodynamic lean on Khinh Công!)
        const idx = Math.floor(this.animClock) % frames.length;
        this.playerSprite.texture = frames[idx];
        const subtleBob = Math.abs(Math.sin((this.animClock * Math.PI) / 3));
        this.playerSprite.y = isDashing ? -6 : -subtleBob * 2.6;
        this.playerSprite.rotation = isDashing ? this.dashDirX * 0.14 : 0;
        this.playerSprite.scale.set(bs * flip, bs);
      } else {
        // Priority 4: Balanced Directional Idle Stance (stops treadmill foot-pumping when blocked by a wall!)
        if (!moving) this.animClock = 0.5;
        const idleIdx = this.dir === 'side' ? 0 : Math.min(2, frames.length - 1);
        this.playerSprite.texture = frames[idleIdx];
        const br = Math.sin(this.elapsed * 2.2);
        this.playerSprite.y = 0;
        this.playerSprite.rotation = 0;
        this.playerSprite.scale.set(bs * flip * (1 - br * 0.008), bs * (1 + br * 0.015));
      }
    }
    this.updateCombat(dt, teleporting);
    this.updateQuestCompass(dt, teleporting);
    this.updatePlayerVisual();

    // Smooth camera follow (zoomed-out panoramic) + subtle martial arts micro-shake
    const zoom = this.getCameraZoom(screenW, screenH);
    this.worldLayer.scale.set(zoom);
    const halfW = screenW / (2 * zoom);
    const halfH = screenH / (2 * zoom);
    const targetCamX = Math.max(halfW, Math.min(this.regionCfg.worldW - halfW, this.playerX));
    const targetCamY = Math.max(halfH, Math.min(this.regionCfg.worldH - halfH, this.playerY));
    const lerp = 1 - Math.exp(-8.5 * dt);
    this.camX += (targetCamX - this.camX) * lerp;
    this.camY += (targetCamY - this.camY) * lerp;
    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * this.shakeAmp : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * this.shakeAmp : 0;
    this.worldLayer.position.set(screenW / 2 - this.camX * zoom + shakeX, screenH / 2 - this.camY * zoom + shakeY);

    // Animate Live PixiJS DisplacementFilter Flowing Turquoise River Shader!
    if (this.waterBaseTile && this.waterCausticTile && this.waterDispSprite) {
      const fv = this.blueprint.waterFlowVy;
      this.waterBaseTile.tilePosition.y += fv * dt;
      this.waterBaseTile.tilePosition.x += fv * 0.14 * dt;
      this.waterCausticTile.tilePosition.y += fv * 1.48 * dt;
      this.waterCausticTile.tilePosition.x -= fv * 0.22 * dt;
      this.waterDispSprite.x += 20 * dt;
      this.waterDispSprite.y += (fv * 0.92) * dt;
    }

    // Animate Individually Wind-Swaying Trees & Emerald Bamboo (zero seams, 60fps GPU skew!)
    for (const sw of this.swayingProps) {
      sw.sp.skew.x = Math.sin(this.elapsed * sw.speed + sw.phase) * sw.amp;
    }

    // Animate Bobbing Hand-Painted Floating Lotus Pads on the Flowing Stream
    for (const lt of this.lotusSprites) {
      lt.sp.y = lt.baseY + Math.sin(this.elapsed * 1.85 + lt.phase) * 2.4;
      lt.sp.rotation = Math.sin(this.elapsed * 1.35 + lt.phase) * 0.032;
    }

    // Animate Volumetric Morning Sunbeams & Drifting Cloud Shadows
    if (this.sunbeamLayer) {
      this.sunbeamLayer.alpha = 0.78 + Math.sin(this.elapsed * 0.65) * 0.22;
    }
    for (const c of this.cloudShadows) {
      c.gfx.x += c.vx * dt;
      c.gfx.y = c.baseY + Math.sin(this.elapsed * 0.35 + c.phase) * 18;
      if (c.gfx.x > this.regionCfg.worldW + 380) c.gfx.x = -380;
    }

    // Animate Flowing Stream Water Shimmers & Expanding Pond Rings
    const shimPath = this.regionCfg.waterShimmerPath;
    if (shimPath && shimPath.length >= 2) {
      for (const s of this.waterShimmers) {
        s.progress = (s.progress + s.speed * dt) % 1;
        const scaled = s.progress * (shimPath.length - 1);
        const idx = Math.min(shimPath.length - 2, Math.floor(scaled));
        const frac = scaled - idx;
        const p0 = shimPath[idx];
        const p1 = shimPath[idx + 1];
        const w = p0.w + (p1.w - p0.w) * frac;
        const sx = p0.x + (p1.x - p0.x) * frac + s.lateral * w + Math.sin(this.elapsed * 2.1 + s.phase) * 6;
        const sy = p0.y + (p1.y - p0.y) * frac;
        s.gfx.position.set(sx, sy);
        s.gfx.alpha = 0.32 + Math.sin(this.elapsed * 3.8 + s.phase) * 0.34;
        s.gfx.scale.set(0.82 + Math.sin(this.elapsed * 2.6 + s.phase) * 0.22, 1);
      }
      for (const r of this.waterRings) {
        const cyc = (this.elapsed * r.speed + r.phase) % 1;
        r.gfx.scale.set(0.35 + cyc * 1.15);
        r.gfx.alpha = (1 - cyc) * 0.45;
      }
    }

    // Animate Cascading Waterfalls & Boiling Base Foam Spray
    for (const wf of this.waterfallStreaks) {
      wf.progress = (wf.progress + wf.speed * dt) % 1;
      wf.gfx.position.set(wf.originX, wf.originY + wf.progress * wf.fallH);
      wf.gfx.alpha = Math.sin(wf.progress * Math.PI) * 0.72;
    }
    for (const sp of this.waterfallSprays) {
      const pulse = Math.sin(this.elapsed * 3.4 + sp.phase);
      sp.gfx.position.set(sp.baseX + Math.sin(this.elapsed * 1.7 + sp.phase) * sp.drift, sp.baseY + pulse * 4);
      sp.gfx.scale.set(0.88 + pulse * 0.18);
      sp.gfx.alpha = 0.38 + pulse * 0.18;
    }

    // Animate Drifting Valley Mist Ribbons
    for (const m of this.mistClouds) {
      m.gfx.x = m.baseX + Math.sin(this.elapsed * m.speed + m.phase) * m.ampX;
      m.gfx.y = m.baseY + Math.cos(this.elapsed * m.speed * 0.7 + m.phase) * 10;
      m.gfx.alpha = 0.72 + Math.sin(this.elapsed * 0.5 + m.phase) * 0.24;
    }

    // Animate Rising Hearth Chimney / Bronze Cauldron Incense Smoke
    for (const sm of this.smokePuffs) {
      sm.age = (sm.age + dt) % sm.maxAge;
      const p = sm.age / sm.maxAge;
      sm.gfx.position.set(
        sm.originX + p * sm.driftX + Math.sin(p * Math.PI * 2.5) * 9,
        sm.originY - p * 115
      );
      sm.gfx.scale.set(0.45 + p * 1.55);
      sm.gfx.alpha = Math.sin(p * Math.PI) * 0.58;
    }

    // Animate Live 6-Frame Flying White Cranes + Synchronized Ground Shadows
    const cFrames = this.assets.craneFrames;
    if (cFrames.length > 0) {
      for (const cr of this.skyCranes) {
        cr.x += cr.vx * dt;
        cr.y += cr.vy * dt + Math.sin(this.elapsed * 1.6 + cr.animPhase) * 8 * dt;
        if (cr.x > this.regionCfg.worldW + 180 || cr.y < -140) {
          cr.x = -160;
          cr.y = 260 + Math.random() * 580;
        }
        const fIdx = Math.floor(this.elapsed * 7.5 + cr.animPhase * 3) % cFrames.length;
        cr.sp.texture = cFrames[fIdx];
        cr.sp.position.set(cr.x, cr.y);
        cr.shadow.position.set(cr.x - 44, cr.y + 92);
        const wingStretch = 0.85 + Math.sin(this.elapsed * 7.5 + cr.animPhase * 3) * 0.16;
        cr.shadow.scale.set(wingStretch, 0.9);
      }
    }

    // Animate Fluttering Colorful Butterflies & Glowing Spirit Fireflies
    for (const bf of this.butterflies) {
      const t = this.elapsed * bf.speed + bf.phase;
      const bx = bf.anchorX + Math.sin(t) * bf.radX;
      const by = bf.anchorY + Math.sin(t * 2) * bf.radY;
      bf.wrap.position.set(bx, by);
      const flap = 0.28 + Math.abs(Math.sin(this.elapsed * 16 + bf.phase)) * 0.85;
      bf.wingL.scale.set(flap, 1);
      bf.wingR.scale.set(flap, 1);
      bf.wrap.rotation = Math.cos(t) * 0.25;
    }
    for (const ff of this.fireflies) {
      const t = this.elapsed * ff.speed + ff.phase;
      ff.gfx.position.set(ff.baseX + Math.sin(t) * 28, ff.baseY + Math.cos(t * 1.3) * 20);
      ff.gfx.alpha = 0.25 + (Math.sin(this.elapsed * 3.1 + ff.phase) * 0.5 + 0.5) * 0.72;
    }

    // Animate Teleportation Array rotation
    if (this.teleportOuterRing && this.teleportInnerRing && this.teleportArrayNode) {
      this.teleportOuterRing.rotation = this.elapsed * 0.45;
      this.teleportInnerRing.rotation = -this.elapsed * 0.72;
      this.teleportArrayNode.alpha = 0.84 + Math.sin(this.elapsed * 2.6) * 0.14;
    }

    // Animate Ancient Spirit-Gathering Arrays (Tụ Linh Trận Cổ / Đài Sen Bạch Liên / Tiên Trì)
    for (const sa of this.spiritArrays) {
      sa.outer.rotation = this.elapsed * 0.34 + sa.phase;
      sa.inner.rotation = -this.elapsed * 0.56 + sa.phase;
      sa.wrap.alpha = 0.78 + Math.sin(this.elapsed * 2.2 + sa.phase) * 0.18;
    }

    // Animate Mysterious Seed aura
    if (this.seedAura) {
      const s = 0.92 + Math.sin(this.elapsed * 3.1) * 0.12;
      this.seedAura.scale.set(s);
      this.seedAura.alpha = 0.72 + Math.sin(this.elapsed * 3.1) * 0.25;
    }

    // Animate NPC gentle breathing
    for (const n of this.npcs) {
      const br = 1 + Math.sin(this.elapsed * 2.1 + n.phase) * 0.018;
      n.sp.scale.set(n.baseScale, n.baseScale * br);
    }

    // Animate Lantern warm glow flicker
    for (const l of this.lanterns) {
      l.gfx.alpha = 0.72 + Math.sin(this.elapsed * 3.8 + l.phase) * 0.22;
    }

    // Animate Gatherable Nodes & cooldown respawn timers
    for (const g of this.gatherNodes) {
      if (g.cooldown > 0) {
        g.cooldown = Math.max(0, g.cooldown - dt);
        g.node.alpha = 0.28;
        g.orb.scale.set(0.5);
        g.label.text = `${Math.ceil(g.cooldown)}s`;
      } else {
        g.node.alpha = 1.0;
        const bob = Math.sin(this.elapsed * 3.2 + g.def.x * 0.01) * 3.5;
        g.orb.y = bob;
        g.orb.scale.set(0.95 + Math.sin(this.elapsed * 4 + g.def.y * 0.01) * 0.12);
        g.label.text = bi(g.def.name);
      }
    }

    // Animate Swimming Koi Fish along Thanh Khê stream
    const path = this.regionCfg.koiPath;
    if (path && path.length >= 2) {
      for (const k of this.koiList) {
        k.progress = (k.progress + k.speed * dt) % 1;
        const scaled = k.progress * (path.length - 1);
        const idx = Math.min(path.length - 2, Math.floor(scaled));
        const frac = scaled - idx;
        const p0 = path[idx];
        const p1 = path[idx + 1];
        const x = p0.x + (p1.x - p0.x) * frac + Math.sin(this.elapsed * 2.2 + k.phase) * k.lateral;
        const y = p0.y + (p1.y - p0.y) * frac;
        k.gfx.position.set(x, y);
        k.gfx.rotation = Math.atan2(p1.y - p0.y, p1.x - p0.x) + Math.sin(this.elapsed * 5 + k.phase) * 0.15;
      }
    }

    // Collectible floating Spirit Qi Orbs (respawn strictly on walkable paths)
    for (const orb of this.qiOrbs) {
      orb.y = orb.baseY + Math.sin(this.elapsed * 2.8 + orb.phase) * 5;
      orb.gfx.position.set(orb.x, orb.y);
      if (Math.hypot(this.playerX - orb.x, this.playerY - orb.y) < 46) {
        this.onQiPickup?.(orb.value);
        const next = this.randomWalkablePoint();
        orb.x = next.x;
        orb.baseY = next.y;
        orb.y = next.y;
      }
    }

    // Mid-plane drifting peach petals / bamboo leaves
    for (const p of this.petals) {
      p.gfx.x += (p.vx + Math.sin(this.elapsed * 1.4 + p.phase) * 12) * dt;
      p.gfx.y += p.vy * dt;
      p.gfx.rotation += p.rotSpeed * dt;
      if (p.gfx.x > this.regionCfg.worldW + 20) p.gfx.x = -20;
      if (p.gfx.y > this.regionCfg.worldH + 20) {
        p.gfx.y = -20;
        p.gfx.x = Math.random() * this.regionCfg.worldW;
      }
    }

    // Foreground parallax petals (screen-space, offset faster than world camera for 2.5D depth!)
    const wrapW = Math.max(1200, screenW + 120);
    const wrapH = Math.max(600, screenH + 120);
    for (const fp of this.fgPetals) {
      fp.baseX += (fp.vx + Math.sin(this.elapsed * 1.6 + fp.phase) * 16) * dt;
      fp.baseY += fp.vy * dt;
      const sx = (((fp.baseX - this.camX * zoom * fp.depth) % wrapW) + wrapW) % wrapW - 60;
      const sy = (((fp.baseY - this.camY * zoom * fp.depth) % wrapH) + wrapH) % wrapH - 60;
      fp.gfx.position.set(sx, sy);
      fp.gfx.rotation += fp.rotSpeed * dt;
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        pt.gfx.destroy();
        this.particles.splice(i, 1);
        continue;
      }
      pt.gfx.x += pt.vx * dt;
      pt.gfx.y += pt.vy * dt;
      pt.gfx.alpha = pt.life / pt.maxLife;
    }

    // Floating words
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.life -= dt;
      if (f.life <= 0) {
        f.txt.destroy();
        this.floats.splice(i, 1);
        continue;
      }
      f.txt.y += f.vy * dt;
      f.txt.alpha = Math.min(1, (f.life / f.maxLife) * 1.6);
    }

    // Highlight nearest landmark ring
    const nearby = this.getNearbyInteractable();
    for (const m of this.landmarkMarkers) {
      const isNear = nearby?.id === m.def.id;
      const sc = isNear ? 1.14 + Math.sin(this.elapsed * 6) * 0.08 : 1.0;
      m.ring.scale.set(sc);
      m.ring.alpha = isNear ? 0.95 : 0.45;
    }

    // Emit HUD state at ~15Hz
    this.hudTick += dt;
    if (this.hudTick >= 0.065) {
      this.hudTick = 0;
      const gatherReadyMap: Record<string, boolean> = {};
      for (const g of this.gatherNodes) {
        gatherReadyMap[g.def.id] = g.cooldown <= 0;
      }
      const kit = this.getActiveSkillKit();
      const enemies: MinimapEnemyDot[] = [];
      let activeBoss: ActiveBossHud | null = null;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        enemies.push({ x: e.x, y: e.y, isBoss: e.def.isBoss, hostile: e.def.hostile });
        if (e.def.isBoss && Math.hypot(e.x - this.playerX, e.y - this.playerY) < 420) {
          activeBoss = {
            id: e.def.id,
            name: bi(e.def.name),
            title: e.def.title ? bi(e.def.title) : '',
            hp: Math.ceil(e.hp),
            maxHp: e.maxHp,
          };
        }
      }
      this.onHud?.({
        regionId: this.regionCfg.id,
        x: this.playerX,
        y: this.playerY,
        worldW: this.regionCfg.worldW,
        worldH: this.regionCfg.worldH,
        zone: this.getCurrentZone(),
        nearby,
        nearbyCooldownSec: nearby && nearby.kind === 'gather' ? this.getGatherCooldown(nearby.id) : 0,
        meditating: this.meditating,
        dashCooldownRatio: this.dashCooldown / this.dashMaxCd,
        interactables: this.regionCfg.interactables,
        gatherReadyMap,
        hp: Math.ceil(this.heroHp),
        maxHp: this.heroMaxHp,
        attackCdRatio: this.attackCooldown / Math.max(0.05, kit.basicCooldown * this.cdMult),
        artCdRatio: this.artCooldown / Math.max(0.1, kit.artCooldown * this.cdMult),
        artCdSec: Math.ceil(this.artCooldown),
        buffActive: this.heroBuffTimer > 0,
        dodgeCounterActive: this.dodgeCounterTimer > 0,
        ultCdRatio: this.ultCooldown / Math.max(0.1, kit.ultCooldown * this.cdMult),
        ultCdSec: Math.ceil(this.ultCooldown),
        enemies,
        activeBoss,
        activeTower: this.towerFloor
          ? {
              floor: this.towerFloor.floor,
              name: bi(this.towerFloor.name),
              remaining: this.enemies.filter((e) => e.alive).length,
              total: this.towerTotalEnemies,
              timeLeftSec: Math.ceil(this.towerTimeLeft),
            }
          : null,
      });
    }
  }

  /** Returns true when the hero is physically standing inside this region's Ancient Teleportation Array sanctuary. */
  isNearTeleportArray(): boolean {
    if (this.towerFloor) return false;
    const tp = this.regionCfg.teleportPos;
    return Math.hypot(this.playerX - tp.x, this.playerY - tp.y) <= 175;
  }

  /** Lock the 2.5D Qi Compass Arrow onto this region's Ancient Teleportation Array with a luminous jade pulse! */
  guideToTeleportArray(durationSec = 30): void {
    const tp = this.regionCfg.teleportPos;
    this.manualGuideTarget = { x: tp.x, y: tp.y, color: 0x5cf5cb, timer: durationSec };
    this.guidePulseTimer = 3.2;
  }

  /** Set active Quest Guidance spec for the 2.5D Qi Compass Arrow orbiting the hero. */
  setQuestGuide(spec: QuestGuideSpec | null): void {
    this.questGuideSpec = spec;
  }

  /** Trigger a radiant golden-jade pulse on the 2.5D Qi Compass Arrow when tapping the Quest Tracker. */
  pulseQuestGuide(): void {
    this.guidePulseTimer = 2.4;
  }

  private resolveQuestWorldTarget(): { x: number; y: number; color: number } | null {
    // Inside Trial Tower, always guide smoothly toward the nearest living Tower enemy!
    if (this.towerFloor) {
      const alive = this.enemies.find((e) => e.alive);
      if (alive) return { x: alive.x, y: alive.y, color: 0xffd268 };
      return null;
    }

    // Active manual waypoint (e.g., guiding hero to this region's Cổ Trận Truyền Tống!)
    if (this.manualGuideTarget && this.manualGuideTarget.timer > 0) {
      return {
        x: this.manualGuideTarget.x,
        y: this.manualGuideTarget.y,
        color: this.manualGuideTarget.color,
      };
    }

    const spec = this.questGuideSpec;
    if (!spec) return null;

    // 1. If quest belongs to another region, guide hero straight to this region's Cổ Trận Truyền Tống!
    if (spec.regionId && spec.regionId !== this.regionCfg.id) {
      const portal = this.regionCfg.interactables.find((it) => it.id.startsWith('truyen_tong_'));
      if (portal) return { x: portal.x, y: portal.y, color: 0x62f5d4 };
    }

    // 2. Boss target
    if (spec.preferBoss) {
      const boss = this.enemies.find((e) => e.alive && e.def.isBoss);
      if (boss) return { x: boss.x, y: boss.y, color: 0xffc857 };
    }

    // 3. Explicit interactable IDs (nearest matching)
    if (spec.interactIds && spec.interactIds.length > 0) {
      let best: InteractableDef | null = null;
      let bestD = Infinity;
      for (const it of this.regionCfg.interactables) {
        if (!spec.interactIds.includes(it.id)) continue;
        const d = Math.hypot(it.x - this.playerX, it.y - this.playerY);
        if (d < bestD) {
          bestD = d;
          best = it;
        }
      }
      if (best) return { x: best.x, y: best.y, color: 0xffe484 };
    }

    // 4. Nearest living enemy
    if (spec.preferEnemy) {
      let bestE: CombatEnemy | null = null;
      let bestD = Infinity;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        const d = Math.hypot(e.x - this.playerX, e.y - this.playerY);
        if (d < bestD) {
          bestD = d;
          bestE = e;
        }
      }
      if (bestE) return { x: bestE.x, y: bestE.y, color: 0xffd268 };
    }

    // 5. Nearest ready gather node (or any gather node)
    if (spec.preferGather) {
      let bestReady: InteractableDef | null = null;
      let bestReadyD = Infinity;
      let bestAny: InteractableDef | null = null;
      let bestAnyD = Infinity;
      for (const it of this.regionCfg.interactables) {
        if (it.kind !== 'gather') continue;
        const d = Math.hypot(it.x - this.playerX, it.y - this.playerY);
        if (d < bestAnyD) {
          bestAnyD = d;
          bestAny = it;
        }
        if (this.getGatherCooldown(it.id) <= 0 && d < bestReadyD) {
          bestReadyD = d;
          bestReady = it;
        }
      }
      const chosen = bestReady || bestAny;
      if (chosen) return { x: chosen.x, y: chosen.y, color: 0x76f5c2 };
    }

    return null;
  }

  private updateQuestCompass(dt: number, teleporting: boolean): void {
    if (this.guidePulseTimer > 0) {
      this.guidePulseTimer = Math.max(0, this.guidePulseTimer - dt);
    }
    if (this.manualGuideTarget) {
      this.manualGuideTarget.timer -= dt;
      const dManual = Math.hypot(this.manualGuideTarget.x - this.playerX, this.manualGuideTarget.y - this.playerY);
      if (this.manualGuideTarget.timer <= 0 || dManual < 110) {
        this.manualGuideTarget = null;
      }
    }
    const g = this.guideArrowGfx;
    g.clear();
    if (teleporting || (!this.questGuideSpec && !this.manualGuideTarget && !this.towerFloor)) {
      g.visible = false;
      return;
    }
    const target = this.resolveQuestWorldTarget();
    if (!target) {
      g.visible = false;
      return;
    }

    const dx = target.x - this.playerX;
    const dy = target.y - this.playerY;
    const dist = Math.hypot(dx, dy);
    if (dist < 88) {
      g.visible = false;
      return;
    }

    g.visible = true;
    const ang = Math.atan2(dy, dx);
    const pulse = this.guidePulseTimer > 0 ? 1 + Math.sin(this.elapsed * 14) * 0.22 : 1;
    const bob = Math.sin(this.elapsed * 4.6) * 4.5;
    const orbitR = 56 + bob;
    const cx = Math.cos(ang) * orbitR;
    const cy = -8 + Math.sin(ang) * orbitR * 0.64;

    // Soft jade-gold compass ring under hero feet
    const ringAlpha = this.guidePulseTimer > 0 ? 0.52 : 0.22;
    g.ellipse(0, -4, 46 * pulse, 27 * pulse)
      .stroke({ color: target.color, width: this.guidePulseTimer > 0 ? 2.4 : 1.4, alpha: ringAlpha });

    // Forward-pointing hand-styled Xianxia Qi Pointer Chevron
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const sz = 13.5 * pulse;
    const tipX = cx + cos * sz;
    const tipY = cy + sin * sz * 0.72;
    const leftX = cx + Math.cos(ang + 2.38) * (sz * 0.85);
    const leftY = cy + Math.sin(ang + 2.38) * (sz * 0.85) * 0.72;
    const notchX = cx - cos * (sz * 0.34);
    const notchY = cy - sin * (sz * 0.34) * 0.72;
    const rightX = cx + Math.cos(ang - 2.38) * (sz * 0.85);
    const rightY = cy + Math.sin(ang - 2.38) * (sz * 0.85) * 0.72;

    // Outer luminous glow behind arrow
    g.circle(cx, cy, 11 * pulse).fill({ color: target.color, alpha: this.guidePulseTimer > 0 ? 0.36 : 0.18 });
    // Crisp golden-jade chevron body with warm dark-wood ink border (Studio Ghibli match!)
    g.poly([tipX, tipY, leftX, leftY, notchX, notchY, rightX, rightY], true)
      .fill({ color: target.color, alpha: 0.94 })
      .stroke({ color: 0x3b1f0b, width: 1.8, alpha: 0.92 });
    // Tiny radiant white-gold core dot
    g.circle(cx + cos * 2.5, cy + sin * 2.5 * 0.72, 2.6).fill({ color: 0xfffbe0, alpha: 0.95 });
  }
}
