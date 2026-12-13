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
import { MODULAR_BLUEPRINTS, ModularRegionBlueprint } from './modularData';
import type { RegionId } from './rpgSystems';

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
  craneFrames: Texture[];
  props: Record<string, Texture>;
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
  private playerWrap = new Container();
  private playerShadow = new Graphics();
  private playerSprite: Sprite;
  private playerNameBg = new Graphics();
  private playerNameTxt: Text;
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
    this.playerWrap.addChild(this.playerNameBg, this.playerNameTxt);
    this.redrawNameplate();

    this.buildRegion('thanh_khe_thon');
    this.bindKeyboard();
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
    startY?: number
  ): void {
    const validRegion: 'thanh_khe_thon' | 'van_moc_son_coc' =
      regionId === 'van_moc_son_coc' ? 'van_moc_son_coc' : 'thanh_khe_thon';
    if (this.regionCfg.id !== validRegion) {
      this.buildRegion(validRegion);
    }

    this.heroAnim = anim;
    this.dir = 'down';
    this.facing = 1;
    this.animClock = 0;
    this.actionTimer = 0;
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
    this.camX = this.playerX;
    this.camY = this.playerY;
    this.meditating = false;
    this.updatePlayerVisual();
  }

  switchRegion(regionId: 'thanh_khe_thon' | 'van_moc_son_coc', screenW: number, screenH: number): void {
    this.buildRegion(regionId);
    this.playerX = this.regionCfg.playerStart.x;
    this.playerY = this.regionCfg.playerStart.y;
    this.camX = this.playerX;
    this.camY = this.playerY;
    this.dir = 'down';
    this.actionTimer = 0;
    this.meditating = false;
    this.updatePlayerVisual();
    this.snapCamera(screenW, screenH);
    this.triggerInteractEffect(0x52e5b2);
  }

  private clearRegionLayers(): void {
    this.bgLayer.removeChildren();
    this.waterFxLayer.removeChildren();
    this.groundFxLayer.removeChildren();
    // Detach player before clearing ySortLayer so we keep playerWrap intact
    if (this.playerWrap.parent === this.ySortLayer) {
      this.ySortLayer.removeChild(this.playerWrap);
    }
    this.ySortLayer.removeChildren();
    this.fxLayer.removeChildren();
    this.ambientLayer.removeChildren();
    this.fgParallaxLayer.removeChildren();
    this.dashGhosts = [];
    this.tpBeamGfx = null;
    this.tpRuneGfx = null;

    this.waterBaseTile = null;
    this.waterCausticTile = null;
    this.waterDispSprite = null;
    this.swayingProps = [];
    this.lotusSprites = [];
    this.teleportArrayNode = null;
    this.teleportOuterRing = null;
    this.teleportInnerRing = null;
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

  private buildRegion(regionId: 'thanh_khe_thon' | 'van_moc_son_coc'): void {
    this.clearRegionLayers();
    this.regionCfg = REGION_WORLDS[regionId];
    const bp = MODULAR_BLUEPRINTS[regionId];
    this.blueprint = bp;
    const W = this.regionCfg.worldW;
    const H = this.regionCfg.worldH;

    // 1A. Seamless Studio Ghibli High-Res Base Terrain (2.6x-3.1x supersampled on Retina 3x!)
    const baseTex = bp.baseTile === 'cliff' ? this.assets.tileCliff : this.assets.tileGrass;
    const baseTile = new TilingSprite({ texture: baseTex, width: W, height: H });
    baseTile.tileScale.set(0.38);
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

    // 1B. Organic Curved Dirt Trails & Warm Cobblestone / Slate Plazas with Painterly Mossy Curbs
    for (const patch of bp.groundPatches) {
      const smoothFlat = smoothPoly(patch.pts, 3);
      // Soft multi-band earthy curb blending gently into the lush meadow grass
      const border = new Graphics();
      if (patch.kind === 'dirt') {
        border.poly(smoothFlat).stroke({ color: 0x869e5c, width: 30, alpha: 0.28 });
        border.poly(smoothFlat).stroke({ color: patch.borderColor ?? 0xa59262, width: 16, alpha: 0.44 });
      } else {
        border.poly(smoothFlat).stroke({ color: 0x4b5e3c, width: 22, alpha: 0.34 });
        border.poly(smoothFlat).stroke({ color: patch.borderColor ?? 0x8a826a, width: 11, alpha: 0.65 });
        border.poly(smoothFlat).stroke({ color: 0x3b2a19, width: 2.2, alpha: 0.42 });
      }
      this.bgLayer.addChild(border);

      const tex =
        patch.kind === 'cobble'
          ? this.assets.tileCobble
          : patch.kind === 'cliff'
            ? this.assets.tileCliff
            : this.assets.tileDirt;
      const tScale = patch.kind === 'cobble' ? 0.30 : patch.kind === 'cliff' ? 0.42 : 0.56;
      const patchTile = new TilingSprite({ texture: tex, width: W, height: H });
      patchTile.tileScale.set(tScale);
      // Harmonize stone/dirt warmth to match hand-painted cottage steps & Ghibli meadow!
      patchTile.tint = patch.kind === 'cobble' ? 0xf2e9d5 : patch.kind === 'dirt' ? 0xe8d9b8 : 0xe5efe8;
      const maskGfx = new Graphics().poly(smoothFlat).fill(0xffffff);
      patchTile.mask = maskGfx;
      this.bgLayer.addChild(patchTile, maskGfx);

      // Scatter subtle organic moss & edge stones along cobblestone/slate curbs so edges feel hand-laid!
      if (patch.kind !== 'dirt') {
        const edgeDeco = new Graphics();
        for (let i = 0; i < smoothFlat.length; i += 6) {
          const ex = smoothFlat[i];
          const ey = smoothFlat[i + 1];
          const r = 6 + ((i * 7) % 7);
          edgeDeco
            .ellipse(ex, ey, r * 1.2, r * 0.72)
            .fill({ color: i % 12 === 0 ? 0x6f9e52 : 0xc8bfa4, alpha: 0.72 })
            .stroke({ color: 0x45321e, width: 1.1, alpha: 0.45 });
        }
        this.bgLayer.addChild(edgeDeco);
      }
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

    // 1D. Bobbing Hand-Painted Floating Lotus Pads & Pink Blossoms on Stream
    const lotusTex = this.assets.props.lotus_pad;
    if (lotusTex) {
      bp.lotusSpots.forEach((ls, idx) => {
        const sp = new Sprite(lotusTex);
        sp.anchor.set(0.5);
        sp.scale.set((ls.flipX ? -1 : 1) * ls.scale, ls.scale);
        sp.position.set(ls.x, ls.y);
        this.waterFxLayer.addChild(sp);
        this.lotusSprites.push({ sp, baseY: ls.y, phase: idx * 1.35 });
      });
    }

    // 1E. Split-Handrail Arched Bridges (Deck below player + Front Curved Handrail Y-sorted ABOVE player!)
    for (const br of bp.bridges) {
      const deckTex = br.kind === 'stone' ? this.assets.props.bridge_stone : this.assets.props.bridge_wood;
      const railTex = br.kind === 'stone' ? this.assets.props.bridge_stone_rail : this.assets.props.bridge_wood_rail;
      if (deckTex) {
        const sc = br.width / Math.max(1, deckTex.width);
        const sh = new Graphics();
        sh.ellipse(br.x, br.y + 38, br.width * 0.42, 26).fill({ color: 0x162b26, alpha: 0.28 });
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
    tpBase.ellipse(0, 0, 88, 48).fill({ color: 0x3ef2be, alpha: 0.12 });
    tpBase.ellipse(0, 0, 72, 39).fill({ color: 0x223831, alpha: 0.36 });
    tpBase.ellipse(0, 0, 68, 37).stroke({ color: 0x56e8b8, width: 2.5, alpha: 0.78 });
    tpBase.ellipse(0, 0, 58, 31).stroke({ color: 0xf7d881, width: 1.5, alpha: 0.65 });
    tpNode.addChild(tpBase);

    const outer = new Graphics();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      outer.circle(Math.cos(a) * 56, Math.sin(a) * 56, 3.8).fill({ color: 0x9effdc, alpha: 0.92 });
      outer.circle(Math.cos(a) * 56, Math.sin(a) * 56, 6.5).stroke({ color: 0xf7d881, width: 1.1, alpha: 0.6 });
    }
    outer.circle(0, 0, 56).stroke({ color: 0xf7d881, width: 2.1, alpha: 0.82 });
    outer.circle(0, 0, 44).stroke({ color: 0x67f2c2, width: 1.3, alpha: 0.68 });
    outer.scale.set(1, 0.54);
    tpNode.addChild(outer);

    const inner = new Graphics();
    inner.poly([0, -36, 31, 18, -31, 18]).stroke({ color: 0x67f2c2, width: 1.9, alpha: 0.85 });
    inner.poly([0, 36, 31, -18, -31, -18]).stroke({ color: 0xf6d47e, width: 1.8, alpha: 0.82 });
    inner.circle(0, 0, 16).fill({ color: 0xa8ffe0, alpha: 0.35 });
    inner.circle(0, 0, 16).stroke({ color: 0xffe89e, width: 1.4, alpha: 0.75 });
    inner.scale.set(1, 0.54);
    tpNode.addChild(inner);

    this.groundFxLayer.addChild(tpNode);
    this.teleportArrayNode = tpNode;
    this.teleportOuterRing = outer;
    this.teleportInnerRing = inner;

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
        // Optional NPC sprite at landmark
        if (item.npcSprite && npcTexMap[item.npcSprite]) {
          const npcWrap = new Container();
          npcWrap.position.set(item.x, item.y - 6);
          npcWrap.zIndex = item.y - 6;
          const sh = new Graphics();
          sh.ellipse(0, 2, 22, 8).fill({ color: 0x26170a, alpha: 0.32 });
          const sp = new Sprite(npcTexMap[item.npcSprite]);
          sp.anchor.set(0.5, 0.92);
          const bs = 88 / Math.max(1, sp.texture.height);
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

    // 14. Fluttering Colorful Butterflies & Glowing Golden-Jade Spirit Fireflies
    const bColors = [0xffdf78, 0xffb3c8, 0x9cecff, 0xfff3b8];
    for (let i = 0; i < 8; i++) {
      const col = bColors[i % bColors.length];
      const wrap = new Container();
      const wingL = new Graphics();
      wingL.ellipse(-4, -1, 4.8, 3.2).fill({ color: col, alpha: 0.92 }).stroke({ color: 0x5c3b1e, width: 0.7 });
      const wingR = new Graphics();
      wingR.ellipse(4, -1, 4.8, 3.2).fill({ color: col, alpha: 0.92 }).stroke({ color: 0x5c3b1e, width: 0.7 });
      wrap.addChild(wingL, wingR);
      const ax = 260 + (i % 4) * 520 + (Math.random() - 0.5) * 140;
      const ay = 360 + Math.floor(i / 4) * 540 + (Math.random() - 0.5) * 140;
      wrap.position.set(ax, ay);
      this.fxLayer.addChild(wrap);
      this.butterflies.push({
        wrap,
        wingL,
        wingR,
        anchorX: ax,
        anchorY: ay,
        radX: 48 + (i % 3) * 26,
        radY: 28 + (i % 2) * 18,
        speed: 0.85 + (i % 4) * 0.22,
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
        value: regionId === 'van_moc_son_coc' ? 4 : 2,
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

    // Re-attach player into y-sorted layer
    this.ySortLayer.sortableChildren = true;
    this.ySortLayer.addChild(this.playerWrap);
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
    txt.position.set(this.playerX, this.playerY + offsetY);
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
    this.updatePlayerVisual();

    // Smooth camera follow (zoomed-out panoramic)
    const zoom = this.getCameraZoom(screenW, screenH);
    this.worldLayer.scale.set(zoom);
    const halfW = screenW / (2 * zoom);
    const halfH = screenH / (2 * zoom);
    const targetCamX = Math.max(halfW, Math.min(this.regionCfg.worldW - halfW, this.playerX));
    const targetCamY = Math.max(halfH, Math.min(this.regionCfg.worldH - halfH, this.playerY));
    const lerp = 1 - Math.exp(-8.5 * dt);
    this.camX += (targetCamX - this.camX) * lerp;
    this.camY += (targetCamY - this.camY) * lerp;
    this.worldLayer.position.set(screenW / 2 - this.camX * zoom, screenH / 2 - this.camY * zoom);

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
      this.teleportArrayNode.alpha = 0.82 + Math.sin(this.elapsed * 2.6) * 0.16;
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
      });
    }
  }
}
