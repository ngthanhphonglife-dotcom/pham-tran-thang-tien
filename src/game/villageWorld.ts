import { Container, Graphics, Rectangle, Sprite, Text, TextStyle, Texture } from 'pixi.js';
import { BiText, bi } from './data';
import {
  COLLIDERS,
  INTERACTABLES,
  InteractableDef,
  PLAYER_START,
  WORLD_H,
  WORLD_W,
  ZONES,
  ZoneDef,
  getZoneAt,
} from './villageData';
import { createPaintedVillageGround } from './terrainPainter';

export const WORLD_ZOOM = 0.75;

export interface VillageHudState {
  x: number;
  y: number;
  zone: ZoneDef;
  nearby: InteractableDef | null;
  meditating: boolean;
  dashCooldownRatio: number;
}

export interface VillageAssetPack {
  seedPot: Texture | null;
  bldgHome: Texture;
  bldgYquan: Texture;
  bldgTraquan: Texture;
  bldgStall: Texture;
  propBridge: Texture;
  propPeachTree: Texture;
  propBamboo: Texture;
  propSwordStele: Texture;
  propLantern: Texture;
  npcDuocSu: Texture;
  npcTraChu: Texture;
  npcChuSap: Texture;
}

export interface CharacterAnimSet {
  down: Texture[];
  side: Texture[];
  up: Texture[];
  meditate: Texture[];
  dash?: Texture[];
  interact?: Texture[];
}

export function slice24FrameAtlas(atlas: Texture, cols = 6, rows = 4): CharacterAnimSet {
  const fw = Math.floor(atlas.width / cols);
  const fh = Math.floor(atlas.height / rows);
  const makeRow = (r: number): Texture[] => {
    const out: Texture[] = [];
    for (let c = 0; c < cols; c++) {
      out.push(
        new Texture({
          source: atlas.source,
          frame: new Rectangle(c * fw, r * fh, fw, fh),
        })
      );
    }
    return out;
  };
  return {
    down: makeRow(0),
    side: makeRow(1),
    up: makeRow(2),
    meditate: makeRow(3),
  };
}

interface DustParticle {
  gfx: Graphics;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface GhostTrail {
  sp: Sprite;
  life: number;
  maxLife: number;
}

interface WorldFloat {
  txt: Text;
  vy: number;
  life: number;
}

interface SwayProp {
  node: Container;
  phase: number;
  amp: number;
}

interface AmbientMote {
  gfx: Graphics;
  vx: number;
  vy: number;
  phase: number;
  rotSpeed: number;
}

interface MistBand {
  gfx: Graphics;
  speed: number;
  baseAlpha: number;
  phase: number;
}

interface CloudShadow {
  gfx: Graphics;
  vx: number;
  vy: number;
}

interface KoiFish {
  node: Container;
  tail: Graphics;
  baseX: number;
  baseY: number;
  phase: number;
  speed: number;
  rangeY: number;
}

interface WaterRipple {
  gfx: Graphics;
  age: number;
  maxAge: number;
}

interface Butterfly {
  node: Container;
  wingL: Graphics;
  wingR: Graphics;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  phase: number;
  speed: number;
}

interface SmokeEmitter {
  x: number;
  y: number;
  color: number;
  rate: number;
  timer: number;
  spreadX: number;
  riseSpeed: number;
  maxSize: number;
}

interface SmokePuff {
  gfx: Graphics;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
}

interface LanternGlow {
  gfx: Graphics;
  phase: number;
  baseAlpha: number;
}

interface SoaringBird {
  node: Container;
  wingL: Graphics;
  wingR: Graphics;
  shadow: Graphics;
  vx: number;
  vy: number;
  phase: number;
}

type FacingDir = 'down' | 'up' | 'side';

export class VillageWorld {
  public readonly root = new Container();
  private readonly groundLayer = new Container();
  private readonly waterLifeLayer = new Container();
  private readonly shadowLayer = new Container();
  private readonly entityLayer = new Container();
  private readonly fxLayer = new Container();
  private readonly atmoLayer = new Container();
  private readonly fgParallaxLayer = new Container();

  private readonly playerWrap = new Container();
  private readonly playerShadow = new Graphics();
  private readonly meditateRuneRing = new Container();
  private readonly playerSprite: Sprite;
  private readonly playerNameLabel: Text;

  private activeAnim: CharacterAnimSet | null = null;
  private fallbackTexture: Texture;
  private facingDir: FacingDir = 'down';
  private sideSign = 1;
  private animFrameFloat = 0;

  private waterShimmers: Graphics[] = [];
  private lotusNodes: Array<{ node: Container; phase: number; baseY: number }> = [];
  private koiList: KoiFish[] = [];
  private ripples: WaterRipple[] = [];
  private rippleTimer = 0;

  private cloudShadows: CloudShadow[] = [];
  private butterflies: Butterfly[] = [];
  private smokeEmitters: SmokeEmitter[] = [];
  private smokePuffs: SmokePuff[] = [];
  private lanternGlows: LanternGlow[] = [];
  private birds: SoaringBird[] = [];

  private beacons = new Map<string, Graphics>();
  private localizedLabels: Array<{ node: Text; text: BiText; prefix?: string }> = [];
  private swayProps: SwayProp[] = [];
  private breathNpcs: Array<{ sp: Sprite; baseScale: number; phase: number }> = [];
  private dust: DustParticle[] = [];
  private ghosts: GhostTrail[] = [];
  private floats: WorldFloat[] = [];
  private ambientMotes: AmbientMote[] = [];
  private fgMotes: AmbientMote[] = [];
  private mistBands: MistBand[] = [];
  private sunBeamLayer = new Graphics();

  private px = PLAYER_START.x;
  private py = PLAYER_START.y;
  private camX = 0;
  private camY = 0;
  private inputX = 0;
  private inputY = 0;
  private dustTimer = 0;
  private ghostTimer = 0;
  private meditateOrbTimer = 0;
  private elapsed = 0;

  private meditating = false;
  private meditateTick = 0;

  private dashTimer = 0;
  private dashCooldown = 0;
  private dashDirX = 1;
  private dashDirY = 0;
  private readonly DASH_DURATION = 0.26;
  private readonly DASH_COOLDOWN = 1.9;

  private nearby: InteractableDef | null = null;
  private currentZone: ZoneDef = ZONES[0];

  private onMeditateQi?: (amount: number) => void;
  private onHudUpdate?: (state: VillageHudState) => void;

