import { Application, Assets, Container, Graphics, Sprite, Text, TextStyle, Texture } from 'pixi.js';

export type ExpressionKey = 'thien' | 'cuoi_nhe' | 'cuoi_to' | 'ngac_nhien';

interface QiOrb {
  gfx: Graphics;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  toCenter: boolean;
}

interface FloatingLabel {
  txt: Text;
  vy: number;
  life: number;
}

interface AmbientMote {
  gfx: Graphics;
  speedY: number;
  driftPhase: number;
  baseX: number;
}

export class CultivationStage {
  private app = new Application();
  private bgSprite: Sprite | null = null;
  private charSprite: Sprite | null = null;
  private potSprite: Sprite | null = null;
  private potGlow: Graphics | null = null;
  private auraRing: Graphics | null = null;
  private shockwave: Graphics | null = null;
  private shockLife = 0;

  private textures: Record<ExpressionKey, Texture> = {} as Record<ExpressionKey, Texture>;
  private orbs: QiOrb[] = [];
  private floats: FloatingLabel[] = [];
  private motes: AmbientMote[] = [];
  private fxLayer = new Container();

  private elapsed = 0;
  private tapPop = 0;
  private seedReady = false;
  private exprTimer: number | null = null;
  private onTapStage: (x: number, y: number) => void;
  private onTapPot: () => void;

  constructor(onTapStage: (x: number, y: number) => void, onTapPot: () => void) {
    this.onTapStage = onTapStage;
    this.onTapPot = onTapPot;
  }

  async mount(host: HTMLElement): Promise<void> {
    await this.app.init({
      resizeTo: host,
      backgroundAlpha: 0,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });
    host.appendChild(this.app.canvas);

    const [bgTex, thienTex, cuoiNheTex, cuoiToTex, ngacNhienTex, potTex] = await Promise.all([
      Assets.load<Texture>('./art/hero_bg.jpg'),
      Assets.load<Texture>('./art/van_sinh_thien.png'),
      Assets.load<Texture>('./art/van_sinh_cuoi_nhe.png'),
      Assets.load<Texture>('./art/van_sinh_cuoi_to.png'),
      Assets.load<Texture>('./art/van_sinh_ngac_nhien.png'),
      Assets.load<Texture>('./art/hat_giong_ky_la.png'),
    ]);

    this.textures = {
      thien: thienTex,
      cuoi_nhe: cuoiNheTex,
      cuoi_to: cuoiToTex,
      ngac_nhien: ngacNhienTex,
    };

    // Background
    this.bgSprite = new Sprite(bgTex);
    this.bgSprite.anchor.set(0.5);
    this.app.stage.addChild(this.bgSprite);

    // Subtle warm bottom gradient vignette
    const vignette = new Graphics();
    vignette.rect(0, 0, 1000, 1000).fill({ color: 0x462d1c, alpha: 0.12 });
    this.app.stage.addChild(vignette);

    // Ambient floating spirit motes
    for (let i = 0; i < 16; i++) {
      const g = new Graphics();
      const color = i % 2 === 0 ? 0xf6cf73 : 0x8fd1ad;
      g.circle(0, 0, 2 + Math.random() * 2.5).fill({ color, alpha: 0.72 });
      const bx = Math.random() * this.app.screen.width;
      g.x = bx;
      g.y = Math.random() * this.app.screen.height;
      this.app.stage.addChild(g);
      this.motes.push({
        gfx: g,
        speedY: 10 + Math.random() * 14,
        driftPhase: Math.random() * Math.PI * 2,
        baseX: bx,
      });
    }

    // Aura ring under Diep Van Sinh
    this.auraRing = new Graphics();
    this.auraRing.ellipse(0, 0, 62, 18).fill({ color: 0xf6cf73, alpha: 0.42 });
    this.auraRing.ellipse(0, 0, 44, 12).fill({ color: 0x7bc29c, alpha: 0.35 });
    this.app.stage.addChild(this.auraRing);

    // Shockwave ring for breakthrough
    this.shockwave = new Graphics();
    this.shockwave.visible = false;
    this.app.stage.addChild(this.shockwave);

    // Diep Van Sinh
    this.charSprite = new Sprite(thienTex);
    this.charSprite.anchor.set(0.5, 1);
    this.app.stage.addChild(this.charSprite);

    // Mysterious Seed Pot + glow
    this.potGlow = new Graphics();
    this.potGlow.circle(0, 0, 38).fill({ color: 0xf6cf73, alpha: 0.35 });
    this.potGlow.visible = false;
    this.app.stage.addChild(this.potGlow);

    this.potSprite = new Sprite(potTex);
    this.potSprite.anchor.set(0.5, 1);
    this.potSprite.eventMode = 'static';
    this.potSprite.cursor = 'pointer';
    this.potSprite.on('pointerdown', (e) => {
      e.stopPropagation();
      this.onTapPot();
    });
    this.app.stage.addChild(this.potSprite);

    this.app.stage.addChild(this.fxLayer);

    // Stage pointer interaction
    this.app.stage.eventMode = 'static';
    this.app.stage.hitArea = this.app.screen;
    this.app.stage.on('pointerdown', (e) => {
      this.onTapStage(e.global.x, e.global.y);
    });

    this.layout();
    this.app.renderer.on('resize', () => {
      this.app.stage.hitArea = this.app.screen;
      this.layout();
    });

    this.app.ticker.add((ticker) => this.update(ticker.deltaMS / 1000));
  }

