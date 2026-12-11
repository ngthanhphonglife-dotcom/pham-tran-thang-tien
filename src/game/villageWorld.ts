import { Container, Graphics, Sprite, Text, TextStyle, Texture } from 'pixi.js';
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
  dashCooldownRatio: number; // 0 = ready, 1 = just used
}

interface DustParticle {
  gfx: Graphics;
  vx: number;
  vy: number;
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

export class VillageWorld {
  public readonly root = new Container();
  private readonly groundLayer = new Container();
  private readonly entityLayer = new Container();
  private readonly fxLayer = new Container();

  private readonly playerWrap = new Container();
  private readonly playerShadow = new Graphics();
  private readonly meditateAura = new Graphics();
  private readonly playerSprite: Sprite;
  private readonly playerNameLabel: Text;

  private waterShimmers: Graphics[] = [];
  private beacons = new Map<string, Graphics>();
  private swayProps: SwayProp[] = [];
  private dust: DustParticle[] = [];
  private floats: WorldFloat[] = [];
  private ambientMotes: AmbientMote[] = [];

  private px = PLAYER_START.x;
  private py = PLAYER_START.y;
  private camX = 0;
  private camY = 0;
  private inputX = 0;
  private inputY = 0;
  private facing = 1; // 1 = right, -1 = left
  private walkPhase = 0;
  private dustTimer = 0;
  private elapsed = 0;

  private meditating = false;
  private meditateTick = 0;

  private dashTimer = 0;
  private dashCooldown = 0;
  private dashDirX = 1;
  private dashDirY = 0;
  private readonly DASH_DURATION = 0.24;
  private readonly DASH_COOLDOWN = 2.0;

  private nearby: InteractableDef | null = null;
  private currentZone: ZoneDef = ZONES[0];

  private onMeditateQi?: (amount: number) => void;
  private onHudUpdate?: (state: VillageHudState) => void;

