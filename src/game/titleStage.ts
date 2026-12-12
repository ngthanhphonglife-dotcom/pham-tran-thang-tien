import { Application, Assets, Container, Graphics, Sprite, Text, TextStyle, Texture } from 'pixi.js';
import {
  CharacterAnimSet,
  VillageAssetPack,
  VillageWorld,
  slice24FrameAtlas,
} from './villageWorld';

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
  private sunRays: Graphics | null = null;
  private clouds: Cloud[] = [];
  private motes: Mote[] = [];
  private titleEnsemble = new Container();
  private titleHeroes: Array<{ sp: Sprite; baseY: number; phase: number }> = [];
  private auraRing: Graphics | null = null;
  private charContainer = new Container();
  private charSprite: Sprite | null = null;
  private placeholderBadge: Container | null = null;
  private fxLayer = new Container();
  private orbs: BurstOrb[] = [];
  private floats: FloatText[] = [];

  private loadedTextures = new Map<string, Texture>();
  private animSets = new Map<string, CharacterAnimSet>();
  private mode: SceneMode = 'loading';
  private elapsed = 0;
  private bounce = 0;
  private onCharacterTap: (x: number, y: number) => void;

  constructor(onCharacterTap: (x: number, y: number) => void) {
    this.onCharacterTap = onCharacterTap;
  }

  async mount(host: HTMLElement, onProgress?: (pct: number) => void): Promise<void> {
    onProgress?.(10);
    await this.app.init({
      resizeTo: host,
      backgroundColor: 0xb9cf8e,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });
    host.appendChild(this.app.canvas);
    onProgress?.(22);

    const bgTex = await Assets.load<Texture>('./art/title_bg.jpg');
    onProgress?.(34);
    const [vanSinhTex, toMienTex, lamThanhDaoTex, thamThanhYTex] = await Promise.all([
      Assets.load<Texture>('./art/van_sinh_dung.png'),
      Assets.load<Texture>('./art/to_mien_dung.png'),
      Assets.load<Texture>('./art/lam_thanh_dao_dung.png'),
      Assets.load<Texture>('./art/tham_thanh_y_dung.png'),
    ]);
    onProgress?.(54);

    // Load 24-frame multi-angle animation sheets
    const [animVanSinh, animLamThanhDao] = await Promise.all([
      Assets.load<Texture>('./art/anim_diep_van_sinh.png'),
      Assets.load<Texture>('./art/anim_lam_thanh_dao.png'),
    ]);
    this.animSets.set('diep_van_sinh', slice24FrameAtlas(animVanSinh));
    this.animSets.set('lam_thanh_dao', slice24FrameAtlas(animLamThanhDao));
    onProgress?.(72);

    // Load hand-drawn 2.5D village buildings, props & NPCs
    const [
      seedPot,
      bldgHome,
      bldgYquan,
      bldgTraquan,
      bldgStall,
      propBridge,
      propPeachTree,
      propBamboo,
      propSwordStele,
      propLantern,
      npcDuocSu,
      npcTraChu,
      npcChuSap,
    ] = await Promise.all([
      Assets.load<Texture>('./art/hat_giong_ky_la.png'),
      Assets.load<Texture>('./art/bldg_home.png'),
      Assets.load<Texture>('./art/bldg_yquan.png'),
      Assets.load<Texture>('./art/bldg_traquan.png'),
      Assets.load<Texture>('./art/bldg_stall.png'),
      Assets.load<Texture>('./art/prop_bridge.png'),
      Assets.load<Texture>('./art/prop_peach_tree.png'),
      Assets.load<Texture>('./art/prop_bamboo.png'),
      Assets.load<Texture>('./art/prop_sword_stele.png'),
      Assets.load<Texture>('./art/prop_lantern.png'),
      Assets.load<Texture>('./art/npc_duoc_su.png'),
      Assets.load<Texture>('./art/npc_tra_chu.png'),
      Assets.load<Texture>('./art/npc_chu_sap.png'),
    ]);
    onProgress?.(100);

    this.loadedTextures.set('./art/van_sinh_dung.png', vanSinhTex);
    this.loadedTextures.set('./art/to_mien_dung.png', toMienTex);
    this.loadedTextures.set('./art/lam_thanh_dao_dung.png', lamThanhDaoTex);
    this.loadedTextures.set('./art/tham_thanh_y_dung.png', thamThanhYTex);

    this.app.stage.addChild(this.showcaseRoot);

    // Deep-depth scenic backdrop
    this.bgSprite = new Sprite(bgTex);
    this.bgSprite.anchor.set(0.5);
    this.showcaseRoot.addChild(this.bgSprite);

    // Soft golden volumetric sun rays for atmospheric depth
    this.sunRays = new Graphics();
    for (let i = 0; i < 3; i++) {
      const x = 180 + i * 240;
      this.sunRays.poly([x, 0, x + 110, 0, x - 90, 520, x - 200, 520]).fill({ color: 0xfff5cf, alpha: 0.09 });
    }
    this.showcaseRoot.addChild(this.sunRays);

    // Two-depth drifting clouds
    const cloudLayer = new Container();
    for (let i = 0; i < 5; i++) {
      const g = new Graphics();
      const cw = 115 + i * 32;
      g.ellipse(0, 0, cw * 0.5, 22).fill({ color: 0xfffaf0, alpha: 0.36 });
      g.ellipse(-cw * 0.24, 6, cw * 0.3, 16).fill({ color: 0xfffaf0, alpha: 0.3 });
      g.ellipse(cw * 0.24, 5, cw * 0.28, 15).fill({ color: 0xfffaf0, alpha: 0.3 });
      g.x = Math.random() * this.app.screen.width;
      g.y = 26 + i * 24;
      cloudLayer.addChild(g);
      this.clouds.push({ gfx: g, speed: 5 + i * 2.4, width: cw });
    }
    this.showcaseRoot.addChild(cloudLayer);

    // Title Screen 4-Hero Ensemble (standing cheerfully on the left foreground)
    const heroTextures = [vanSinhTex, toMienTex, lamThanhDaoTex, thamThanhYTex];
    heroTextures.forEach((tex, idx) => {
      const wrap = new Container();
      const sh = new Graphics();
      sh.ellipse(0, 2, 28, 9).fill({ color: 0x2c2015, alpha: 0.3 });
      wrap.addChild(sh);
      const sp = new Sprite(tex);
      sp.anchor.set(0.5, 0.96);
      wrap.addChild(sp);
      this.titleEnsemble.addChild(wrap);
      this.titleHeroes.push({ sp, baseY: 0, phase: idx * 1.15 });
    });
    this.showcaseRoot.addChild(this.titleEnsemble);

    // Floating spirit motes & peach petals
    for (let i = 0; i < 28; i++) {
      const g = new Graphics();
      const isPetal = i % 3 === 0;
      if (isPetal) {
        g.ellipse(0, 0, 5, 2.6).fill({ color: 0xf6a6ae, alpha: 0.8 });
      } else {
        g.circle(0, 0, 2 + Math.random() * 2.4).fill({
          color: i % 2 === 0 ? 0xf6cf73 : 0x8fd1ad,
          alpha: 0.76,
        });
      }
      const bx = Math.random() * this.app.screen.width;
      g.x = bx;
      g.y = Math.random() * this.app.screen.height;
      this.showcaseRoot.addChild(g);
      this.motes.push({
        gfx: g,
        speedY: isPetal ? -13 - Math.random() * 10 : 10 + Math.random() * 14,
        speedX: isPetal ? 11 + Math.random() * 8 : 0,
        phase: Math.random() * Math.PI * 2,
        baseX: bx,
      });
    }

    // Single character showcase container (Character Select & Prologue)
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

    // Phase 2+: Full Chibi 2.5D Thanh Khê Thôn World
    const pack: VillageAssetPack = {
      seedPot,
      bldgHome,
      bldgYquan,
      bldgTraquan,
      bldgStall,
      propBridge,
      propPeachTree,
      propBamboo,
      propSwordStele,
      propLantern,
      npcDuocSu,
      npcTraChu,
      npcChuSap,
    };
    this.village = new VillageWorld(vanSinhTex, pack);
    this.app.stage.addChild(this.village.root);

    this.layout();
    this.app.renderer.on('resize', () => this.layout());
    this.app.ticker.add((ticker) => this.update(ticker.deltaMS / 1000));
  }

  getVillage(): VillageWorld | null {
    return this.village;
  }

  enterVillage(
    characterId: string,
    spritePath: string | null,
    daoHieu: string,
    startX?: number,
    startY?: number
  ): void {
    if (!this.village) return;
    const tex =
      (spritePath && this.loadedTextures.get(spritePath)) ||
      this.loadedTextures.get('./art/van_sinh_dung.png')!;
    const animSet = this.animSets.get(characterId) ?? null;
    this.village.setPlayer(tex, animSet, daoHieu, startX, startY);
    this.village.snapCamera(this.app.screen.width, this.app.screen.height);
  }

  setMode(mode: SceneMode): void {
    this.mode = mode;
    const isVillage = mode === 'hub';
    this.showcaseRoot.visible = !isVillage;
    if (this.village) {
      this.village.root.visible = isVillage;
    }
    this.titleEnsemble.visible = mode === 'title';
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
      iconTxt.y = -112;
      wrap.addChild(iconTxt);

      this.placeholderBadge = wrap;
      this.charContainer.addChild(wrap);
    }

    this.triggerBounce();
    this.layout();
  }

  triggerBounce(): void {
    this.bounce = 1;
    const pos = this.charContainer.getGlobalPosition();
    this.spawnBurst(pos.x, pos.y - 95);
  }

  spawnFloatingText(screenX: number, screenY: number, label: string): void {
    const txt = new Text({
      text: label,
      style: new TextStyle({
        fontFamily: 'Nunito, sans-serif',
        fontSize: 18,
        fontWeight: '800',
        fill: 0xfff2c2,
        stroke: { color: 0x462d1c, width: 4 },
      }),
    });
    txt.anchor.set(0.5);
    txt.x = screenX;
    txt.y = screenY - 24;
    this.fxLayer.addChild(txt);
    this.floats.push({ txt, vy: -42, life: 1.0 });
    this.spawnBurst(screenX, screenY);
  }

  private spawnBurst(x: number, y: number): void {
    for (let i = 0; i < 8; i++) {
      const g = new Graphics();
      const color = i % 2 === 0 ? 0xf6cf73 : 0x7bc29c;
      g.circle(0, 0, 3.2 + Math.random() * 2.5).fill({ color, alpha: 0.9 });
      g.x = x;
      g.y = y;
      this.fxLayer.addChild(g);
      const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
      const spd = 45 + Math.random() * 65;
      this.orbs.push({
        gfx: g,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 20,
        life: 0.55,
        maxLife: 0.55,
      });
    }
  }

  private layout(): void {
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    if (this.bgSprite) {
      const scale = Math.max(w / this.bgSprite.texture.width, h / this.bgSprite.texture.height) * 1.05;
      this.bgSprite.scale.set(scale);
      this.bgSprite.position.set(w / 2, h / 2);
    }

    // Position 4 heroes neatly along the left/lower-center foreground on Title Screen
    const heroH = Math.min(185, h * 0.46);
    const spacing = Math.min(92, w * 0.115);
    const startX = Math.max(76, w * 0.12);
    const baseLineY = h * 0.91;
    this.titleHeroes.forEach((item, i) => {
      const parent = item.sp.parent;
      if (parent) {
        parent.position.set(startX + i * spacing, baseLineY + (i % 2 === 0 ? 0 : -10));
      }
      const s = heroH / item.sp.texture.height;
      item.sp.scale.set(s);
    });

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

    // Gentle multi-layer parallax breathing
    if (this.bgSprite) {
      this.bgSprite.x = w / 2 + Math.sin(this.elapsed * 0.24) * 10;
      this.bgSprite.y = h / 2 + Math.cos(this.elapsed * 0.18) * 5;
    }
    if (this.sunRays) {
      this.sunRays.alpha = 0.75 + Math.sin(this.elapsed * 0.7) * 0.22;
    }

    // Clouds drift
    for (const c of this.clouds) {
      c.gfx.x += c.speed * dt;
      if (c.gfx.x - c.width > w) c.gfx.x = -c.width;
    }

    // Title Screen 4-hero ensemble gentle idle breathing
    if (this.titleEnsemble.visible) {
      for (const hero of this.titleHeroes) {
        hero.sp.y = Math.sin(this.elapsed * 2.1 + hero.phase) * 3.5;
      }
    }

    // Motes & petals
    for (const m of this.motes) {
      m.gfx.y -= m.speedY * dt;
      m.gfx.x += m.speedX * dt + Math.sin(this.elapsed * 1.1 + m.phase) * 0.24;
      if (m.speedY > 0 && m.gfx.y < -12) {
        m.gfx.y = h + 12;
        m.gfx.x = Math.random() * w;
      } else if (m.speedY < 0 && m.gfx.y > h + 12) {
        m.gfx.y = -12;
        m.gfx.x = Math.random() * w;
      }
      if (m.gfx.x > w + 12) m.gfx.x = -12;
    }

    // Character showcase idle bob + bounce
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

    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.life -= dt;
      if (f.life <= 0) {
        f.txt.destroy();
        this.floats.splice(i, 1);
        continue;
      }
      f.txt.y += f.vy * dt;
      f.txt.alpha = Math.min(1, f.life * 1.6);
    }
  }
}
