import { Container, Graphics, Rectangle, Sprite, Text, TextStyle, Texture } from 'pixi.js';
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
}

export function slice24FrameAtlas(atlas: Texture): CharacterAnimSet {
  const cols = 6;
  const rows = 4;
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
}

interface MistBand {
  gfx: Graphics;
  speed: number;
  baseAlpha: number;
  phase: number;
}

type FacingDir = 'down' | 'up' | 'side';

export class VillageWorld {
  public readonly root = new Container();
  private readonly groundLayer = new Container();
  private readonly entityLayer = new Container();
  private readonly fxLayer = new Container();
  private readonly atmoLayer = new Container();

  private readonly playerWrap = new Container();
  private readonly playerShadow = new Graphics();
  private readonly meditateAura = new Graphics();
  private readonly playerSprite: Sprite;
  private readonly playerNameLabel: Text;

  private activeAnim: CharacterAnimSet | null = null;
  private fallbackTexture: Texture;
  private facingDir: FacingDir = 'down';
  private sideSign = 1; // 1 = right, -1 = left
  private animFrameFloat = 0;

  private waterShimmers: Graphics[] = [];
  private beacons = new Map<string, Graphics>();
  private swayProps: SwayProp[] = [];
  private breathNpcs: Array<{ sp: Sprite; baseScale: number; phase: number }> = [];
  private dust: DustParticle[] = [];
  private ghosts: GhostTrail[] = [];
  private floats: WorldFloat[] = [];
  private ambientMotes: AmbientMote[] = [];
  private mistBands: MistBand[] = [];

  private px = PLAYER_START.x;
  private py = PLAYER_START.y;
  private camX = 0;
  private camY = 0;
  private inputX = 0;
  private inputY = 0;
  private dustTimer = 0;
  private ghostTimer = 0;
  private elapsed = 0;

  private meditating = false;
  private meditateTick = 0;

  private dashTimer = 0;
  private dashCooldown = 0;
  private dashDirX = 1;
  private dashDirY = 0;
  private readonly DASH_DURATION = 0.25;
  private readonly DASH_COOLDOWN = 2.0;

  private nearby: InteractableDef | null = null;
  private currentZone: ZoneDef = ZONES[0];

  private onMeditateQi?: (amount: number) => void;
  private onHudUpdate?: (state: VillageHudState) => void;

  constructor(initialTexture: Texture, assets: VillageAssetPack) {
    this.root.visible = false;
    this.fallbackTexture = initialTexture;
    this.entityLayer.sortableChildren = true;

    this.root.addChild(this.groundLayer);
    this.root.addChild(this.entityLayer);
    this.root.addChild(this.fxLayer);
    this.root.addChild(this.atmoLayer);

    this.buildGround(assets);
    this.buildPropsAndNpcs(assets);
    this.buildAtmosphere();

    // Player assembly
    this.playerShadow.ellipse(0, 2, 24, 9).fill({ color: 0x2c2015, alpha: 0.34 });
    this.playerWrap.addChild(this.playerShadow);

    this.meditateAura.ellipse(0, 0, 44, 15).stroke({ color: 0xf6cf73, width: 3, alpha: 0.85 });
    this.meditateAura.ellipse(0, 0, 32, 11).fill({ color: 0x7bc29c, alpha: 0.32 });
    this.meditateAura.visible = false;
    this.playerWrap.addChild(this.meditateAura);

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
    this.playerNameLabel.y = -104;
    this.playerWrap.addChild(this.playerNameLabel);

    this.playerWrap.position.set(this.px, this.py);
    this.playerWrap.zIndex = this.py;
    this.entityLayer.addChild(this.playerWrap);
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
    const targetH = animSet ? 106 : 102;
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
    this.meditateAura.visible = false;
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
    // Only show geometric aura if the character doesn't have the baked golden lotus meditation frames
    this.meditateAura.visible = active && !this.activeAnim;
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
    this.spawnBurstDust(this.px, this.py, 8, 0x9de0be);
    return true;
  }

