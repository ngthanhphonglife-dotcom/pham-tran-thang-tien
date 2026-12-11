import { Application, Assets, Container, Graphics, Sprite, Text, TextStyle, Texture } from 'pixi.js';
import { VillageWorld } from './villageWorld';

export type SceneMode = 'loading' | 'title' | 'select' | 'prologue' | 'hub';

interface Mote {
  gfx: Graphics;
  speedY: number;
  speedX: number;
  phase: number;
  baseX: number;
}

interface Cloud {
  gfx: Graphics;
  speed: number;
  width: number;
}

interface BurstOrb {
  gfx: Graphics;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface FloatText {
  txt: Text;
  vy: number;
  life: number;
}

export class WorldStage {
  private app = new Application();
  private showcaseRoot = new Container();
  private village: VillageWorld | null = null;
  private bgSprite: Sprite | null = null;
  private clouds: Cloud[] = [];
  private motes: Mote[] = [];
  private auraRing: Graphics | null = null;
  private charContainer = new Container();
  private charSprite: Sprite | null = null;
  private placeholderBadge: Container | null = null;
  private fxLayer = new Container();
  private orbs: BurstOrb[] = [];
  private floats: FloatText[] = [];

  private loadedTextures = new Map<string, Texture>();
  private mode: SceneMode = 'loading';
  private elapsed = 0;
  private bounce = 0;
  private onCharacterTap: (x: number, y: number) => void;

  constructor(onCharacterTap: (x: number, y: number) => void) {
    this.onCharacterTap = onCharacterTap;
  }

  async mount(host: HTMLElement, onProgress?: (pct: number) => void): Promise<void> {
    onProgress?.(12);
    await this.app.init({
      resizeTo: host,
      backgroundColor: 0xb9cf8e,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });
    host.appendChild(this.app.canvas);
    onProgress?.(32);

    const bgTex = await Assets.load<Texture>('./art/hero_bg.jpg');
    onProgress?.(46);
    const vanSinhTex = await Assets.load<Texture>('./art/van_sinh_dung.png');
    onProgress?.(58);
    const toMienTex = await Assets.load<Texture>('./art/to_mien_dung.png');
    onProgress?.(70);
    const lamThanhDaoTex = await Assets.load<Texture>('./art/lam_thanh_dao_dung.png');
    onProgress?.(82);
    const thamThanhYTex = await Assets.load<Texture>('./art/tham_thanh_y_dung.png');
    onProgress?.(92);
    let seedPotTex: Texture | null = null;
    try {
      seedPotTex = await Assets.load<Texture>('./art/hat_giong_ky_la.png');
    } catch {
      seedPotTex = null;
    }
    onProgress?.(100);
    this.loadedTextures.set('./art/van_sinh_dung.png', vanSinhTex);
    this.loadedTextures.set('./art/to_mien_dung.png', toMienTex);
    this.loadedTextures.set('./art/lam_thanh_dao_dung.png', lamThanhDaoTex);
    this.loadedTextures.set('./art/tham_thanh_y_dung.png', thamThanhYTex);

    this.app.stage.addChild(this.showcaseRoot);

    // Scenic backdrop
    this.bgSprite = new Sprite(bgTex);
    this.bgSprite.anchor.set(0.5);
    this.showcaseRoot.addChild(this.bgSprite);

    // Drifting clouds
    const cloudLayer = new Container();
    for (let i = 0; i < 4; i++) {
      const g = new Graphics();
      const cw = 110 + i * 35;
      g.ellipse(0, 0, cw * 0.5, 22).fill({ color: 0xfffaf0, alpha: 0.42 });
      g.ellipse(-cw * 0.24, 6, cw * 0.3, 16).fill({ color: 0xfffaf0, alpha: 0.36 });
      g.ellipse(cw * 0.24, 5, cw * 0.28, 15).fill({ color: 0xfffaf0, alpha: 0.36 });
      g.x = Math.random() * this.app.screen.width;
      g.y = 32 + i * 26;
      cloudLayer.addChild(g);
      this.clouds.push({ gfx: g, speed: 6 + i * 2.5, width: cw });
    }
    this.showcaseRoot.addChild(cloudLayer);

    // Floating spirit motes & peach petals
    for (let i = 0; i < 24; i++) {
      const g = new Graphics();
      const isPetal = i % 4 === 0;
      if (isPetal) {
        g.ellipse(0, 0, 4.5, 2.5).fill({ color: 0xf4a6a0, alpha: 0.78 });
      } else {
        g.circle(0, 0, 2 + Math.random() * 2.4).fill({
          color: i % 2 === 0 ? 0xf6cf73 : 0x8fd1ad,
          alpha: 0.75,
        });
      }
      const bx = Math.random() * this.app.screen.width;
      g.x = bx;
      g.y = Math.random() * this.app.screen.height;
      this.showcaseRoot.addChild(g);
      this.motes.push({
        gfx: g,
        speedY: isPetal ? -12 - Math.random() * 10 : 10 + Math.random() * 14,
        speedX: isPetal ? 10 + Math.random() * 8 : 0,
        phase: Math.random() * Math.PI * 2,
        baseX: bx,
      });
    }

    // Character showcase container
    this.auraRing = new Graphics();
    this.auraRing.ellipse(0, 0, 74, 20).fill({ color: 0xf6cf73, alpha: 0.45 });
    this.auraRing.ellipse(0, 0, 52, 13).fill({ color: 0x7bc29c, alpha: 0.38 });
    this.charContainer.addChild(this.auraRing);

    this.charSprite = new Sprite(vanSinhTex);
    this.charSprite.anchor.set(0.5, 1);
    this.charSprite.eventMode = 'static';
    this.charSprite.cursor = 'pointer';
    this.charSprite.on('pointerdown', (e) => {
      e.stopPropagation();
      this.triggerBounce();
      this.onCharacterTap(e.global.x, e.global.y);
    });
    this.charContainer.addChild(this.charSprite);
    this.showcaseRoot.addChild(this.charContainer);
    this.showcaseRoot.addChild(this.fxLayer);

    // Phase 2: Top-down 2.5D Thanh Khê Thôn World
    this.village = new VillageWorld(vanSinhTex, seedPotTex);
    this.app.stage.addChild(this.village.root);

    this.layout();
    this.app.renderer.on('resize', () => this.layout());
    this.app.ticker.add((ticker) => this.update(ticker.deltaMS / 1000));
  }