  private layout(): void {
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    if (this.bgSprite) {
      const scale = Math.max(w / this.bgSprite.texture.width, h / this.bgSprite.texture.height);
      this.bgSprite.scale.set(scale);
      this.bgSprite.position.set(w / 2, h / 2);
    }
    const groundY = h - 14;
    if (this.charSprite) {
      const targetH = Math.min(168, h * 0.68);
      const s = targetH / this.charSprite.texture.height;
      this.charSprite.scale.set(s);
      this.charSprite.position.set(w * 0.44, groundY);
    }
    if (this.auraRing) {
      this.auraRing.position.set(w * 0.44, groundY - 8);
    }
    if (this.potSprite) {
      const potH = Math.min(82, h * 0.34);
      const ps = potH / this.potSprite.texture.height;
      this.potSprite.scale.set(ps);
      this.potSprite.position.set(w * 0.72, groundY - 2);
      if (this.potGlow) {
        this.potGlow.position.set(w * 0.72, groundY - potH * 0.55);
      }
    }
  }

  setSeedReady(ready: boolean): void {
    this.seedReady = ready;
    if (this.potGlow) this.potGlow.visible = ready;
  }

  setExpression(key: ExpressionKey, durationMs = 2000): void {
    if (!this.charSprite || !this.textures[key]) return;
    this.charSprite.texture = this.textures[key];
    if (this.exprTimer !== null) window.clearTimeout(this.exprTimer);
    if (key !== 'thien') {
      this.exprTimer = window.setTimeout(() => {
        if (this.charSprite) this.charSprite.texture = this.textures.thien;
      }, durationMs);
    }
  }

  spawnTapFeedback(x: number, y: number, label: string): void {
    this.tapPop = 1;
    // Floating text
    const txt = new Text({
      text: label,
      style: new TextStyle({
        fontFamily: 'Nunito, sans-serif',
        fontSize: 16,
        fontWeight: '800',
        fill: 0xfffaf0,
        stroke: { color: 0x462d1c, width: 4 },
      }),
    });
    txt.anchor.set(0.5);
    txt.position.set(x, Math.max(36, y - 8));
    this.fxLayer.addChild(txt);
    this.floats.push({ txt, vy: -52, life: 0.85 });

    // Glowing Qi orbs converging on Diep Van Sinh
    for (let i = 0; i < 4; i++) {
      const g = new Graphics();
      g.circle(0, 0, 3.5 + Math.random() * 2).fill({ color: i % 2 === 0 ? 0xf6cf73 : 0x7fd1a5 });
      g.position.set(x + (Math.random() - 0.5) * 26, y + (Math.random() - 0.5) * 20);
      this.fxLayer.addChild(g);
      this.orbs.push({
        gfx: g,
        vx: (Math.random() - 0.5) * 70,
        vy: -40 - Math.random() * 40,
        life: 0.65,
        maxLife: 0.65,
        toCenter: true,
      });
    }
  }