  teleportToHome(): void {
    this.setMeditating(false);
    this.px = PLAYER_START.x;
    this.py = PLAYER_START.y;
    this.playerWrap.position.set(this.px, this.py);
    this.playerWrap.zIndex = this.py;
    this.spawnBurstDust(this.px, this.py, 8, 0xf6cf73);
  }

  getPosition(): { x: number; y: number } {
    return { x: Math.round(this.px), y: Math.round(this.py) };
  }

  getNearbyInteractable(): InteractableDef | null {
    return this.nearby;
  }

  spawnWorldFloat(text: string, color = 0xfff3c4, offsetY = -112): void {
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
    this.floats.push({ txt, vy: -36, life: 1.15 });
  }

  snapCamera(screenW: number, screenH: number): void {
    const targetX = this.px - screenW * 0.5;
    const targetY = this.py - screenH * 0.5;
    this.camX = this.clampCam(targetX, WORLD_W - screenW);
    this.camY = this.clampCam(targetY, WORLD_H - screenH);
    this.root.position.set(-this.camX, -this.camY);
  }

  update(dt: number, screenW: number, screenH: number): void {
    if (!this.root.visible) return;
    this.elapsed += dt;

    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);

    let moveX = 0;
    let moveY = 0;
    const baseSpeed = 240;

    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      moveX = this.dashDirX * baseSpeed * 2.75 * dt;
      moveY = this.dashDirY * baseSpeed * 2.75 * dt;
      this.dustTimer += dt;
      this.ghostTimer += dt;
      if (this.dustTimer > 0.035) {
        this.dustTimer = 0;
        this.spawnBurstDust(this.px, this.py, 2, 0x9de0be);
      }
      if (this.ghostTimer > 0.055) {
        this.ghostTimer = 0;
        this.spawnAfterimage();
      }
    } else if (!this.meditating) {
      const mag = Math.hypot(this.inputX, this.inputY);
      if (mag > 0.08) {
        const clamped = Math.min(1, mag);
        moveX = (this.inputX / mag) * clamped * baseSpeed * dt;
        moveY = (this.inputY / mag) * clamped * baseSpeed * dt;
      }
    }

    const moving = Math.hypot(moveX, moveY) > 0.2;
    if (moving) {
      // Determine multi-angle facing direction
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
      if (this.dustTimer > 0.22 && this.dashTimer <= 0) {
        this.dustTimer = 0;
        this.spawnBurstDust(this.px, this.py + 2, 1, 0xe8d5b0);
      }
    }

    // 2. Smooth 6-frame multi-angle sprite animation
    this.updatePlayerAnimation(dt, moving);

    this.playerWrap.position.set(this.px, this.py);
    this.playerWrap.zIndex = this.py;

    // 3. Smooth camera follow
    const targetCamX = this.clampCam(this.px - screenW * 0.5, WORLD_W - screenW);
    const targetCamY = this.clampCam(this.py - screenH * 0.5, WORLD_H - screenH);
    const lerp = Math.min(1, dt * 8.5);
    this.camX += (targetCamX - this.camX) * lerp;
    this.camY += (targetCamY - this.camY) * lerp;
    this.root.position.set(-Math.round(this.camX), -Math.round(this.camY));

    // 4. World life animations
    for (let i = 0; i < this.waterShimmers.length; i++) {
      const s = this.waterShimmers[i];
      s.y += 18 * dt;
      if (s.y > WORLD_H - 40) s.y = 40;
      s.alpha = 0.28 + Math.sin(this.elapsed * 2.4 + i) * 0.16;
    }

    for (const sp of this.swayProps) {
      sp.node.rotation = Math.sin(this.elapsed * 1.45 + sp.phase) * sp.amp;
    }

    for (const n of this.breathNpcs) {
      const breathe = 1 + Math.sin(this.elapsed * 2.1 + n.phase) * 0.022;
      n.sp.scale.set(n.baseScale, n.baseScale * breathe);
    }

    // Atmospheric mist drift
    for (const mb of this.mistBands) {
      mb.gfx.x += mb.speed * dt;
      if (mb.gfx.x > WORLD_W + 320) mb.gfx.x = -320;
      mb.gfx.alpha = mb.baseAlpha + Math.sin(this.elapsed * 0.7 + mb.phase) * 0.04;
    }

    // Nearest interactable
    let closest: InteractableDef | null = null;
    let bestDist = Infinity;
    for (const item of INTERACTABLES) {
      const d = Math.hypot(this.px - item.x, this.py - item.y);
      const beacon = this.beacons.get(item.id);
      if (beacon) {
        const active = d <= item.radius;
        const pulse = 1 + Math.sin(this.elapsed * 3.5) * 0.12;
        beacon.scale.set(active ? pulse * 1.15 : pulse * 0.9);
        beacon.alpha = active ? 0.92 : 0.44;
      }
      if (d <= item.radius && d < bestDist) {
        bestDist = d;
        closest = item;
      }
    }
    this.nearby = closest;
    this.currentZone = getZoneAt(this.px, this.py);

    // Ambient petals & spirit motes
    for (const m of this.ambientMotes) {
      m.gfx.x += (m.vx + Math.sin(this.elapsed + m.phase) * 9) * dt;
      m.gfx.y += m.vy * dt;
      if (m.gfx.x > WORLD_W) m.gfx.x = 0;
      if (m.gfx.x < 0) m.gfx.x = WORLD_W;
      if (m.gfx.y > WORLD_H) m.gfx.y = 0;
      if (m.gfx.y < 0) m.gfx.y = WORLD_H;
    }

    // Dust particles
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

    // Khinh Công afterimages
    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const g = this.ghosts[i];
      g.life -= dt;
      if (g.life <= 0) {
        g.sp.destroy();
        this.ghosts.splice(i, 1);
        continue;
      }
      g.sp.alpha = (g.life / g.maxLife) * 0.52;
    }

    // Floating world texts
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

  private updatePlayerAnimation(dt: number, moving: boolean): void {
    const targetH = this.activeAnim ? 106 : 102;
    let flipX = 1;

    if (this.activeAnim) {
      if (this.meditating) {
        this.animFrameFloat = (this.animFrameFloat + dt * 5.2) % this.activeAnim.meditate.length;
        const idx = Math.floor(this.animFrameFloat);
        this.playerSprite.texture = this.activeAnim.meditate[idx];
        this.playerSprite.y = -2 + Math.sin(this.elapsed * 2.5) * 2.2;
        this.playerSprite.rotation = 0;
        this.meditateTick += dt;
        if (this.meditateTick >= 1.4) {
          this.meditateTick = 0;
          this.onMeditateQi?.(2);
          this.spawnBurstDust(this.px + (Math.random() - 0.5) * 34, this.py - 12, 2, 0xf6cf73);
        }
      } else {
        const frames =
          this.facingDir === 'up'
            ? this.activeAnim.up
            : this.facingDir === 'down'
              ? this.activeAnim.down
              : this.activeAnim.side;
        if (this.facingDir === 'side') {
          flipX = this.sideSign;
        }
        if (moving) {
          const fps = this.dashTimer > 0 ? 18 : 10.5;
          this.animFrameFloat = (this.animFrameFloat + dt * fps) % frames.length;
          this.playerSprite.texture = frames[Math.floor(this.animFrameFloat)];
          this.playerSprite.y = this.dashTimer > 0 ? -6 : -Math.abs(Math.sin(this.animFrameFloat * Math.PI * 0.5)) * 2.5;
          this.playerSprite.rotation = this.dashTimer > 0 ? this.sideSign * 0.14 : 0;
        } else {
          this.animFrameFloat = 0;
          this.playerSprite.texture = frames[0];
          this.playerSprite.y = Math.sin(this.elapsed * 2.2) * 1.4;
          this.playerSprite.rotation = 0;
        }
      }
    } else {
      // Smooth fallback for characters awaiting 24-frame sheet
      this.playerSprite.texture = this.fallbackTexture;
      flipX = this.sideSign;
      if (this.meditating) {
        this.playerSprite.y = -3 + Math.sin(this.elapsed * 2.6) * 2.5;
        this.playerSprite.rotation = 0;
        const pulse = 1 + Math.sin(this.elapsed * 3.2) * 0.09;
        this.meditateAura.scale.set(pulse);
        this.meditateAura.alpha = 0.72 + Math.sin(this.elapsed * 3.2) * 0.2;
        this.meditateTick += dt;
        if (this.meditateTick >= 1.4) {
          this.meditateTick = 0;
          this.onMeditateQi?.(2);
          this.spawnBurstDust(this.px + (Math.random() - 0.5) * 34, this.py - 12, 2, 0xf6cf73);
        }
      } else if (moving) {
        this.animFrameFloat += dt * (this.dashTimer > 0 ? 18 : 11);
        this.playerSprite.y = -Math.abs(Math.sin(this.animFrameFloat)) * 6.0;
        this.playerSprite.rotation = this.dashTimer > 0 ? this.sideSign * 0.14 : Math.sin(this.animFrameFloat) * 0.04;
      } else {
        this.playerSprite.y = Math.sin(this.elapsed * 2.2) * 1.8;
        this.playerSprite.rotation = 0;
      }
    }

    const baseScale = targetH / this.playerSprite.texture.height;
    const breatheY = !moving && !this.meditating ? 1 + Math.sin(this.elapsed * 2.4) * 0.015 : 1;
    this.playerSprite.scale.set(baseScale * flipX, baseScale * breatheY);
  }

  private spawnAfterimage(): void {
    const sp = new Sprite(this.playerSprite.texture);
    sp.anchor.set(0.5, 0.94);
    sp.scale.set(this.playerSprite.scale.x, this.playerSprite.scale.y);
    sp.rotation = this.playerSprite.rotation;
    sp.tint = 0xa8f0cf;
    sp.alpha = 0.5;
    sp.position.set(this.px, this.py + this.playerSprite.y);
    sp.zIndex = this.py - 1;
    this.entityLayer.addChild(sp);
    this.ghosts.push({ sp, life: 0.24, maxLife: 0.24 });
  }

  private clampCam(val: number, maxVal: number): number {
    if (maxVal <= 0) return maxVal * 0.5;
    return Math.max(0, Math.min(maxVal, val));
  }

  private tryMove(dx: number, dy: number): void {
    const r = 20;
    const nextX = Math.max(60, Math.min(WORLD_W - 60, this.px + dx));
    if (!this.collides(nextX, this.py, r)) {
      this.px = nextX;
    }
    const nextY = Math.max(95, Math.min(WORLD_H - 60, this.py + dy));
    if (!this.collides(this.px, nextY, r)) {
      this.py = nextY;
    }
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
      g.circle(0, 0, 3 + Math.random() * 3.5).fill({ color, alpha: 0.85 });
      g.x = x + (Math.random() - 0.5) * 16;
      g.y = y + (Math.random() - 0.5) * 8;
      this.fxLayer.addChild(g);
      this.dust.push({
        gfx: g,
        vx: (Math.random() - 0.5) * 34,
        vy: -14 - Math.random() * 24,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
      });
    }
  }

  private buildGround(assets: VillageAssetPack): void {
    const g = new Graphics();

    // Base warm sunlit meadow with layered depth hills along top horizon
    g.rect(0, 0, WORLD_W, WORLD_H).fill(0xb9cf8e);

    // Subtle elevation terrace band along north edge for 2.5D depth
    g.rect(0, 0, WORLD_W, 115).fill({ color: 0x8ea96d, alpha: 0.7 });
    g.ellipse(420, 90, 360, 58).fill({ color: 0x7f9c63, alpha: 0.55 });
    g.ellipse(1580, 88, 440, 62).fill({ color: 0x7f9c63, alpha: 0.55 });

    // Biome ground tints
    g.roundRect(1180, 780, 1180, 780, 60).fill({ color: 0x99b976, alpha: 0.72 });
    g.roundRect(120, 860, 720, 560, 46).fill({ color: 0xdecca6, alpha: 0.92 });
    g.roundRect(175, 290, 530, 340, 38).fill({ color: 0xe4d4b0, alpha: 0.9 });
    g.roundRect(1290, 310, 440, 290, 32).fill({ color: 0xe5d6b6, alpha: 0.88 });
    g.roundRect(1890, 320, 350, 270, 28).fill({ color: 0xe7d6b0, alpha: 0.88 });

    // Organic grass tufts & wildflowers
    const patches = [
      [140, 160], [720, 190], [260, 720], [790, 690], [1260, 160], [1760, 180],
      [2240, 200], [1340, 880], [2180, 960], [1560, 1420], [2120, 1410], [220, 1460],
    ];
    for (const [x, y] of patches) {
      g.ellipse(x, y, 76, 36).fill({ color: 0xa4bf78, alpha: 0.55 });
    }

    // Main cobblestone roads
    g.roundRect(380, 495, 1740, 58, 22).fill(0xe9dcc0);
    g.roundRect(380, 1095, 1540, 56, 22).fill(0xe9dcc0);
    g.roundRect(435, 515, 56, 625, 20).fill(0xe9dcc0);
    g.roundRect(1475, 515, 56, 625, 20).fill(0xe9dcc0);
    g.roundRect(465, 805, 480, 44, 16).fill(0xe4d4b2);

    // Cobblestone pavers
    for (let sx = 405; sx < 2090; sx += 54) {
      if (sx > 930 && sx < 1150) continue;
      g.roundRect(sx, 507 + (sx % 3) * 4, 34, 18, 8).fill({ color: 0xd4c19a, alpha: 0.72 }).stroke({ color: 0xbba47d, width: 1 });
    }
    for (let sx = 410; sx < 1890; sx += 54) {
      if (sx > 930 && sx < 1150) continue;
      g.roundRect(sx, 1107 + (sx % 3) * 4, 34, 18, 8).fill({ color: 0xd4c19a, alpha: 0.72 }).stroke({ color: 0xbba47d, width: 1 });
    }

    // Thanh Khê Stream with layered bank & water depth
    g.rect(944, 0, 192, WORLD_H).fill(0xdcc99e);
    g.rect(962, 0, 156, WORLD_H).fill(0x7cc4d9);
    g.rect(980, 0, 120, WORLD_H).fill(0x5fa8c9);
    g.rect(1002, 0, 76, WORLD_H).fill({ color: 0x4b93b5, alpha: 0.55 });

    // Lotus pads & blossoms
    const lotuses = [
      [1015, 220], [1065, 310], [1025, 710], [1070, 860], [1010, 950], [1060, 1340], [1018, 1460],
    ];
    for (const [lx, ly] of lotuses) {
      g.circle(lx, ly, 17).fill(0x569662).stroke({ color: 0x355c3d, width: 1.5 });
      g.circle(lx + 4, ly - 3, 5.5).fill(0xf7acb4);
    }

    // Fishing pier at Bờ Suối
    g.roundRect(885, 795, 108, 66, 8).fill(0xa97648).stroke({ color: 0x462d1c, width: 3 });
    for (let py = 808; py <= 848; py += 14) {
      g.moveTo(889, py).lineTo(989, py).stroke({ color: 0x7d5330, width: 2 });
    }

    this.groundLayer.addChild(g);

    // Hand-drawn arched wooden bridges placed cleanly over the stream!
    for (const by of [522, 1122]) {
      const br = new Sprite(assets.propBridge);
      br.anchor.set(0.5, 0.56);
      const sc = 232 / assets.propBridge.width;
      br.scale.set(sc);
      br.position.set(1040, by);
      this.groundLayer.addChild(br);
    }

    // Animated water shimmer lines
    for (let i = 0; i < 16; i++) {
      const sh = new Graphics();
      sh.roundRect(0, 0, 3, 28 + (i % 3) * 14, 2).fill({ color: 0xeefbff, alpha: 0.52 });
      sh.x = 994 + (i % 4) * 28;
      sh.y = 40 + i * 95;
      this.groundLayer.addChild(sh);
      this.waterShimmers.push(sh);
    }

    // Zone name floor plaques
    for (const z of ZONES) {
      const lbl = new Text({
        text: `${z.icon} ${z.shortName}`,
        style: new TextStyle({
          fontFamily: 'Lora, Georgia, serif',
          fontSize: 16,
          fontWeight: '700',
          fill: 0x5c3e27,
          stroke: { color: 0xfbf3df, width: 4 },
        }),
      });
      lbl.anchor.set(0.5);
      lbl.alpha = 0.8;
      lbl.x = z.x + z.w * 0.5;
      lbl.y = z.id === 'bo_suoi' ? 680 : z.y + 44;
      this.groundLayer.addChild(lbl);
    }
  }

  private buildPropsAndNpcs(assets: VillageAssetPack): void {
    // 1. Sân Nhà: Hand-drawn Thatched Cottage + Hạt Giống Kỳ Lạ pot
    this.addSpriteBuilding(assets.bldgHome, 355, 368, 305, 'Nhà Nhỏ Thanh Khê');
    if (assets.seedPot) {
      const potWrap = new Container();
      const potShadow = new Graphics();
      potShadow.ellipse(0, 2, 26, 9).fill({ color: 0x2c2015, alpha: 0.3 });
      const glow = new Graphics();
      glow.circle(0, -28, 36).fill({ color: 0x9ce2b6, alpha: 0.28 });
      const sp = new Sprite(assets.seedPot);
      sp.anchor.set(0.5, 0.92);
      sp.scale.set(70 / assets.seedPot.height);
      potWrap.addChild(potShadow, glow, sp);
      potWrap.position.set(590, 445);
      potWrap.zIndex = 445;
      this.entityLayer.addChild(potWrap);
    }

    // 2. Y Quán Đầu Làng + Chibi Lão Dược Sư
    this.addSpriteBuilding(assets.bldgYquan, 1498, 375, 325, 'Y Quán Đầu Làng');
    this.addSpriteNpc(assets.npcDuocSu, 1500, 462, 'Lão Dược Sư');

    // 3. Trà Quán Ven Đường + Chibi Trà Chủ
    this.addSpriteBuilding(assets.bldgTraquan, 2055, 362, 295, 'Trà Quán Ven Đường');
    this.addSpriteNpc(assets.npcTraChu, 2050, 452, 'Trà Chủ');

    // 4. Sương Lam Phường Thị: 3 hand-drawn market stalls + Chibi Chủ Sạp
    this.addSpriteBuilding(assets.bldgStall, 275, 1052, 210, 'Sạp Linh Dược');
    this.addSpriteBuilding(assets.bldgStall, 485, 1052, 210, 'Sạp Pháp Khí');
    this.addSpriteBuilding(assets.bldgStall, 695, 1052, 210, 'Sạp Trà & Phù');
    this.addSpriteNpc(assets.npcChuSap, 470, 1126, 'Chủ Sạp Sương Lam');

    // 5. Rừng Trúc: Hand-drawn Sword Stele + swaying bamboo clusters
    this.addSpriteProp(assets.propSwordStele, 1860, 1135, 138, '⚔️ Bia Kiếm Ý', false);

    const bambooSpots = [
      [1310, 880], [1390, 940], [1320, 1040], [1350, 1260], [1460, 1360],
      [1610, 900], [1720, 860], [2020, 880], [2160, 930], [2230, 1050],
      [2190, 1230], [2060, 1360], [1940, 1430], [1740, 1410], [1570, 1440],
      [2260, 1390], [1640, 1250], [2040, 1150],
    ];
    for (const [bx, by] of bambooSpots) {
      this.addSpriteProp(assets.propBamboo, bx, by, 148 + (bx % 3) * 16, undefined, true);
    }

    // Hand-drawn Peach Blossom Trees
    const trees = [
      [145, 255], [745, 260], [145, 625], [780, 640],
      [1275, 255], [1780, 265], [2255, 285], [2245, 645],
      [135, 1345], [810, 1380], [885, 250], [890, 1345],
    ];
    for (const [tx, ty] of trees) {
      this.addSpriteProp(assets.propPeachTree, tx, ty, 178 + (tx % 2) * 18, undefined, true);
    }

    // Glowing Stone Lanterns along roads & bridges
    const lanterns = [
      [515, 488], [910, 470], [1170, 470], [1335, 488],
      [910, 1070], [1170, 1070], [1740, 1090], [360, 1088],
    ];
    for (const [lx, ly] of lanterns) {
      this.addLantern(assets.propLantern, lx, ly);
    }

    // Interactable beacon rings on ground
    for (const item of INTERACTABLES) {
      const ring = new Graphics();
      ring.ellipse(0, 0, 32, 12).stroke({ color: 0xf7d278, width: 3 });
      ring.ellipse(0, 0, 22, 8).fill({ color: 0xf7d278, alpha: 0.22 });
      ring.position.set(item.x, item.y + 8);
      this.groundLayer.addChild(ring);
      this.beacons.set(item.id, ring);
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
      this.swayProps.push({ node: wrap, phase: Math.random() * Math.PI * 2, amp: 0.022 });
    }
  }

  private addLantern(tex: Texture, x: number, y: number): void {
    const wrap = new Container();
    const glow = new Graphics();
    glow.circle(0, -48, 34).fill({ color: 0xffd584, alpha: 0.24 });
    wrap.addChild(glow);

    const sp = new Sprite(tex);
    sp.anchor.set(0.5, 0.94);
    sp.scale.set(78 / tex.height);
    wrap.addChild(sp);

    wrap.position.set(x, y);
    wrap.zIndex = y;
    this.entityLayer.addChild(wrap);
  }

  private buildAtmosphere(): void {
    // Soft drifting valley mist bands over stream & bamboo grove for deep 2.5D atmosphere
    for (let i = 0; i < 6; i++) {
      const g = new Graphics();
      const w = 260 + (i % 3) * 110;
      g.ellipse(0, 0, w * 0.5, 36).fill({ color: 0xfffaf0, alpha: 1 });
      g.x = Math.random() * WORLD_W;
      g.y = 140 + i * 240;
      const baseAlpha = 0.12 + (i % 2) * 0.05;
      g.alpha = baseAlpha;
      this.atmoLayer.addChild(g);
      this.mistBands.push({ gfx: g, speed: 9 + i * 2, baseAlpha, phase: i * 1.3 });
    }

    // Warm diagonal sunlight rays near the upper valley
    const sun = new Graphics();
    for (let i = 0; i < 4; i++) {
      const x0 = 280 + i * 540;
      sun.poly([x0, 0, x0 + 180, 0, x0 - 140, 680, x0 - 300, 680]).fill({ color: 0xfff3c4, alpha: 0.065 });
    }
    this.atmoLayer.addChild(sun);

    // Drifting peach petals & spirit motes
    for (let i = 0; i < 42; i++) {
      const g = new Graphics();
      const isPetal = i % 3 === 0;
      if (isPetal) {
        g.ellipse(0, 0, 5, 2.5).fill({ color: 0xf7b0b8, alpha: 0.82 });
      } else {
        g.circle(0, 0, 2.4 + Math.random() * 2).fill({
          color: i % 2 === 0 ? 0xf6d57c : 0x93ddb6,
          alpha: 0.74,
        });
      }
      g.x = Math.random() * WORLD_W;
      g.y = Math.random() * WORLD_H;
      this.fxLayer.addChild(g);
      this.ambientMotes.push({
        gfx: g,
        vx: isPetal ? 14 + Math.random() * 10 : (Math.random() - 0.5) * 8,
        vy: isPetal ? 10 + Math.random() * 10 : -8 - Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }
}