  constructor(initialTexture: Texture, seedPotTexture: Texture | null) {
    this.root.visible = false;
    this.entityLayer.sortableChildren = true;

    this.root.addChild(this.groundLayer);
    this.root.addChild(this.entityLayer);
    this.root.addChild(this.fxLayer);

    this.buildGround();
    this.buildPropsAndNpcs(seedPotTexture);
    this.buildAmbientMotes();

    // Player assembly (anchor at feet = (0, 0))
    this.playerShadow.ellipse(0, 2, 24, 9).fill({ color: 0x2c2015, alpha: 0.34 });
    this.playerWrap.addChild(this.playerShadow);

    this.meditateAura.ellipse(0, 0, 44, 15).stroke({ color: 0xf6cf73, width: 3, alpha: 0.85 });
    this.meditateAura.ellipse(0, 0, 32, 11).fill({ color: 0x7bc29c, alpha: 0.32 });
    this.meditateAura.visible = false;
    this.playerWrap.addChild(this.meditateAura);

    this.playerSprite = new Sprite(initialTexture);
    this.playerSprite.anchor.set(0.5, 0.94);
    const scale = 96 / initialTexture.height;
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
    this.playerNameLabel.y = -98;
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

  setPlayer(texture: Texture, daoHieu: string, startX?: number, startY?: number): void {
    this.playerSprite.texture = texture;
    const baseScale = 96 / texture.height;
    this.playerSprite.scale.set(baseScale * this.facing, baseScale);
    this.playerNameLabel.text = daoHieu;
    if (typeof startX === 'number' && typeof startY === 'number') {
      this.px = Math.max(80, Math.min(WORLD_W - 80, startX));
      this.py = Math.max(100, Math.min(WORLD_H - 80, startY));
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
    this.meditateAura.visible = active;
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
      this.dashDirX = this.facing;
      this.dashDirY = 0;
    }
    this.dashTimer = this.DASH_DURATION;
    this.dashCooldown = this.DASH_COOLDOWN;
    this.spawnBurstDust(this.px, this.py, 7, 0x9de0be);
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

  spawnWorldFloat(text: string, color = 0xfff3c4, offsetY = -108): void {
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

    // 1. Movement & Dash
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);

    let moveX = 0;
    let moveY = 0;
    const baseSpeed = 235;

    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      moveX = this.dashDirX * baseSpeed * 2.65 * dt;
      moveY = this.dashDirY * baseSpeed * 2.65 * dt;
      this.dustTimer += dt;
      if (this.dustTimer > 0.04) {
        this.dustTimer = 0;
        this.spawnBurstDust(this.px, this.py, 2, 0x9de0be);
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
      if (Math.abs(moveX) > 0.15) {
        this.facing = moveX > 0 ? 1 : -1;
      }
      this.tryMove(moveX, moveY);
      this.walkPhase += dt * (this.dashTimer > 0 ? 18 : 11);
      this.dustTimer += dt;
      if (this.dustTimer > 0.2 && this.dashTimer <= 0) {
        this.dustTimer = 0;
        this.spawnBurstDust(this.px, this.py + 2, 1, 0xe8d5b0);
      }
    } else {
      this.walkPhase = 0;
    }

    // 2. Player sprite animation (facing + walk bob + meditate glow)
    const baseScale = 96 / this.playerSprite.texture.height;
    this.playerSprite.scale.set(baseScale * this.facing, baseScale);
    if (this.meditating) {
      this.playerSprite.y = -3 + Math.sin(this.elapsed * 2.6) * 2.5;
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
      this.playerSprite.y = -Math.abs(Math.sin(this.walkPhase)) * 6.5;
      this.playerSprite.rotation = Math.sin(this.walkPhase) * 0.045;
    } else {
      this.playerSprite.y = Math.sin(this.elapsed * 2.2) * 1.8;
      this.playerSprite.rotation = 0;
    }

    this.playerWrap.position.set(this.px, this.py);
    this.playerWrap.zIndex = this.py;

    // 3. Smooth camera follow
    const targetCamX = this.clampCam(this.px - screenW * 0.5, WORLD_W - screenW);
    const targetCamY = this.clampCam(this.py - screenH * 0.5, WORLD_H - screenH);
    const lerp = Math.min(1, dt * 8.5);
    this.camX += (targetCamX - this.camX) * lerp;
    this.camY += (targetCamY - this.camY) * lerp;
    this.root.position.set(-Math.round(this.camX), -Math.round(this.camY));

    // 4. Animate water shimmers, swaying bamboo, interactable beacons, ambient motes
    for (let i = 0; i < this.waterShimmers.length; i++) {
      const s = this.waterShimmers[i];
      s.y += 18 * dt;
      if (s.y > WORLD_H - 40) s.y = 40;
      s.alpha = 0.28 + Math.sin(this.elapsed * 2.4 + i) * 0.16;
    }

    for (const sp of this.swayProps) {
      sp.node.rotation = Math.sin(this.elapsed * 1.5 + sp.phase) * sp.amp;
    }

    // Nearest interactable check
    let closest: InteractableDef | null = null;
    let bestDist = Infinity;
    for (const item of INTERACTABLES) {
      const d = Math.hypot(this.px - item.x, this.py - item.y);
      const beacon = this.beacons.get(item.id);
      if (beacon) {
        const active = d <= item.radius;
        const pulse = 1 + Math.sin(this.elapsed * 3.5) * 0.12;
        beacon.scale.set(active ? pulse * 1.15 : pulse * 0.9);
        beacon.alpha = active ? 0.9 : 0.42;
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
      m.gfx.x += (m.vx + Math.sin(this.elapsed + m.phase) * 8) * dt;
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
    const nextY = Math.max(85, Math.min(WORLD_H - 60, this.py + dy));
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

  private buildGround(): void {
    const g = new Graphics();

    // Base warm sunlit meadow
    g.rect(0, 0, WORLD_W, WORLD_H).fill(0xb9cf8e);

    // Subtle biome ground tints for each zone
    // Rừng trúc deeper moss green
    g.roundRect(1180, 780, 1180, 780, 60).fill({ color: 0x99b976, alpha: 0.72 });
    // Phường thị warm earth plaza
    g.roundRect(120, 860, 720, 560, 46).fill({ color: 0xdccaa4, alpha: 0.9 });
    // Sân nhà cozy courtyard
    g.roundRect(175, 290, 530, 340, 38).fill({ color: 0xe3d3ae, alpha: 0.88 });
    // Y quán courtyard
    g.roundRect(1290, 310, 440, 290, 32).fill({ color: 0xe4d5b4, alpha: 0.85 });
    // Trà quán terrace
    g.roundRect(1890, 320, 350, 270, 28).fill({ color: 0xe7d6b0, alpha: 0.88 });

    // Organic grass tufts & wildflower patches
    const patches = [
      [140, 160], [720, 190], [260, 720], [790, 690], [1260, 160], [1760, 180],
      [2240, 200], [1340, 880], [2180, 960], [1560, 1420], [2120, 1410], [220, 1460],
    ];
    for (const [x, y] of patches) {
      g.ellipse(x, y, 72, 34).fill({ color: 0xa6c07b, alpha: 0.55 });
    }

    // Main stone paths connecting all 6 zones & both bridges
    // Upper east-west main road (Sân nhà -> Upper Bridge -> Y Quán -> Trà Quán)
    g.roundRect(380, 495, 1740, 58, 22).fill(0xe9dcc0);
    // Lower east-west road (Phường Thị -> Lower Bridge -> Rừng Trúc)
    g.roundRect(380, 1095, 1540, 56, 22).fill(0xe9dcc0);
    // West north-south road (Sân Nhà <-> Phường Thị)
    g.roundRect(435, 515, 56, 625, 20).fill(0xe9dcc0);
    // East north-south road (Y Quán <-> Rừng Trúc)
    g.roundRect(1475, 515, 56, 625, 20).fill(0xe9dcc0);
    // Branch path to fishing pier
    g.roundRect(465, 805, 480, 44, 16).fill(0xe4d4b2);

    // Stepping stone accents along roads
    for (let sx = 410; sx < 2080; sx += 76) {
      if (sx > 940 && sx < 1140) continue;
      g.roundRect(sx, 512, 36, 22, 7).fill({ color: 0xd5c29c, alpha: 0.65 });
    }
    for (let sx = 420; sx < 1880; sx += 76) {
      if (sx > 940 && sx < 1140) continue;
      g.roundRect(sx, 1112, 36, 22, 7).fill({ color: 0xd5c29c, alpha: 0.65 });
    }

    // Thanh Khê Stream (north to south)
    // Sandy riverbank
    g.rect(948, 0, 184, WORLD_H).fill(0xdcc99e);
    // Shallow water edge
    g.rect(966, 0, 148, WORLD_H).fill(0x7cc4d9);
    // Deep stream center
    g.rect(982, 0, 116, WORLD_H).fill(0x5fa8c9);

    // Lotus pads on the stream
    const lotuses = [
      [1015, 220], [1065, 310], [1025, 710], [1070, 860], [1010, 950], [1060, 1340], [1018, 1460],
    ];
    for (const [lx, ly] of lotuses) {
      g.circle(lx, ly, 16).fill(0x5b9b67);
      g.circle(lx + 4, ly - 3, 5).fill(0xf5a8b0);
    }

    // Fishing pier at Bờ Suối
    g.roundRect(885, 795, 108, 66, 8).fill(0xa97648).stroke({ color: 0x462d1c, width: 3 });
    for (let py = 808; py <= 848; py += 14) {
      g.moveTo(889, py).lineTo(989, py).stroke({ color: 0x7d5330, width: 2 });
    }

    // Two arched wooden bridges over the stream
    this.drawBridge(g, 946, 472, 188, 100);
    this.drawBridge(g, 946, 1072, 188, 100);

    // Subtle wooden fence perimeter around the village
    g.rect(36, 46, WORLD_W - 72, WORLD_H - 92).stroke({ color: 0x6f4d30, width: 6, alpha: 0.45 });

    this.groundLayer.addChild(g);

    // Animated water shimmer lines
    for (let i = 0; i < 16; i++) {
      const sh = new Graphics();
      sh.roundRect(0, 0, 3, 28 + (i % 3) * 14, 2).fill({ color: 0xeefbff, alpha: 0.5 });
      sh.x = 994 + (i % 4) * 28;
      sh.y = 40 + i * 95;
      this.groundLayer.addChild(sh);
      this.waterShimmers.push(sh);
    }

    // Subtle zone sign labels painted on the map floor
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
      lbl.alpha = 0.78;
      lbl.x = z.x + z.w * 0.5;
      lbl.y = z.id === 'bo_suoi' ? 680 : z.y + 42;
      this.groundLayer.addChild(lbl);
    }
  }

  private drawBridge(g: Graphics, x: number, y: number, w: number, h: number): void {
    // Bridge shadow on water
    g.roundRect(x + 6, y + 10, w, h, 8).fill({ color: 0x264454, alpha: 0.28 });
    // Wooden deck
    g.roundRect(x, y, w, h, 8).fill(0xb9824f).stroke({ color: 0x462d1c, width: 3.5 });
    // Planks
    for (let px = x + 16; px < x + w - 8; px += 16) {
      g.moveTo(px, y + 4).lineTo(px, y + h - 4).stroke({ color: 0x875a33, width: 2 });
    }
    // Top & bottom railings with posts
    g.roundRect(x - 4, y - 5, w + 8, 11, 4).fill(0x8e5d34).stroke({ color: 0x462d1c, width: 2.5 });
    g.roundRect(x - 4, y + h - 6, w + 8, 11, 4).fill(0x8e5d34).stroke({ color: 0x462d1c, width: 2.5 });
    for (const px of [x, x + w * 0.5, x + w]) {
      g.circle(px, y, 6).fill(0xd9a864).stroke({ color: 0x462d1c, width: 2 });
      g.circle(px, y + h, 6).fill(0xd9a864).stroke({ color: 0x462d1c, width: 2 });
    }
  }

  private buildPropsAndNpcs(seedPotTexture: Texture | null): void {
    // 1. Sân Nhà: Cozy thatched cottage + Hạt Giống Kỳ Lạ pot + peach trees
    this.addHouse(355, 355, 225, 130, 0xc79b5c, 'Nhà Nhỏ Thanh Khê');
    if (seedPotTexture) {
      const potWrap = new Container();
      const potShadow = new Graphics();
      potShadow.ellipse(0, 2, 26, 9).fill({ color: 0x2c2015, alpha: 0.3 });
      const glow = new Graphics();
      glow.circle(0, -28, 34).fill({ color: 0x9ce2b6, alpha: 0.26 });
      const sp = new Sprite(seedPotTexture);
      sp.anchor.set(0.5, 0.92);
      const s = 68 / seedPotTexture.height;
      sp.scale.set(s);
      potWrap.addChild(potShadow, glow, sp);
      potWrap.position.set(590, 445);
      potWrap.zIndex = 445;
      this.entityLayer.addChild(potWrap);
    }

    // 2. Y Quán Đầu Làng: Jade-tiled apothecary house + herb racks + NPC Lão Dược Sư
    this.addHouse(1498, 365, 260, 145, 0x4e7c6b, 'Y Quán Đầu Làng');
    this.addNpc(1500, 455, 'Lão Dược Sư', 0x628c74, 0xf2ece1);

    // 3. Trà Quán Ven Đường: Warm ochre tea pavilion + NPC Trà Chủ
    this.addHouse(2055, 350, 215, 120, 0xb86f46, 'Trà Quán Ven Đường');
    this.addNpc(2050, 445, 'Trà Chủ', 0xc9934c, 0x5c3c24);

    // 4. Sương Lam Phường Thị: 3 colorful market stalls + NPC Chủ Sạp
    this.addMarketStall(275, 1045, 0xc86458, 'Linh Dược');
    this.addMarketStall(485, 1045, 0x568496, 'Pháp Khí');
    this.addMarketStall(695, 1045, 0xd49c42, 'Trà & Phù');
    this.addNpc(470, 1120, 'Chủ Sạp Sương Lam', 0xb66c49, 0x3b2a1e);

    // 5. Rừng Trúc: Sword Stele + dense swaying bamboo grove
    this.addSwordStele(1860, 1125);
    const bambooSpots = [
      [1310, 880], [1390, 940], [1320, 1040], [1350, 1260], [1460, 1360],
      [1610, 900], [1720, 860], [2020, 880], [2160, 930], [2230, 1050],
      [2190, 1230], [2060, 1360], [1940, 1430], [1740, 1410], [1570, 1440],
      [2260, 1390], [1640, 1250], [2040, 1150],
    ];
    for (const [bx, by] of bambooSpots) {
      this.addBambooCluster(bx, by);
    }

    // Peach blossom & green village trees scattered around borders
    const trees: Array<[number, number, boolean]> = [
      [150, 240, true], [740, 250, true], [140, 620, false], [780, 640, true],
      [1270, 240, false], [1780, 250, true], [2260, 280, true], [2250, 640, false],
      [130, 1340, true], [810, 1380, false], [880, 240, false], [890, 1340, true],
    ];
    for (const [tx, ty, isPeach] of trees) {
      this.addTree(tx, ty, isPeach);
    }

    // Interactable beacon rings on the ground
    for (const item of INTERACTABLES) {
      const ring = new Graphics();
      ring.ellipse(0, 0, 32, 12).stroke({ color: 0xf7d278, width: 3 });
      ring.ellipse(0, 0, 22, 8).fill({ color: 0xf7d278, alpha: 0.2 });
      ring.position.set(item.x, item.y + 8);
      this.groundLayer.addChild(ring);
      this.beacons.set(item.id, ring);
    }
  }

  private addHouse(cx: number, baseY: number, w: number, h: number, roofColor: number, signText: string): void {
    const wrap = new Container();
    const g = new Graphics();

    // Ground shadow
    g.ellipse(0, 4, w * 0.54, 20).fill({ color: 0x2c2015, alpha: 0.28 });

    // Cream plaster walls
    g.roundRect(-w * 0.44, -h * 0.72, w * 0.88, h * 0.74, 8)
      .fill(0xf7ebd2)
      .stroke({ color: 0x462d1c, width: 3.5 });

    // Timber pillars
    g.rect(-w * 0.42, -h * 0.72, 11, h * 0.72).fill(0x7c5030);
    g.rect(w * 0.42 - 11, -h * 0.72, 11, h * 0.72).fill(0x7c5030);

    // Door & warm glowing windows
    g.roundRect(-22, -52, 44, 52, 6).fill(0x8c5a34).stroke({ color: 0x462d1c, width: 3 });
    g.roundRect(-w * 0.32, -54, 34, 28, 5).fill(0xfbe29d).stroke({ color: 0x462d1c, width: 2.5 });
    g.roundRect(w * 0.32 - 34, -54, 34, 28, 5).fill(0xfbe29d).stroke({ color: 0x462d1c, width: 2.5 });

    // Sloped 2.5D curved tile roof
    g.poly([
      -w * 0.56, -h * 0.65,
      -w * 0.36, -h * 1.24,
      w * 0.36, -h * 1.24,
      w * 0.56, -h * 0.65,
    ])
      .fill(roofColor)
      .stroke({ color: 0x462d1c, width: 4 });

    // Roof ridge beam
    g.roundRect(-w * 0.38, -h * 1.28, w * 0.76, 12, 5)
      .fill(0x523722)
      .stroke({ color: 0x462d1c, width: 2.5 });

    // Hanging red lanterns
    for (const lx of [-w * 0.44, w * 0.44]) {
      g.circle(lx, -h * 0.54, 9).fill(0xe45a47).stroke({ color: 0x462d1c, width: 2 });
      g.circle(lx, -h * 0.54, 15).fill({ color: 0xffb36b, alpha: 0.22 });
    }

    wrap.addChild(g);

    // Wooden plaque sign
    const sign = new Text({
      text: signText,
      style: new TextStyle({
        fontFamily: 'Lora, Georgia, serif',
        fontSize: 13,
        fontWeight: '700',
        fill: 0xfff4d6,
        stroke: { color: 0x462d1c, width: 3.5 },
      }),
    });
    sign.anchor.set(0.5);
    sign.y = -h * 0.92;
    wrap.addChild(sign);

    wrap.position.set(cx, baseY);
    wrap.zIndex = baseY;
    this.entityLayer.addChild(wrap);
  }

  private addMarketStall(cx: number, baseY: number, awningColor: number, label: string): void {
    const wrap = new Container();
    const g = new Graphics();
    g.ellipse(0, 4, 78, 16).fill({ color: 0x2c2015, alpha: 0.26 });
    // Counter
    g.roundRect(-68, -42, 136, 42, 6).fill(0xa97244).stroke({ color: 0x462d1c, width: 3 });
    // Wooden poles
    g.rect(-62, -96, 8, 60).fill(0x6e4628);
    g.rect(54, -96, 8, 60).fill(0x6e4628);
    // Goods on counter
    g.circle(-36, -46, 9).fill(0x7ac48b).stroke({ color: 0x462d1c, width: 2 });
    g.circle(-12, -46, 8).fill(0xf2cb6c).stroke({ color: 0x462d1c, width: 2 });
    g.circle(16, -46, 9).fill(0x7cb6d9).stroke({ color: 0x462d1c, width: 2 });
    g.circle(40, -46, 8).fill(0xe88a78).stroke({ color: 0x462d1c, width: 2 });
    // Sloped cloth awning
    g.poly([-78, -82, -64, -114, 64, -114, 78, -82])
      .fill(awningColor)
      .stroke({ color: 0x462d1c, width: 3.5 });
    // Cream stripes
    for (let sx = -42; sx <= 42; sx += 28) {
      g.rect(sx - 5, -112, 10, 28).fill({ color: 0xfff4dd, alpha: 0.45 });
    }
    wrap.addChild(g);

    const txt = new Text({
      text: label,
      style: new TextStyle({
        fontFamily: 'Nunito, sans-serif',
        fontSize: 12,
        fontWeight: '800',
        fill: 0xfffaf0,
        stroke: { color: 0x462d1c, width: 3 },
      }),
    });
    txt.anchor.set(0.5);
    txt.y = -98;
    wrap.addChild(txt);

    wrap.position.set(cx, baseY);
    wrap.zIndex = baseY;
    this.entityLayer.addChild(wrap);
  }

  private addNpc(x: number, y: number, name: string, robeColor: number, hairColor: number): void {
    const wrap = new Container();
    const g = new Graphics();

    g.ellipse(0, 2, 20, 7).fill({ color: 0x2c2015, alpha: 0.3 });
    // Chibi body
    g.roundRect(-16, -42, 32, 38, 12).fill(robeColor).stroke({ color: 0x462d1c, width: 3 });
    g.rect(-15, -24, 30, 6).fill(0xe6c373);
    // Chibi head
    g.circle(0, -56, 18).fill(0xfde1c2).stroke({ color: 0x462d1c, width: 3 });
    // Hair & bun
    g.arc(0, -58, 18, Math.PI, Math.PI * 2).fill(hairColor).stroke({ color: 0x462d1c, width: 2.5 });
    g.circle(0, -78, 8).fill(hairColor).stroke({ color: 0x462d1c, width: 2.5 });
    // Eyes & smile
    g.circle(-6, -54, 2.3).fill(0x462d1c);
    g.circle(6, -54, 2.3).fill(0x462d1c);
    g.arc(0, -49, 4, 0.15, Math.PI - 0.15).stroke({ color: 0x462d1c, width: 2 });

    wrap.addChild(g);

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
    lbl.y = -90;
    wrap.addChild(lbl);

    wrap.position.set(x, y);
    wrap.zIndex = y;
    this.entityLayer.addChild(wrap);
  }

  private addSwordStele(x: number, y: number): void {
    const wrap = new Container();
    const g = new Graphics();
    g.ellipse(0, 4, 52, 16).fill({ color: 0x2c2015, alpha: 0.28 });
    // Stone pedestal
    g.roundRect(-42, -24, 84, 26, 8).fill(0x8e998e).stroke({ color: 0x462d1c, width: 3 });
    // Tall carved stele
    g.roundRect(-24, -112, 48, 92, 10).fill(0xa8b3a6).stroke({ color: 0x462d1c, width: 3.5 });
    // Glowing rune slash
    g.moveTo(-6, -94).lineTo(8, -44).stroke({ color: 0x9cf0d0, width: 4 });
    g.circle(1, -68, 26).fill({ color: 0x8be6c4, alpha: 0.18 });
    wrap.addChild(g);

    const lbl = new Text({
      text: '⚔️ Bia Kiếm Ý',
      style: new TextStyle({
        fontFamily: 'Lora, Georgia, serif',
        fontSize: 13,
        fontWeight: '700',
        fill: 0xe9fff6,
        stroke: { color: 0x325243, width: 3.5 },
      }),
    });
    lbl.anchor.set(0.5, 1);
    lbl.y = -118;
    wrap.addChild(lbl);

    wrap.position.set(x, y);
    wrap.zIndex = y;
    this.entityLayer.addChild(wrap);
  }

  private addTree(x: number, y: number, isPeach: boolean): void {
    const wrap = new Container();
    const g = new Graphics();
    g.ellipse(0, 4, 42, 14).fill({ color: 0x2c2015, alpha: 0.25 });
    // Trunk
    g.roundRect(-10, -54, 20, 56, 6).fill(0x7c5032).stroke({ color: 0x462d1c, width: 3 });
    // Canopy puffs
    const mainCol = isPeach ? 0xf2a7b0 : 0x6ba66c;
    const hiCol = isPeach ? 0xfbd0d5 : 0x8bc280;
    g.circle(-24, -74, 28).fill(mainCol).stroke({ color: 0x462d1c, width: 3 });
    g.circle(24, -74, 28).fill(mainCol).stroke({ color: 0x462d1c, width: 3 });
    g.circle(0, -96, 34).fill(hiCol).stroke({ color: 0x462d1c, width: 3 });
    wrap.addChild(g);
    wrap.position.set(x, y);
    wrap.zIndex = y;
    this.entityLayer.addChild(wrap);
  }

  private addBambooCluster(x: number, y: number): void {
    const wrap = new Container();
    const g = new Graphics();
    g.ellipse(0, 2, 26, 9).fill({ color: 0x243b28, alpha: 0.25 });
    for (const [ox, h] of [[-12, 118], [2, 138], [14, 108]]) {
      g.roundRect(ox - 4, -h, 8, h, 3).fill(0x528f5e).stroke({ color: 0x2c4d34, width: 2 });
      for (let seg = 24; seg < h - 12; seg += 24) {
        g.moveTo(ox - 5, -seg).lineTo(ox + 5, -seg).stroke({ color: 0x89c487, width: 2 });
      }
      g.ellipse(ox + 10, -h + 12, 12, 4.5).fill(0x6eb374);
      g.ellipse(ox - 10, -h + 26, 11, 4).fill(0x6eb374);
    }
    wrap.addChild(g);
    wrap.position.set(x, y);
    wrap.zIndex = y;
    this.entityLayer.addChild(wrap);
    this.swayProps.push({ node: wrap, phase: Math.random() * Math.PI * 2, amp: 0.025 });
  }

  private buildAmbientMotes(): void {
    for (let i = 0; i < 36; i++) {
      const g = new Graphics();
      const isPetal = i % 3 === 0;
      if (isPetal) {
        g.ellipse(0, 0, 5, 2.5).fill({ color: 0xf7b0b8, alpha: 0.8 });
      } else {
        g.circle(0, 0, 2.5 + Math.random() * 2).fill({
          color: i % 2 === 0 ? 0xf6d57c : 0x93ddb6,
          alpha: 0.72,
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