  constructor(initialTexture: Texture, assets: VillageAssetPack) {
    this.root.visible = false;
    this.root.scale.set(WORLD_ZOOM);
    this.fallbackTexture = initialTexture;
    this.entityLayer.sortableChildren = true;

    this.root.addChild(this.groundLayer);
    this.root.addChild(this.waterLifeLayer);
    this.root.addChild(this.shadowLayer);
    this.root.addChild(this.entityLayer);
    this.root.addChild(this.fxLayer);
    this.root.addChild(this.atmoLayer);
    this.root.addChild(this.fgParallaxLayer);

    this.buildGround(assets);
    this.buildPropsAndNpcs(assets);
    this.buildLivingEcosystem();
    this.buildAtmosphere();

    // Player assembly
    this.playerShadow.ellipse(0, 2, 24, 9).fill({ color: 0x2c2015, alpha: 0.34 });
    this.playerWrap.addChild(this.playerShadow);

    // Sacred rotating golden-jade cultivation rune ring for Thiền Định
    this.buildMeditationRuneRing();
    this.meditateRuneRing.visible = false;
    this.playerWrap.addChild(this.meditateRuneRing);

    this.playerSprite = new Sprite(initialTexture);
    this.playerSprite.anchor.set(0.5, 0.94);
    const scale = 104 / initialTexture.height;
    this.playerSprite.scale.set(scale);
    this.playerWrap.addChild(this.playerSprite);

    this.playerNameLabel = new Text({
      text: 'Diệp Vân Sinh',
      style: new TextStyle({
        fontFamily: 'Nunito, sans-serif',
        fontSize: 13,
        fontWeight: '800',
        fill: 0xfffaf0,
        stroke: { color: 0x462d1c, width: 3.5 },
      }),
    });
    this.playerNameLabel.anchor.set(0.5, 1);
    this.playerNameLabel.y = -106;
    this.playerWrap.addChild(this.playerNameLabel);

    this.playerWrap.position.set(this.px, this.py);
    this.playerWrap.zIndex = this.py;
    this.entityLayer.addChild(this.playerWrap);
  }

  private buildMeditationRuneRing(): void {
    const outer = new Graphics();
    outer.circle(0, 0, 52).stroke({ color: 0xf7d278, width: 2.5, alpha: 0.85 });
    outer.circle(0, 0, 42).stroke({ color: 0x7fd4a8, width: 1.8, alpha: 0.72 });
    // 8 sacred compass ticks around the ring
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      outer
        .moveTo(Math.cos(a) * 42, Math.sin(a) * 42)
        .lineTo(Math.cos(a) * 52, Math.sin(a) * 52)
        .stroke({ color: 0xfff2c2, width: 2, alpha: 0.9 });
    }
    outer.circle(0, 0, 36).fill({ color: 0x8be0b5, alpha: 0.16 });
    this.meditateRuneRing.addChild(outer);
    // Perspective squash into 2.5D ground plane
    this.meditateRuneRing.scale.set(1, 0.36);
  }

  setCallbacks(
    onHudUpdate: (state: VillageHudState) => void,
    onMeditateQi: (amount: number) => void
  ): void {
    this.onHudUpdate = onHudUpdate;
    this.onMeditateQi = onMeditateQi;
  }

  setPlayer(
    texture: Texture,
    animSet: CharacterAnimSet | null,
    daoHieu: string,
    startX?: number,
    startY?: number
  ): void {
    this.fallbackTexture = texture;
    this.activeAnim = animSet;
    this.facingDir = 'down';
    this.sideSign = 1;
    this.animFrameFloat = 0;

    const tex = animSet ? animSet.down[0] : texture;
    this.playerSprite.texture = tex;
    const targetH = animSet ? 108 : 104;
    const baseScale = targetH / tex.height;
    this.playerSprite.scale.set(baseScale, baseScale);
    this.playerNameLabel.text = daoHieu;

    if (typeof startX === 'number' && typeof startY === 'number') {
      this.px = Math.max(80, Math.min(WORLD_W - 80, startX));
      this.py = Math.max(110, Math.min(WORLD_H - 80, startY));
    } else {
      this.px = PLAYER_START.x;
      this.py = PLAYER_START.y;
    }
    this.playerWrap.position.set(this.px, this.py);
    this.playerWrap.zIndex = this.py;
    this.meditating = false;
    this.meditateRuneRing.visible = false;
    this.currentZone = getZoneAt(this.px, this.py);
  }

  setInput(vx: number, vy: number): void {
    this.inputX = vx;
    this.inputY = vy;
    if (Math.hypot(vx, vy) > 0.15 && this.meditating) {
      this.setMeditating(false);
    }
  }

  setMeditating(active: boolean): void {
    this.meditating = active;
    this.meditateRuneRing.visible = active;
    this.meditateTick = 0;
  }

  toggleMeditating(): boolean {
    this.setMeditating(!this.meditating);
    return this.meditating;
  }

  triggerDash(): boolean {
    if (this.dashCooldown > 0) return false;
    this.setMeditating(false);
    const mag = Math.hypot(this.inputX, this.inputY);
    if (mag > 0.15) {
      this.dashDirX = this.inputX / mag;
      this.dashDirY = this.inputY / mag;
    } else {
      this.dashDirX = this.facingDir === 'side' ? this.sideSign : 0;
      this.dashDirY = this.facingDir === 'up' ? -1 : this.facingDir === 'down' ? 1 : 0;
    }
    this.dashTimer = this.DASH_DURATION;
    this.dashCooldown = this.DASH_COOLDOWN;
    this.ghostTimer = 0;
    this.spawnBurstDust(this.px, this.py, 10, 0x9de0be);
    this.spawnWindRibbon(this.px, this.py - 38, Math.atan2(this.dashDirY, this.dashDirX));
    return true;
  }

  teleportToHome(): void {
    this.setMeditating(false);
    this.px = PLAYER_START.x;
    this.py = PLAYER_START.y;
    this.playerWrap.position.set(this.px, this.py);
    this.playerWrap.zIndex = this.py;
    this.spawnBurstDust(this.px, this.py, 10, 0xf6cf73);
  }

  getPosition(): { x: number; y: number } {
    return { x: Math.round(this.px), y: Math.round(this.py) };
  }

  getNearbyInteractable(): InteractableDef | null {
    return this.nearby;
  }

  spawnWorldFloat(text: string, color = 0xfff3c4, offsetY = -114): void {
    const txt = new Text({
      text,
      style: new TextStyle({
        fontFamily: 'Nunito, sans-serif',
        fontSize: 16,
        fontWeight: '800',
        fill: color,
        stroke: { color: 0x462d1c, width: 4 },
      }),
    });
    txt.anchor.set(0.5);
    txt.x = this.px;
    txt.y = this.py + offsetY;
    this.fxLayer.addChild(txt);
    this.floats.push({ txt, vy: -38, life: 1.2 });
  }