  getVillage(): VillageWorld | null {
    return this.village;
  }

  enterVillage(spritePath: string | null, daoHieu: string, startX?: number, startY?: number): void {
    if (!this.village) return;
    const tex =
      (spritePath && this.loadedTextures.get(spritePath)) ||
      this.loadedTextures.get('./art/van_sinh_dung.png')!;
    this.village.setPlayer(tex, daoHieu, startX, startY);
    this.village.snapCamera(this.app.screen.width, this.app.screen.height);
  }

  setMode(mode: SceneMode): void {
    this.mode = mode;
    const isVillage = mode === 'hub';
    this.showcaseRoot.visible = !isVillage;
    if (this.village) {
      this.village.root.visible = isVillage;
    }
    this.charContainer.visible = mode === 'select' || mode === 'prologue';
    this.layout();
  }

  showCharacter(spritePath: string | null, emblem: string, accentHex: string): void {
    if (this.placeholderBadge) {
      this.placeholderBadge.destroy({ children: true });
      this.placeholderBadge = null;
    }

    if (spritePath && this.loadedTextures.has(spritePath) && this.charSprite) {
      this.charSprite.visible = true;
      this.charSprite.texture = this.loadedTextures.get(spritePath)!;
    } else if (this.charSprite) {
      this.charSprite.visible = false;
      // Clean warm chibi emblem medallion while full sprite is pending art quota
      const wrap = new Container();
      const colorNum = parseInt(accentHex.replace('#', ''), 16);
      const med = new Graphics();
      med.circle(0, -108, 66).fill({ color: 0xfffaf0, alpha: 0.96 }).stroke({ color: 0x462d1c, width: 4 });
      med.circle(0, -108, 55).fill({ color: colorNum, alpha: 0.2 });
      wrap.addChild(med);

      const iconTxt = new Text({
        text: emblem,
        style: new TextStyle({ fontSize: 52 }),
      });
      iconTxt.anchor.set(0.5);
      iconTxt.position.set(0, -114);
      wrap.addChild(iconTxt);

      const cap = new Text({
        text: 'Tạo hình đang vẽ',
        style: new TextStyle({
          fontFamily: 'Nunito, sans-serif',
          fontSize: 13,
          fontWeight: '800',
          fill: 0x462d1c,
        }),
      });
      cap.anchor.set(0.5);
      cap.position.set(0, -64);
      wrap.addChild(cap);

      wrap.eventMode = 'static';
      wrap.cursor = 'pointer';
      wrap.on('pointerdown', (e) => {
        e.stopPropagation();
        this.triggerBounce();
        this.onCharacterTap(e.global.x, e.global.y);
      });
      this.charContainer.addChild(wrap);
      this.placeholderBadge = wrap;
    }

    this.layout();
    this.playSwapSparkle();
  }