  playBreakthroughBurst(): void {
    this.shockLife = 0.9;
    const cx = this.app.screen.width * 0.44;
    const cy = this.app.screen.height * 0.58;
    for (let i = 0; i < 20; i++) {
      const ang = (Math.PI * 2 * i) / 20;
      const spd = 70 + Math.random() * 90;
      const g = new Graphics();
      g.circle(0, 0, 4 + Math.random() * 3).fill({ color: i % 2 === 0 ? 0xf6cf73 : 0xfffaf0 });
      g.position.set(cx, cy);
      this.fxLayer.addChild(g);
      this.orbs.push({
        gfx: g,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: 0.9,
        maxLife: 0.9,
        toCenter: false,
      });
    }
  }

  private update(dt: number): void {
    this.elapsed += dt;
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    const groundY = h - 14;

    // Breathing bob + tap pop for Diep Van Sinh
    if (this.charSprite) {
      const bob = Math.sin(this.elapsed * 2.1) * 4.5;
      this.tapPop = Math.max(0, this.tapPop - dt * 6);
      this.charSprite.y = groundY + bob - this.tapPop * 5;
    }

    if (this.auraRing) {
      const s = 1 + Math.sin(this.elapsed * 2.6) * 0.06 + this.tapPop * 0.24;
      this.auraRing.scale.set(s);
    }

    // Pot ready bounce
    if (this.potSprite) {
      const bounce = this.seedReady ? Math.abs(Math.sin(this.elapsed * 4.2)) * 6 : 0;
      this.potSprite.y = groundY - 2 - bounce;
      if (this.potGlow && this.seedReady) {
        this.potGlow.scale.set(0.95 + Math.sin(this.elapsed * 4.2) * 0.18);
      }
    }

    // Breakthrough shockwave
    if (this.shockwave && this.shockLife > 0) {
      this.shockLife = Math.max(0, this.shockLife - dt);
      const t = 1 - this.shockLife / 0.9;
      this.shockwave.visible = this.shockLife > 0;
      this.shockwave.clear();
      this.shockwave
        .circle(w * 0.44, h * 0.58, 18 + t * 140)
        .stroke({ color: 0xf6cf73, width: 5 * (1 - t), alpha: 1 - t });
    }

    // Ambient motes
    for (const m of this.motes) {
      m.gfx.y -= m.speedY * dt;
      m.gfx.x = m.baseX + Math.sin(this.elapsed * 1.1 + m.driftPhase) * 14;
      if (m.gfx.y < -10) {
        m.gfx.y = h + 10;
        m.baseX = Math.random() * w;
      }
    }

    // Qi orbs
    const targetX = w * 0.44;
    const targetY = groundY - 75;
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      o.life -= dt;
      if (o.life <= 0) {
        o.gfx.destroy();
        this.orbs.splice(i, 1);
        continue;
      }
      if (o.toCenter) {
        o.gfx.x += (targetX - o.gfx.x) * Math.min(1, dt * 6.5) + o.vx * dt * 0.35;
        o.gfx.y += (targetY - o.gfx.y) * Math.min(1, dt * 6.5) + o.vy * dt * 0.35;
      } else {
        o.gfx.x += o.vx * dt;
        o.gfx.y += o.vy * dt;
      }
      o.gfx.alpha = o.life / o.maxLife;
    }

    // Floating labels
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.life -= dt;
      if (f.life <= 0) {
        f.txt.destroy();
        this.floats.splice(i, 1);
        continue;
      }
      f.txt.y += f.vy * dt;
      f.txt.alpha = Math.min(1, f.life / 0.45);
    }
  }
}