  refreshLanguage(): void {
    for (const item of this.localizedLabels) {
      item.node.text = `${item.prefix ?? ''}${bi(item.text)}`;
    }
  }

  triggerInteractEffect(accentColor = 0xf7d278): void {
    this.spawnBurstDust(this.px, this.py - 32, 12, accentColor);
    this.spawnWindRibbon(this.px, this.py - 36, -Math.PI * 0.5);
  }

  snapCamera(screenW: number, screenH: number): void {
    const targetX = this.px * WORLD_ZOOM - screenW * 0.5;
    const targetY = this.py * WORLD_ZOOM - screenH * 0.5;
    this.camX = this.clampCam(targetX, WORLD_W * WORLD_ZOOM - screenW);
    this.camY = this.clampCam(targetY, WORLD_H * WORLD_ZOOM - screenH);
    this.root.position.set(-this.camX, -this.camY);
  }

  update(dt: number, screenW: number, screenH: number): void {
    if (!this.root.visible) return;
    this.elapsed += dt;

    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);

    let moveX = 0;
    let moveY = 0;
    let speedRatio = 0;
    const baseSpeed = 245;

    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      moveX = this.dashDirX * baseSpeed * 2.8 * dt;
      moveY = this.dashDirY * baseSpeed * 2.8 * dt;
      speedRatio = 1.8;
      this.dustTimer += dt;
      this.ghostTimer += dt;
      if (this.dustTimer > 0.03) {
        this.dustTimer = 0;
        this.spawnBurstDust(this.px, this.py, 2, 0x9de0be);
      }
      if (this.ghostTimer > 0.042) {
        this.ghostTimer = 0;
        this.spawnAfterimage();
      }
    } else if (!this.meditating) {
      const mag = Math.hypot(this.inputX, this.inputY);
      if (mag > 0.08) {
        const clamped = Math.min(1, mag);
        speedRatio = clamped;
        moveX = (this.inputX / mag) * clamped * baseSpeed * dt;
        moveY = (this.inputY / mag) * clamped * baseSpeed * dt;
      }
    }

    const moving = Math.hypot(moveX, moveY) > 0.2;
    if (moving) {
      if (Math.abs(moveY) > Math.abs(moveX) * 1.15) {
        this.facingDir = moveY > 0 ? 'down' : 'up';
      } else {
        this.facingDir = 'side';
        if (Math.abs(moveX) > 0.1) {
          this.sideSign = moveX > 0 ? 1 : -1;
        }
      }
      this.tryMove(moveX, moveY);
      this.dustTimer += dt;
      if (this.dustTimer > 0.2 && this.dashTimer <= 0) {
        this.dustTimer = 0;
        this.spawnBurstDust(this.px, this.py + 2, 1, 0xe8d5b0);
      }
    }

    // 2. Character animation & meditation rune rotation
    this.updatePlayerAnimation(dt, moving, speedRatio);
    this.playerWrap.position.set(this.px, this.py);
    this.playerWrap.zIndex = this.py;

    // 3. Smooth wide-angle (0.75x) camera follow + foreground parallax depth
    const targetCamX = this.clampCam(this.px * WORLD_ZOOM - screenW * 0.5, WORLD_W * WORLD_ZOOM - screenW);
    const targetCamY = this.clampCam(this.py * WORLD_ZOOM - screenH * 0.5, WORLD_H * WORLD_ZOOM - screenH);
    const lerp = Math.min(1, dt * 8.5);
    this.camX += (targetCamX - this.camX) * lerp;
    this.camY += (targetCamY - this.camY) * lerp;
    this.root.position.set(-Math.round(this.camX), -Math.round(this.camY));
    this.fgParallaxLayer.position.set(-Math.round(this.camX * 0.12), -Math.round(this.camY * 0.12));

    // 4. Living Water: shimmers, swimming Koi, bobbing lotus, expanding ripples
    for (let i = 0; i < this.waterShimmers.length; i++) {
      const s = this.waterShimmers[i];
      s.y += 22 * dt;
      if (s.y > WORLD_H - 40) s.y = 40;
      const sway = Math.sin(s.y * 0.006) * 20;
      s.x = 1002 + (i % 4) * 24 + sway;
      s.alpha = 0.25 + Math.sin(this.elapsed * 2.6 + i) * 0.18;
    }

    for (const ln of this.lotusNodes) {
      ln.node.y = ln.baseY + Math.sin(this.elapsed * 1.8 + ln.phase) * 2.2;
      ln.node.rotation = Math.sin(this.elapsed * 1.1 + ln.phase) * 0.06;
    }

    for (const koi of this.koiList) {
      const t = this.elapsed * koi.speed + koi.phase;
      const ny = koi.baseY + Math.sin(t) * koi.rangeY;
      const nx = koi.baseX + Math.sin(ny * 0.006) * 20 + Math.cos(t * 1.7) * 14;
      const dx = nx - koi.node.x;
      const dy = ny - koi.node.y;
      koi.node.x = nx;
      koi.node.y = ny;
      if (Math.hypot(dx, dy) > 0.01) {
        koi.node.rotation = Math.atan2(dy, dx);
      }
      koi.tail.rotation = Math.sin(this.elapsed * 9 + koi.phase) * 0.35;
    }

    this.rippleTimer += dt;
    if (this.rippleTimer > 0.55) {
      this.rippleTimer = 0;
      const ry = 120 + Math.random() * (WORLD_H - 240);
      const rx = 1040 + Math.sin(ry * 0.006) * 20 + (Math.random() - 0.5) * 65;
      const rg = new Graphics();
      rg.ellipse(0, 0, 8, 4).stroke({ color: 0xeefbff, width: 1.5, alpha: 0.7 });
      rg.position.set(rx, ry);
      this.waterLifeLayer.addChild(rg);
      this.ripples.push({ gfx: rg, age: 0, maxAge: 1.5 });
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.age += dt;
      if (rp.age >= rp.maxAge) {
        rp.gfx.destroy();
        this.ripples.splice(i, 1);
        continue;
      }
      const p = rp.age / rp.maxAge;
      rp.gfx.scale.set(1 + p * 3.0);
      rp.gfx.alpha = (1 - p) * 0.65;
    }

    // 5. Overhead Cloud Shadows drifting across the village floor
    for (const cs of this.cloudShadows) {
      cs.gfx.x += cs.vx * dt;
      cs.gfx.y += cs.vy * dt;
      if (cs.gfx.x > WORLD_W + 320) cs.gfx.x = -320;
      if (cs.gfx.y > WORLD_H + 220) cs.gfx.y = -220;
    }

    // 6. Swaying bamboo/trees, breathing NPCs, flickering lantern halos
    for (const sp of this.swayProps) {
      sp.node.rotation = Math.sin(this.elapsed * 1.55 + sp.phase) * sp.amp;
    }

    for (const n of this.breathNpcs) {
      const breathe = 1 + Math.sin(this.elapsed * 2.2 + n.phase) * 0.025;
      n.sp.scale.set(n.baseScale, n.baseScale * breathe);
    }

    for (const lg of this.lanternGlows) {
      const flicker = Math.sin(this.elapsed * 5.2 + lg.phase) * 0.06 + Math.sin(this.elapsed * 8.7 + lg.phase) * 0.03;
      lg.gfx.alpha = lg.baseAlpha + flicker;
      const sc = 1 + flicker * 0.9;
      lg.gfx.scale.set(sc);
    }

    // 7. Fluttering Butterflies
    for (const bf of this.butterflies) {
      const t = this.elapsed * bf.speed + bf.phase;
      const nx = bf.cx + Math.sin(t) * bf.rx;
      const ny = bf.cy + Math.sin(t * 2) * bf.ry;
      bf.node.rotation = Math.atan2(ny - bf.node.y, nx - bf.node.x) * 0.25;
      bf.node.position.set(nx, ny);
      const flap = 0.25 + Math.abs(Math.sin(this.elapsed * 14 + bf.phase)) * 0.85;
      bf.wingL.scale.x = flap;
      bf.wingR.scale.x = flap;
    }

    // 8. Soaring Village Birds + moving ground shadows
    for (const b of this.birds) {
      b.node.x += b.vx * dt;
      b.node.y += b.vy * dt;
      if (b.node.x > WORLD_W + 140) {
        b.node.x = -120;
        b.node.y = 140 + Math.random() * 900;
      }
      const flap = Math.sin(this.elapsed * 7.5 + b.phase) * 0.48;
      b.wingL.rotation = flap;
      b.wingR.rotation = -flap;
      b.shadow.position.set(b.node.x + 28, b.node.y + 115);
    }

    // 9. Chimney smoke, Alchemy steam, Tea steam, Spirit Seed sparkles
    for (const em of this.smokeEmitters) {
      em.timer += dt;
      if (em.timer >= em.rate) {
        em.timer = 0;
        const sg = new Graphics();
        sg.circle(0, 0, em.maxSize).fill({ color: em.color, alpha: 0.65 });
        sg.position.set(em.x + (Math.random() - 0.5) * em.spreadX, em.y);
        this.fxLayer.addChild(sg);
        this.smokePuffs.push({
          gfx: sg,
          vx: 8 + (Math.random() - 0.5) * 14,
          vy: -em.riseSpeed - Math.random() * 10,
          life: 2.2,
          maxLife: 2.2,
          startScale: 0.35,
          endScale: 1.55,
        });
      }
    }
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const p = this.smokePuffs[i];
      p.life -= dt;
      if (p.life <= 0) {
        p.gfx.destroy();
        this.smokePuffs.splice(i, 1);
        continue;
      }
      const prog = 1 - p.life / p.maxLife;
      p.gfx.x += p.vx * dt;
      p.gfx.y += p.vy * dt;
      p.gfx.scale.set(p.startScale + (p.endScale - p.startScale) * prog);
      p.gfx.alpha = Math.sin(prog * Math.PI) * 0.45;
    }

    // 10. Atmospheric mist & sun rays pulse
    for (const mb of this.mistBands) {
      mb.gfx.x += mb.speed * dt;
      if (mb.gfx.x > WORLD_W + 340) mb.gfx.x = -340;
      mb.gfx.alpha = mb.baseAlpha + Math.sin(this.elapsed * 0.7 + mb.phase) * 0.045;
    }
    this.sunBeamLayer.alpha = 0.75 + Math.sin(this.elapsed * 0.6) * 0.25;

    // 11. Nearest interactable beacon check
    let closest: InteractableDef | null = null;
    let bestDist = Infinity;
    for (const item of INTERACTABLES) {
      const d = Math.hypot(this.px - item.x, this.py - item.y);
      const beacon = this.beacons.get(item.id);
      if (beacon) {
        const active = d <= item.radius;
        const pulse = 1 + Math.sin(this.elapsed * 3.5) * 0.14;
        beacon.scale.set(active ? pulse * 1.18 : pulse * 0.9);
        beacon.alpha = active ? 0.95 : 0.45;
      }
      if (d <= item.radius && d < bestDist) {
        bestDist = d;
        closest = item;
      }
    }
    this.nearby = closest;
    this.currentZone = getZoneAt(this.px, this.py);

    // 12. Drifting mid & foreground petals/fireflies
    for (const m of this.ambientMotes) {
      m.gfx.x += (m.vx + Math.sin(this.elapsed * 1.2 + m.phase) * 10) * dt;
      m.gfx.y += m.vy * dt;
      m.gfx.rotation += m.rotSpeed * dt;
      if (m.gfx.x > WORLD_W) m.gfx.x = 0;
      if (m.gfx.x < 0) m.gfx.x = WORLD_W;
      if (m.gfx.y > WORLD_H) m.gfx.y = 0;
      if (m.gfx.y < 0) m.gfx.y = WORLD_H;
    }
    for (const m of this.fgMotes) {
      m.gfx.x += (m.vx + Math.sin(this.elapsed * 1.1 + m.phase) * 14) * dt;
      m.gfx.y += m.vy * dt;
      m.gfx.rotation += m.rotSpeed * dt;
      if (m.gfx.x > WORLD_W + 200) m.gfx.x = -100;
      if (m.gfx.y > WORLD_H + 200) m.gfx.y = -100;
      if (m.gfx.y < -120) m.gfx.y = WORLD_H + 120;
    }

    // Dust, ghosts, floats
    for (let i = this.dust.length - 1; i >= 0; i--) {
      const p = this.dust[i];
      p.life -= dt;
      if (p.life <= 0) {
        p.gfx.destroy();
        this.dust.splice(i, 1);
        continue;
      }
      p.gfx.x += p.vx * dt;
      p.gfx.y += p.vy * dt;
      p.gfx.alpha = (p.life / p.maxLife) * 0.85;
      p.gfx.scale.set(1 + (1 - p.life / p.maxLife) * 0.5);
    }

    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const g = this.ghosts[i];
      g.life -= dt;
      if (g.life <= 0) {
        g.sp.destroy();
        this.ghosts.splice(i, 1);
        continue;
      }
      g.sp.alpha = (g.life / g.maxLife) * 0.56;
    }

    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.life -= dt;
      if (f.life <= 0) {
        f.txt.destroy();
        this.floats.splice(i, 1);
        continue;
      }
      f.txt.y += f.vy * dt;
      f.txt.alpha = Math.min(1, f.life * 1.5);
    }

    this.onHudUpdate?.({
      x: this.px,
      y: this.py,
      zone: this.currentZone,
      nearby: this.nearby,
      meditating: this.meditating,
      dashCooldownRatio: this.dashCooldown / this.DASH_COOLDOWN,
    });
  }

  private updatePlayerAnimation(dt: number, moving: boolean, speedRatio: number): void {
    const targetH = this.activeAnim ? 108 : 104;
    let flipX = 1;

    if (this.meditating) {
      // Rotate sacred rune circle smoothly
      this.meditateRuneRing.children[0].rotation += dt * 0.9;
      this.meditateRuneRing.alpha = 0.72 + Math.sin(this.elapsed * 3.2) * 0.22;

      // Spiraling golden qi sparks rising around meditating character
      this.meditateOrbTimer += dt;
      if (this.meditateOrbTimer > 0.16) {
        this.meditateOrbTimer = 0;
        const angle = this.elapsed * 3.8;
        this.spawnBurstDust(
          this.px + Math.cos(angle) * 34,
          this.py - 10 + Math.sin(angle) * 10,
          1,
          Math.random() > 0.4 ? 0xf7d278 : 0x8be6bd
        );
      }

      this.meditateTick += dt;
      if (this.meditateTick >= 1.4) {
        this.meditateTick = 0;
        this.onMeditateQi?.(2);
      }
    }

    if (this.activeAnim) {
      if (this.meditating) {
        this.animFrameFloat = (this.animFrameFloat + dt * 5.4) % this.activeAnim.meditate.length;
        this.playerSprite.texture = this.activeAnim.meditate[Math.floor(this.animFrameFloat)];
        this.playerSprite.y = -3 + Math.sin(this.elapsed * 2.6) * 2.6;
        this.playerSprite.rotation = 0;
      } else {
        const frames =
          this.facingDir === 'up'
            ? this.activeAnim.up
            : this.facingDir === 'down'
              ? this.activeAnim.down
              : this.activeAnim.side;
        if (this.facingDir === 'side') flipX = this.sideSign;
        if (moving) {
          const fps = this.dashTimer > 0 ? 19 : 7 + speedRatio * 5.5;
          this.animFrameFloat = (this.animFrameFloat + dt * fps) % frames.length;
          this.playerSprite.texture = frames[Math.floor(this.animFrameFloat)];
          this.playerSprite.y =
            this.dashTimer > 0
              ? -7
              : -Math.abs(Math.sin(this.animFrameFloat * Math.PI * 0.5)) * 2.8;
          this.playerSprite.rotation = this.dashTimer > 0 ? this.sideSign * 0.15 : 0;
        } else {
          this.animFrameFloat = 0;
          this.playerSprite.texture = frames[0];
          this.playerSprite.y = Math.sin(this.elapsed * 2.3) * 1.6;
          this.playerSprite.rotation = 0;
        }
      }
    } else {
      this.playerSprite.texture = this.fallbackTexture;
      flipX = this.sideSign;
      if (this.meditating) {
        this.playerSprite.y = -4 + Math.sin(this.elapsed * 2.6) * 2.8;
        this.playerSprite.rotation = 0;
      } else if (moving) {
        this.animFrameFloat += dt * (this.dashTimer > 0 ? 18 : 8 + speedRatio * 5);
        this.playerSprite.y = -Math.abs(Math.sin(this.animFrameFloat)) * 6.2;
        this.playerSprite.rotation =
          this.dashTimer > 0 ? this.sideSign * 0.15 : Math.sin(this.animFrameFloat) * 0.045;
      } else {
        this.playerSprite.y = Math.sin(this.elapsed * 2.3) * 1.8;
        this.playerSprite.rotation = 0;
      }
    }

    const baseScale = targetH / this.playerSprite.texture.height;
    const breatheY = !moving && !this.meditating ? 1 + Math.sin(this.elapsed * 2.4) * 0.018 : 1;
    const squashX = moving && this.dashTimer > 0 ? 1.07 : 1;
    this.playerSprite.scale.set(baseScale * flipX * squashX, baseScale * breatheY);
  }

  private spawnAfterimage(): void {
    const sp = new Sprite(this.playerSprite.texture);
    sp.anchor.set(0.5, 0.94);
    sp.scale.set(this.playerSprite.scale.x, this.playerSprite.scale.y);
    sp.rotation = this.playerSprite.rotation;
    sp.tint = 0x9cf0cc;
    sp.alpha = 0.56;
    sp.position.set(this.px, this.py + this.playerSprite.y);
    sp.zIndex = this.py - 1;
    this.entityLayer.addChild(sp);
    this.ghosts.push({ sp, life: 0.28, maxLife: 0.28 });
  }

  private spawnWindRibbon(x: number, y: number, angle: number): void {
    const g = new Graphics();
    g.arc(0, 0, 38, -0.7, 0.7).stroke({ color: 0xb7f7dc, width: 4, alpha: 0.9 });
    g.arc(-10, 0, 26, -0.6, 0.6).stroke({ color: 0xfff3c4, width: 2.5, alpha: 0.8 });
    g.position.set(x, y);
    g.rotation = angle;
    this.fxLayer.addChild(g);
    this.dust.push({
      gfx: g,
      vx: Math.cos(angle) * 90,
      vy: Math.sin(angle) * 90,
      life: 0.26,
      maxLife: 0.26,
    });
  }

  private clampCam(val: number, maxVal: number): number {
    if (maxVal <= 0) return maxVal * 0.5;
    return Math.max(0, Math.min(maxVal, val));
  }

  private tryMove(dx: number, dy: number): void {
    const r = 20;
    const nextX = Math.max(60, Math.min(WORLD_W - 60, this.px + dx));
    if (!this.collides(nextX, this.py, r)) this.px = nextX;
    const nextY = Math.max(95, Math.min(WORLD_H - 60, this.py + dy));
    if (!this.collides(this.px, nextY, r)) this.py = nextY;
  }

  private collides(x: number, y: number, r: number): boolean {
    for (const c of COLLIDERS) {
      if (x + r > c.x && x - r < c.x + c.w && y + r > c.y && y - r < c.y + c.h) {
        return true;
      }
    }
    return false;
  }

  private spawnBurstDust(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const g = new Graphics();
      g.circle(0, 0, 3 + Math.random() * 3.5).fill({ color, alpha: 0.88 });
      g.x = x + (Math.random() - 0.5) * 18;
      g.y = y + (Math.random() - 0.5) * 8;
      this.fxLayer.addChild(g);
      this.dust.push({
        gfx: g,
        vx: (Math.random() - 0.5) * 36,
        vy: -16 - Math.random() * 26,
        life: 0.5 + Math.random() * 0.25,
        maxLife: 0.75,
      });
    }
  }

  private buildGround(assets: VillageAssetPack): void {
    // Rich hand-painted watercolor terrain texture
    const paintedTex = createPaintedVillageGround();
    const groundSp = new Sprite(paintedTex);
    groundSp.width = WORLD_W;
    groundSp.height = WORLD_H;
    this.groundLayer.addChild(groundSp);

    // Fishing pier at Bờ Suối
    const pier = new Graphics();
    pier.roundRect(885, 795, 108, 66, 8).fill(0xa97648).stroke({ color: 0x462d1c, width: 3 });
    for (let py = 808; py <= 848; py += 14) {
      pier.moveTo(889, py).lineTo(989, py).stroke({ color: 0x7d5330, width: 2 });
    }
    this.groundLayer.addChild(pier);

    // Swimming Koi Fish beneath water surface
    const koiColors = [0xf26c42, 0xfff5e4, 0xf29f38, 0xe85a3a, 0xfff2cf];
    for (let i = 0; i < 6; i++) {
      const node = new Container();
      const col = koiColors[i % koiColors.length];
      const body = new Graphics();
      body.ellipse(0, 0, 11, 4.5).fill({ color: col, alpha: 0.82 });
      body.circle(5, 0, 2.5).fill({ color: 0xfffaf0, alpha: 0.7 });
      const tail = new Graphics();
      tail.poly([-9, 0, -17, -5, -17, 5]).fill({ color: col, alpha: 0.72 });
      node.addChild(tail, body);
      const by = 220 + i * 240;
      node.position.set(1040, by);
      this.waterLifeLayer.addChild(node);
      this.koiList.push({
        node,
        tail,
        baseX: 1040,
        baseY: by,
        phase: i * 1.4,
        speed: 0.38 + (i % 3) * 0.14,
        rangeY: 55 + (i % 2) * 35,
      });
    }

    // Animated water shimmer ribbons
    for (let i = 0; i < 18; i++) {
      const sh = new Graphics();
      sh.roundRect(0, 0, 3, 28 + (i % 3) * 16, 2).fill({ color: 0xeefbff, alpha: 0.55 });
      sh.x = 1002 + (i % 4) * 24;
      sh.y = 40 + i * 86;
      this.waterLifeLayer.addChild(sh);
      this.waterShimmers.push(sh);
    }

    // Bobbing Lotus pads & blossoms
    const lotuses = [
      [1018, 220], [1068, 310], [1028, 710], [1072, 860], [1012, 950], [1062, 1340], [1020, 1460],
    ];
    for (const [lx, ly] of lotuses) {
      const ln = new Container();
      const g = new Graphics();
      g.circle(0, 0, 17).fill(0x569662).stroke({ color: 0x355c3d, width: 1.5 });
      g.circle(4, -3, 6).fill(0xf7acb4);
      g.circle(4, -3, 2.5).fill(0xffe79c);
      ln.addChild(g);
      ln.position.set(lx, ly);
      this.waterLifeLayer.addChild(ln);
      this.lotusNodes.push({ node: ln, phase: lx * 0.1, baseY: ly });
    }

    // Hand-drawn arched wooden bridges placed cleanly over the stream
    for (const by of [522, 1122]) {
      const br = new Sprite(assets.propBridge);
      br.anchor.set(0.5, 0.56);
      br.scale.set(236 / assets.propBridge.width);
      br.position.set(1040, by);
      this.waterLifeLayer.addChild(br);
    }

    // Zone name plaques
    for (const z of ZONES) {
      const lbl = new Text({
        text: `${z.icon} ${bi(z.shortName)}`,
        style: new TextStyle({
          fontFamily: 'Lora, Georgia, serif',
          fontSize: 16,
          fontWeight: '700',
          fill: 0x5c3e27,
          stroke: { color: 0xfbf3df, width: 4 },
        }),
      });
      lbl.anchor.set(0.5);
      lbl.alpha = 0.82;
      lbl.x = z.x + z.w * 0.5;
      lbl.y = z.id === 'bo_suoi' ? 680 : z.y + 44;
      this.groundLayer.addChild(lbl);
      this.localizedLabels.push({ node: lbl, text: z.shortName, prefix: `${z.icon} ` });
    }
  }

  private buildPropsAndNpcs(assets: VillageAssetPack): void {
    // 1. Sân Nhà: Cottage + rising warm kitchen smoke + Hạt Giống Kỳ Lạ pot
    this.addSpriteBuilding(assets.bldgHome, 355, 368, 305, 'Nhà Nhỏ Thanh Khê');
    this.smokeEmitters.push({
      x: 410,
      y: 195,
      color: 0xfff8ea,
      rate: 0.45,
      timer: 0,
      spreadX: 12,
      riseSpeed: 24,
      maxSize: 13,
    });
    if (assets.seedPot) {
      const potWrap = new Container();
      const potShadow = new Graphics();
      potShadow.ellipse(0, 2, 26, 9).fill({ color: 0x2c2015, alpha: 0.3 });
      const glow = new Graphics();
      glow.circle(0, -30, 42).fill({ color: 0x9ce2b6, alpha: 0.34 });
      this.lanternGlows.push({ gfx: glow, phase: 0.5, baseAlpha: 0.34 });
      const sp = new Sprite(assets.seedPot);
      sp.anchor.set(0.5, 0.92);
      sp.scale.set(70 / assets.seedPot.height);
      potWrap.addChild(potShadow, glow, sp);
      potWrap.position.set(590, 445);
      potWrap.zIndex = 445;
      this.entityLayer.addChild(potWrap);
      // Rising jade spirit sparkles from Hạt Giống Kỳ Lạ
      this.smokeEmitters.push({
        x: 590,
        y: 415,
        color: 0x9bf5c4,
        rate: 0.38,
        timer: 0,
        spreadX: 28,
        riseSpeed: 28,
        maxSize: 4.5,
      });
    }

    // 2. Y Quán Đầu Làng + Alchemy emerald steam + Lão Dược Sư
    this.addSpriteBuilding(assets.bldgYquan, 1498, 375, 325, 'Y Quán Đầu Làng');
    this.addSpriteNpc(assets.npcDuocSu, 1500, 462, 'Lão Dược Sư');
    this.smokeEmitters.push({
      x: 1580,
      y: 230,
      color: 0xb7f2cf,
      rate: 0.42,
      timer: 0,
      spreadX: 18,
      riseSpeed: 26,
      maxSize: 12,
    });

    // 3. Trà Quán Ven Đường + Tea steam + Trà Chủ
    this.addSpriteBuilding(assets.bldgTraquan, 2055, 362, 295, 'Trà Quán Ven Đường');
    this.addSpriteNpc(assets.npcTraChu, 2050, 452, 'Trà Chủ');
    this.smokeEmitters.push({
      x: 2020,
      y: 315,
      color: 0xfffaf0,
      rate: 0.48,
      timer: 0,
      spreadX: 14,
      riseSpeed: 22,
      maxSize: 8,
    });

    // 4. Sương Lam Phường Thị: 3 stalls + Chủ Sạp
    this.addSpriteBuilding(assets.bldgStall, 275, 1052, 210, 'Sạp Linh Dược');
    this.addSpriteBuilding(assets.bldgStall, 485, 1052, 210, 'Sạp Pháp Khí');
    this.addSpriteBuilding(assets.bldgStall, 695, 1052, 210, 'Sạp Trà & Phù');
    this.addSpriteNpc(assets.npcChuSap, 470, 1126, 'Chủ Sạp Sương Lam');

    // 5. Rừng Trúc: Sword Stele + glowing jade wisps + swaying bamboo
    this.addSpriteProp(assets.propSwordStele, 1860, 1135, 138, '⚔️ Bia Kiếm Ý', false);
    this.smokeEmitters.push({
      x: 1860,
      y: 1065,
      color: 0x9cf5dc,
      rate: 0.35,
      timer: 0,
      spreadX: 30,
      riseSpeed: 32,
      maxSize: 4,
    });

    const bambooSpots = [
      [1310, 880], [1390, 940], [1320, 1040], [1350, 1260], [1460, 1360],
      [1610, 900], [1720, 860], [2020, 880], [2160, 930], [2230, 1050],
      [2190, 1230], [2060, 1360], [1940, 1430], [1740, 1410], [1570, 1440],
      [2260, 1390], [1640, 1250], [2040, 1150],
    ];
    for (const [bx, by] of bambooSpots) {
      this.addSpriteProp(assets.propBamboo, bx, by, 148 + (bx % 3) * 16, undefined, true);
    }

    const trees = [
      [145, 255], [745, 260], [145, 625], [780, 640],
      [1275, 255], [1780, 265], [2255, 285], [2245, 645],
      [135, 1345], [810, 1380], [885, 250], [890, 1345],
    ];
    for (const [tx, ty] of trees) {
      this.addSpriteProp(assets.propPeachTree, tx, ty, 178 + (tx % 2) * 18, undefined, true);
    }

    const lanterns = [
      [515, 488], [910, 470], [1170, 470], [1335, 488],
      [910, 1070], [1170, 1070], [1740, 1090], [360, 1088],
    ];
    for (const [lx, ly] of lanterns) {
      this.addLantern(assets.propLantern, lx, ly);
    }

    // Interactable beacons
    for (const item of INTERACTABLES) {
      const ring = new Graphics();
      ring.ellipse(0, 0, 32, 12).stroke({ color: 0xf7d278, width: 3 });
      ring.ellipse(0, 0, 22, 8).fill({ color: 0xf7d278, alpha: 0.22 });
      ring.position.set(item.x, item.y + 8);
      this.groundLayer.addChild(ring);
      this.beacons.set(item.id, ring);
    }
  }

  private buildLivingEcosystem(): void {
    // 1. Overhead Cloud Shadows drifting across the village floor
    for (let i = 0; i < 4; i++) {
      const g = new Graphics();
      const cw = 320 + i * 90;
      g.ellipse(0, 0, cw * 0.5, cw * 0.24).fill({ color: 0x2a3b2c, alpha: 0.085 });
      g.ellipse(cw * 0.22, 18, cw * 0.34, cw * 0.18).fill({ color: 0x2a3b2c, alpha: 0.06 });
      g.position.set(i * 620, 220 + i * 320);
      this.shadowLayer.addChild(g);
      this.cloudShadows.push({ gfx: g, vx: 14 + i * 3, vy: 5 + i * 1.2 });
    }

    // 2. Fluttering Butterflies near gardens & peach trees
    const bfSpots = [
      [630, 430, 0xf7d278],
      [260, 610, 0xf7a8b8],
      [1380, 520, 0xa8e8c8],
      [1950, 510, 0xf7d278],
      [780, 1250, 0xf7a8b8],
      [1720, 1180, 0xb8e6ff],
    ];
    for (const [cx, cy, col] of bfSpots) {
      const node = new Container();
      const wingL = new Graphics();
      wingL.ellipse(-4, 0, 5, 3.5).fill({ color: col, alpha: 0.9 }).stroke({ color: 0x462d1c, width: 1 });
      const wingR = new Graphics();
      wingR.ellipse(4, 0, 5, 3.5).fill({ color: col, alpha: 0.9 }).stroke({ color: 0x462d1c, width: 1 });
      node.addChild(wingL, wingR);
      node.position.set(cx, cy);
      this.fxLayer.addChild(node);
      this.butterflies.push({
        node,
        wingL,
        wingR,
        cx,
        cy,
        rx: 48 + Math.random() * 28,
        ry: 24 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        speed: 0.75 + Math.random() * 0.35,
      });
    }

    // 3. Soaring White Village Birds + moving ground shadows
    for (let i = 0; i < 3; i++) {
      const node = new Container();
      const wingL = new Graphics();
      wingL.poly([0, 0, -14, -7, -6, 3]).fill({ color: 0xfffaf0, alpha: 0.92 }).stroke({ color: 0x462d1c, width: 1.2 });
      const wingR = new Graphics();
      wingR.poly([0, 0, 14, -7, 6, 3]).fill({ color: 0xfffaf0, alpha: 0.92 }).stroke({ color: 0x462d1c, width: 1.2 });
      node.addChild(wingL, wingR);
      node.position.set(i * 750, 260 + i * 280);
      this.atmoLayer.addChild(node);

      const shadow = new Graphics();
      shadow.ellipse(0, 0, 14, 5).fill({ color: 0x263527, alpha: 0.16 });
      this.shadowLayer.addChild(shadow);

      this.birds.push({
        node,
        wingL,
        wingR,
        shadow,
        vx: 42 + i * 10,
        vy: -5 + (i % 2) * 10,
        phase: i * 2.1,
      });
    }
  }

  private addSpriteBuilding(tex: Texture, cx: number, baseY: number, targetW: number, signText: string): void {
    const wrap = new Container();
    const sp = new Sprite(tex);
    sp.anchor.set(0.5, 0.9);
    const sc = targetW / tex.width;
    sp.scale.set(sc);
    wrap.addChild(sp);

    const sign = new Text({
      text: signText,
      style: new TextStyle({
        fontFamily: 'Lora, Georgia, serif',
        fontSize: 13,
        fontWeight: '700',
        fill: 0xfff5d6,
        stroke: { color: 0x462d1c, width: 3.5 },
      }),
    });
    sign.anchor.set(0.5, 1);
    sign.y = -(tex.height * sc) * 0.92;
    wrap.addChild(sign);

    wrap.position.set(cx, baseY);
    wrap.zIndex = baseY;
    this.entityLayer.addChild(wrap);
  }

  private addSpriteNpc(tex: Texture, x: number, y: number, name: string): void {
    const wrap = new Container();
    const sh = new Graphics();
    sh.ellipse(0, 2, 22, 8).fill({ color: 0x2c2015, alpha: 0.3 });
    wrap.addChild(sh);

    const sp = new Sprite(tex);
    sp.anchor.set(0.5, 0.94);
    const baseScale = 98 / tex.height;
    sp.scale.set(baseScale);
    wrap.addChild(sp);
    this.breathNpcs.push({ sp, baseScale, phase: Math.random() * Math.PI * 2 });

    const lbl = new Text({
      text: name,
      style: new TextStyle({
        fontFamily: 'Nunito, sans-serif',
        fontSize: 12,
        fontWeight: '800',
        fill: 0xfff3c4,
        stroke: { color: 0x462d1c, width: 3.5 },
      }),
    });
    lbl.anchor.set(0.5, 1);
    lbl.y = -102;
    wrap.addChild(lbl);

    wrap.position.set(x, y);
    wrap.zIndex = y;
    this.entityLayer.addChild(wrap);
  }

  private addSpriteProp(
    tex: Texture,
    x: number,
    y: number,
    targetW: number,
    label?: string,
    sway = false
  ): void {
    const wrap = new Container();
    const sh = new Graphics();
    sh.ellipse(0, 2, targetW * 0.28, 10).fill({ color: 0x2c2015, alpha: 0.24 });
    wrap.addChild(sh);

    const sp = new Sprite(tex);
    sp.anchor.set(0.5, 0.92);
    const sc = targetW / tex.width;
    sp.scale.set(sc);
    wrap.addChild(sp);

    if (label) {
      const lbl = new Text({
        text: label,
        style: new TextStyle({
          fontFamily: 'Lora, Georgia, serif',
          fontSize: 13,
          fontWeight: '700',
          fill: 0xe9fff6,
          stroke: { color: 0x325243, width: 3.5 },
        }),
      });
      lbl.anchor.set(0.5, 1);
      lbl.y = -(tex.height * sc) - 4;
      wrap.addChild(lbl);
    }

    wrap.position.set(x, y);
    wrap.zIndex = y;
    this.entityLayer.addChild(wrap);
    if (sway) {
      this.swayProps.push({ node: wrap, phase: Math.random() * Math.PI * 2, amp: 0.025 });
    }
  }

  private addLantern(tex: Texture, x: number, y: number): void {
    const wrap = new Container();
    const glow = new Graphics();
    glow.circle(0, -48, 40).fill({ color: 0xffd584, alpha: 0.34 });
    glow.circle(0, -48, 22).fill({ color: 0xfff3c4, alpha: 0.28 });
    wrap.addChild(glow);
    this.lanternGlows.push({ gfx: glow, phase: Math.random() * Math.PI * 2, baseAlpha: 0.85 });

    const sp = new Sprite(tex);
    sp.anchor.set(0.5, 0.94);
    sp.scale.set(78 / tex.height);
    wrap.addChild(sp);

    wrap.position.set(x, y);
    wrap.zIndex = y;
    this.entityLayer.addChild(wrap);
  }

  private buildAtmosphere(): void {
    // Soft drifting valley mist bands
    for (let i = 0; i < 7; i++) {
      const g = new Graphics();
      const w = 280 + (i % 3) * 120;
      g.ellipse(0, 0, w * 0.5, 38).fill({ color: 0xfffaf0, alpha: 1 });
      g.x = Math.random() * WORLD_W;
      g.y = 130 + i * 215;
      const baseAlpha = 0.13 + (i % 2) * 0.05;
      g.alpha = baseAlpha;
      this.atmoLayer.addChild(g);
      this.mistBands.push({ gfx: g, speed: 10 + i * 2.2, baseAlpha, phase: i * 1.3 });
    }

    // Warm diagonal golden sunlight shafts
    for (let i = 0; i < 5; i++) {
      const x0 = 240 + i * 480;
      this.sunBeamLayer
        .poly([x0, 0, x0 + 170, 0, x0 - 150, 720, x0 - 310, 720])
        .fill({ color: 0xfff3c4, alpha: 0.075 });
    }
    this.atmoLayer.addChild(this.sunBeamLayer);

    // Mid-depth drifting peach petals & spirit motes
    for (let i = 0; i < 48; i++) {
      const g = new Graphics();
      const isPetal = i % 3 === 0;
      if (isPetal) {
        g.ellipse(0, 0, 5.5, 2.8).fill({ color: 0xf7b0b8, alpha: 0.85 });
      } else {
        g.circle(0, 0, 2.5 + Math.random() * 2.2).fill({
          color: i % 2 === 0 ? 0xf6d57c : 0x93ddb6,
          alpha: 0.78,
        });
      }
      g.x = Math.random() * WORLD_W;
      g.y = Math.random() * WORLD_H;
      this.fxLayer.addChild(g);
      this.ambientMotes.push({
        gfx: g,
        vx: isPetal ? 16 + Math.random() * 12 : (Math.random() - 0.5) * 9,
        vy: isPetal ? 12 + Math.random() * 10 : -9 - Math.random() * 11,
        phase: Math.random() * Math.PI * 2,
        rotSpeed: isPetal ? (Math.random() - 0.5) * 3 : 0,
      });
    }

    // 1.12x Foreground Parallax Bokeh Petals & Golden Sun-Motes (real 3D camera depth!)
    for (let i = 0; i < 20; i++) {
      const g = new Graphics();
      const isPetal = i % 2 === 0;
      if (isPetal) {
        g.ellipse(0, 0, 9.5, 4.8).fill({ color: 0xf9bec5, alpha: 0.45 });
      } else {
        g.circle(0, 0, 5.5 + Math.random() * 4).fill({ color: 0xfff0b8, alpha: 0.34 });
      }
      g.x = Math.random() * WORLD_W;
      g.y = Math.random() * WORLD_H;
      this.fgParallaxLayer.addChild(g);
      this.fgMotes.push({
        gfx: g,
        vx: isPetal ? 24 + Math.random() * 14 : 6,
        vy: isPetal ? 18 + Math.random() * 12 : -12,
        phase: Math.random() * Math.PI * 2,
        rotSpeed: isPetal ? (Math.random() - 0.5) * 2.4 : 0,
      });
    }
  }
}