  triggerBounce(): void {
    this.bounce = 1;
  }

  spawnFloatingText(x: number, y: number, label: string): void {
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
    txt.position.set(x, Math.max(40, y - 10));
    this.fxLayer.addChild(txt);
    this.floats.push({ txt, vy: -48, life: 0.85 });
  }

  private playSwapSparkle(): void {
    const cx = this.charContainer.x;
    const cy = this.charContainer.y - 90;
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12;
      const spd = 45 + Math.random() * 55;
      const g = new Graphics();
      g.circle(0, 0, 3 + Math.random() * 2.5).fill({ color: i % 2 === 0 ? 0xf6cf73 : 0x8fd1ad });
      g.position.set(cx, cy);
      this.fxLayer.addChild(g);
      this.orbs.push({
        gfx: g,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 15,
        life: 0.6,
        maxLife: 0.6,
      });
    }
  }

  private layout(): void {
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    if (this.bgSprite) {
      const scale = Math.max((w + 24) / this.bgSprite.texture.width, (h + 24) / this.bgSprite.texture.height);
      this.bgSprite.scale.set(scale);
      this.bgSprite.position.set(w / 2, h / 2);
    }
    const charX = this.mode === 'select' ? w * 0.24 : w * 0.5;
    const charY = this.mode === 'select' ? h * 0.88 : h * 0.86;
    this.charContainer.position.set(charX, charY);

    if (this.charSprite) {
      const targetH = Math.min(240, h * 0.58);
      const s = targetH / this.charSprite.texture.height;
      this.charSprite.scale.set(s);
    }
  }

  private update(dt: number): void {
    this.elapsed += dt;
    const w = this.app.screen.width;
    const h = this.app.screen.height;

    if (this.mode === 'hub') {
      this.village?.update(Math.min(dt, 0.05), w, h);
      return;
    }

    // Gentle parallax breathing on background
    if (this.bgSprite) {
      this.bgSprite.x = w / 2 + Math.sin(this.elapsed * 0.22) * 8;
      this.bgSprite.y = h / 2 + Math.cos(this.elapsed * 0.18) * 4;
    }

    // Clouds drift
    for (const c of this.clouds) {
      c.gfx.x += c.speed * dt;
      if (c.gfx.x - c.width > w) c.gfx.x = -c.width;
    }

    // Motes & petals
    for (const m of this.motes) {
      m.gfx.y -= m.speedY * dt;
      m.gfx.x += m.speedX * dt + Math.sin(this.elapsed * 1.1 + m.phase) * 0.22;
      if (m.speedY > 0 && m.gfx.y < -12) {
        m.gfx.y = h + 12;
        m.gfx.x = Math.random() * w;
      } else if (m.speedY < 0 && m.gfx.y > h + 12) {
        m.gfx.y = -12;
        m.gfx.x = Math.random() * w;
      }
      if (m.gfx.x > w + 12) m.gfx.x = -12;
    }

    // Character idle bob + bounce
    this.bounce = Math.max(0, this.bounce - dt * 5);
    const bob = Math.sin(this.elapsed * 2.2) * 5;
    if (this.charSprite) {
      this.charSprite.y = bob - this.bounce * 12;
    }
    if (this.placeholderBadge) {
      this.placeholderBadge.y = bob - this.bounce * 12;
    }
    if (this.auraRing) {
      const s = 1 + Math.sin(this.elapsed * 2.5) * 0.06 + this.bounce * 0.18;
      this.auraRing.scale.set(s);
    }

    // Sparkle orbs
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      o.life -= dt;
      if (o.life <= 0) {
        o.gfx.destroy();
        this.orbs.splice(i, 1);
        continue;
      }
      o.gfx.x += o.vx * dt;
      o.gfx.y += o.vy * dt;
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
