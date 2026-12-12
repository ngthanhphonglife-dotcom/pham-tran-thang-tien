/**
 * Màn 3 — Character Select Living Scene (60fps) matching m3_select_master_concept 1:1
 * - Static locked background: m3_bg.jpg (Thanh Khê Village sunlit lotus pedestal courtyard)
 * - Rotating 3D-perspective lotus rune circle + rising golden spirit pillar on the pedestal
 * - Selected hero stands large on the lotus pedestal with:
 *   - Built-in support for 12-frame (2x6) signature animation sheets once provided
 *   - Living breathing, cheerful tap bounce, switch-in leap & per-hero signature VFX:
 *     * Diệp Vân Sinh: glowing emerald Mysterious Seed aura & rising verdant sparks
 *     * Tô Miên: floating golden musical notes (♪ ♫) rising from the guqin
 *     * Lâm Thanh Dao: swirling luminous herb-petal dust & healing motes
 *     * Thẩm Thanh Y: crisp silver-jade crescent sword-qi slash arcs on select/tap
 * - Natural ambient life: breathing sunrise glow, distant cottage smoke & drifting peach petals
 */

export type HeroId = 'diep_van_sinh' | 'to_mien' | 'lam_thanh_dao' | 'tham_mac';

function loadImage(src: string): HTMLImageElement {
  const img = new Image();
  img.src = src;
  return img;
}

function ready(img: HTMLImageElement | undefined): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

interface HeroVisualSpec {
  id: HeroId;
  img: HTMLImageElement;
  animSheet?: HTMLImageElement; // Optional 2x6 (12-frame) signature sprite sheet
  hFrac: number;
  ringPrimary: string;
  ringSecondary: string;
  auraRgb: string;
  glowOffset?: [number, number];
}

interface FloatingVfx {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  kind: 'spark' | 'note' | 'leaf';
  symbol?: string;
  color: string;
  phase: number;
}

interface SwordSlash {
  life: number;
  maxLife: number;
  dir: number;
}

export class SelectScene {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private onTapHero?: (heroId: HeroId) => void;

  private bgImg = loadImage('./art/m3_bg.jpg');
  private petalsImg = [
    loadImage('./art/m1_petal_1.png'),
    loadImage('./art/m1_petal_2.png'),
    loadImage('./art/m1_petal_3.png'),
    loadImage('./art/m1_petal_4.png'),
    loadImage('./art/m1_petal_5.png'),
  ];

  private heroSpecs: Record<HeroId, HeroVisualSpec> = {
    diep_van_sinh: {
      id: 'diep_van_sinh',
      img: loadImage('./art/m2_hero_vansinh.png'),
      hFrac: 0.525,
      ringPrimary: 'rgba(130, 245, 165, ',
      ringSecondary: 'rgba(255, 226, 132, ',
      auraRgb: 'rgba(140, 255, 170, ',
      glowOffset: [0.33, -0.52],
    },
    to_mien: {
      id: 'to_mien',
      img: loadImage('./art/m2_hero_tomien.png'),
      hFrac: 0.555,
      ringPrimary: 'rgba(135, 225, 255, ',
      ringSecondary: 'rgba(255, 238, 168, ',
      auraRgb: 'rgba(155, 232, 255, ',
      glowOffset: [0.06, -0.44],
    },
    lam_thanh_dao: {
      id: 'lam_thanh_dao',
      img: loadImage('./art/m2_hero_thanhdao.png'),
      hFrac: 0.495,
      ringPrimary: 'rgba(255, 185, 206, ',
      ringSecondary: 'rgba(155, 245, 182, ',
      auraRgb: 'rgba(170, 255, 195, ',
      glowOffset: [-0.07, -0.46],
    },
    tham_mac: {
      id: 'tham_mac',
      img: loadImage('./art/m2_hero_thanhy.png'),
      hFrac: 0.555,
      ringPrimary: 'rgba(145, 195, 255, ',
      ringSecondary: 'rgba(232, 246, 255, ',
      auraRgb: 'rgba(165, 212, 255, ',
      glowOffset: [0.04, -0.45],
    },
  };

  private currentHero: HeroId = 'diep_van_sinh';
  private bounce = 0;
  private switchBurst = 0;
  private heroHitbox = { x: 0, y: 0, w: 0, h: 0 };
  private vfxList: FloatingVfx[] = [];
  private slashes: SwordSlash[] = [];
  private ambientTimer = 0;

  private running = false;
  private rafId = 0;
  private resizeHandler: () => void;
  private pointerDownHandler: (e: PointerEvent) => void;

  constructor(canvas: HTMLCanvasElement, onTapHero?: (heroId: HeroId) => void) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onTapHero = onTapHero;
    this.resizeHandler = () => this.resize();
    this.pointerDownHandler = (e: PointerEvent) => this.handleTap(e);
    this.resize();
    window.addEventListener('resize', this.resizeHandler);
    this.canvas.addEventListener('pointerdown', this.pointerDownHandler);
  }

  setHero(heroId: HeroId, withBurst = true): void {
    const changed = this.currentHero !== heroId;
    this.currentHero = heroId;
    if (withBurst || changed) {
      this.bounce = 0.85;
      this.switchBurst = 1.0;
      this.spawnSignatureBurst(heroId);
    }
  }

  triggerHeroAction(): void {
    this.bounce = 1.0;
    this.switchBurst = Math.max(this.switchBurst, 0.72);
    this.spawnSignatureBurst(this.currentHero);
  }

  private spawnSignatureBurst(heroId: HeroId): void {
    const cx = this.heroHitbox.w > 0 ? this.heroHitbox.x + this.heroHitbox.w * 0.5 : window.innerWidth * 0.31;
    const cy = this.heroHitbox.h > 0 ? this.heroHitbox.y + this.heroHitbox.h * 0.52 : window.innerHeight * 0.55;
    const spec = this.heroSpecs[heroId];

    if (heroId === 'tham_mac') {
      this.slashes.push({ life: 0, maxLife: 0.48, dir: 1 });
      this.slashes.push({ life: -0.1, maxLife: 0.45, dir: -1 });
    }

    const count = heroId === 'to_mien' ? 8 : 12;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 28 + Math.random() * 52;
      const isNote = heroId === 'to_mien' && i % 2 === 0;
      const isLeaf = (heroId === 'diep_van_sinh' || heroId === 'lam_thanh_dao') && i % 3 === 0;
      this.vfxList.push({
        x: cx + (Math.random() - 0.5) * 44,
        y: cy + (Math.random() - 0.5) * 48,
        vx: Math.cos(ang) * spd * 0.65,
        vy: -24 - Math.random() * 44,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.55,
        size: isNote ? 15 + Math.random() * 5 : isLeaf ? 6 + Math.random() * 4 : 2.6 + Math.random() * 2.5,
        kind: isNote ? 'note' : isLeaf ? 'leaf' : 'spark',
        symbol: isNote ? (i % 4 === 0 ? '♫' : '♪') : undefined,
        color: i % 2 === 0 ? spec.ringPrimary : spec.ringSecondary,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private handleTap(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const b = this.heroHitbox;
    if (x >= b.x - 18 && x <= b.x + b.w + 18 && y >= b.y - 12 && y <= b.y + b.h + 24) {
      this.triggerHeroAction();
      this.onTapHero?.(this.currentHero);
    }
  }

  start(): void {
    if (this.running || !this.ctx) return;
    this.running = true;

    const w0 = window.innerWidth;
    const h0 = window.innerHeight;

    const chimneys: Array<[number, number]> = [
      [0.205, 0.625],
      [0.595, 0.578],
    ];
    const smokes = Array.from({ length: 8 }, (_, i) => ({
      chimney: i % chimneys.length,
      age: (i / 8) * 3.8,
      maxAge: 3.8 + (i % 2) * 0.5,
      drift: (Math.random() - 0.5) * 0.005,
    }));

    const petals = Array.from({ length: 9 }, (_, i) => ({
      imgIdx: i % 5,
      x: Math.random() * w0 * 0.58,
      y: Math.random() * h0,
      vx: 13 + Math.random() * 12,
      vy: 8 + Math.random() * 8,
      size: 10 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 1.6,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.85 + Math.random() * 0.12,
    }));

    const pedestalMotes = Array.from({ length: 16 }, (_, i) => ({
      angle: (Math.PI * 2 * i) / 16,
      radius: 0.03 + (i % 4) * 0.018,
      height: Math.random() * 0.42,
      speedY: 0.08 + Math.random() * 0.09,
      r: 1.5 + Math.random() * 1.9,
      phase: i * 0.7,
    }));

    const startTime = performance.now();
    let last = startTime;

    const tick = (now: number) => {
      if (!this.running || !this.ctx) return;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      const t = Math.max(0, (now - startTime) / 1000);
      const w = window.innerWidth;
      const h = window.innerHeight;
      const ctx = this.ctx;

      // Adaptive wide-screen framing identical to Màn 1 & Màn 2
      const imgW = 1600;
      const imgH = 900;
      const viewAspect = w / Math.max(1, h);
      const artAspect = imgW / imgH;
      const stretchX = viewAspect > artAspect ? Math.min(1.12, viewAspect / artAspect) : 1.0;
      const scaleY = Math.max(h / imgH, w / stretchX / imgW);
      const drawW = imgW * scaleY * stretchX;
      const drawH = imgH * scaleY;
      const x0 = (w - drawW) * 0.5;
      const y0 = (h - drawH) * 0.52;

      const uv = (u: number, v: number): [number, number] => [x0 + u * drawW, y0 + v * drawH];

      ctx.clearRect(0, 0, w, h);

      // 1. STATIC LOCKED LOTUS PEDESTAL BACKDROP (m3_bg.jpg)
      if (ready(this.bgImg)) {
        ctx.drawImage(this.bgImg, x0, y0, drawW, drawH);
      } else {
        ctx.fillStyle = '#f2deb0';
        ctx.fillRect(0, 0, w, h);
      }

      // Soft golden sunrise glow
      const [sunX, sunY] = uv(0.49, 0.3);
      const sunPulse = 0.74 + Math.sin(t * 1.05) * 0.2;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, drawW * 0.34);
      sg.addColorStop(0, `rgba(255, 246, 204, ${0.2 * sunPulse})`);
      sg.addColorStop(0.55, `rgba(255, 224, 146, ${0.06 * sunPulse})`);
      sg.addColorStop(1, 'rgba(255, 224, 146, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sunX, sunY, drawW * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Distant village smoke
      for (const sm of smokes) {
        sm.age += dt;
        if (sm.age >= sm.maxAge) sm.age = 0;
        const p = sm.age / sm.maxAge;
        const [cu, cv] = chimneys[sm.chimney];
        const [sx, sy] = uv(cu + p * 0.014 + Math.sin(t * 1.2 + sm.age * 2) * 0.002 + sm.drift, cv - p * 0.05);
        ctx.fillStyle = `rgba(255, 251, 242, ${Math.sin(p * Math.PI) * 0.24})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (2.8 + p * 9) * scaleY, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. ANIMATED LOTUS PEDESTAL RUNE RING & SPIRIT PILLAR
      const spec = this.heroSpecs[this.currentHero];
      const [pedX, pedY] = uv(0.313, 0.798);
      const rx = drawW * 0.088;
      const ry = drawH * 0.036;

      if (this.switchBurst > 0) {
        this.switchBurst = Math.max(0, this.switchBurst - dt * 2.1);
      }

      // Soft vertical light column behind the hero
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const colH = drawH * 0.56;
      const cg = ctx.createLinearGradient(pedX, pedY, pedX, pedY - colH);
      const colBoost = 1 + this.switchBurst * 1.1;
      cg.addColorStop(0, `${spec.ringPrimary}${0.32 * colBoost})`);
      cg.addColorStop(0.55, `${spec.ringSecondary}${0.11 * colBoost})`);
      cg.addColorStop(1, `${spec.ringSecondary}0)`);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(pedX, pedY, rx * 1.05, ry * 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(pedX - rx * 0.85, pedY - colH, rx * 1.7, colH);
      ctx.restore();

      // Rotating perspective rune circle on top of the stone lotus
      ctx.save();
      ctx.translate(pedX, pedY);
      ctx.scale(1, ry / Math.max(1, rx));
      ctx.rotate(t * 0.45);
      ctx.strokeStyle = `${spec.ringPrimary}${0.55 + Math.sin(t * 2.5) * 0.16})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, rx * 0.92, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = `${spec.ringSecondary}0.62)`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0, rx * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        ctx.fillStyle = `${spec.ringSecondary}0.85)`;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rx * 0.82, Math.sin(a) * rx * 0.82, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3. SELECTED HERO ON THE LOTUS PEDESTAL (12-frame ready + living signature animation)
      if (this.bounce > 0) {
        this.bounce = Math.max(0, this.bounce - dt * 2.3);
      }

      const heroImg = spec.img;
      if (ready(heroImg)) {
        const targetH = drawH * spec.hFrac;
        const targetW = targetH * (heroImg.naturalWidth / heroImg.naturalHeight);
        const jumpY = this.bounce > 0 ? Math.sin(this.bounce * Math.PI) * (targetH * 0.08) : 0;
        const shScale = 1 - (jumpY / Math.max(1, targetH)) * 2.2;

        // Ground shadow on lotus top
        ctx.save();
        ctx.fillStyle = 'rgba(42, 24, 12, 0.26)';
        ctx.beginPath();
        ctx.ellipse(pedX, pedY + 2, targetW * 0.3 * shScale, targetH * 0.032 * shScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const breath = Math.sin(t * 2.35);
        const squash = this.bounce > 0 ? Math.sin(this.bounce * Math.PI * 2) * 0.055 : 0;
        const sx = 1 - breath * 0.01 + squash * 0.75;
        const sy = 1 + breath * 0.018 - squash;
        const rot = Math.sin(t * 1.45) * 0.02 + (this.bounce > 0 ? Math.sin(this.bounce * Math.PI * 2) * 0.045 : 0);

        ctx.save();
        ctx.translate(pedX, pedY + 4 - jumpY);
        ctx.rotate(rot);
        ctx.scale(sx, sy);

        if (ready(spec.animSheet)) {
          // Automatic 12-frame (2 rows x 6 cols) seamless playback once sprite sheet is installed
          const fIdx = ((Math.floor(t * 10) % 12) + 12) % 12;
          const col = fIdx % 6;
          const row = Math.floor(fIdx / 6);
          const cw = spec.animSheet.naturalWidth / 6;
          const ch = spec.animSheet.naturalHeight / 2;
          const drawHeroW = targetH * (cw / ch);
          ctx.drawImage(spec.animSheet, col * cw, row * ch, cw, ch, -drawHeroW * 0.5, -targetH, drawHeroW, targetH);
        } else {
          ctx.drawImage(heroImg, -targetW * 0.5, -targetH, targetW, targetH);
        }

        // Signature item glow aura
        if (spec.glowOffset) {
          const gx = targetW * spec.glowOffset[0];
          const gy = targetH * spec.glowOffset[1];
          const gp = 0.72 + Math.sin(t * 3.2) * 0.28;
          const grR = targetW * 0.25;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const gr = ctx.createRadialGradient(gx, gy, 2, gx, gy, grR);
          gr.addColorStop(0, `${spec.auraRgb}${0.66 * gp})`);
          gr.addColorStop(0.5, `${spec.auraRgb}${0.22 * gp})`);
          gr.addColorStop(1, `${spec.auraRgb}0)`);
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(gx, gy, grR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();

        this.heroHitbox = {
          x: pedX - targetW * 0.45,
          y: pedY - targetH,
          w: targetW * 0.9,
          h: targetH,
        };
      }

      // 4. CONTINUOUS SUBTLE PER-HERO SIGNATURE AMBIENT VFX
      this.ambientTimer += dt;
      if (this.ambientTimer > 0.55) {
        this.ambientTimer = 0;
        if (this.currentHero === 'to_mien') {
          this.vfxList.push({
            x: pedX + (Math.random() - 0.3) * 38,
            y: pedY - drawH * 0.26,
            vx: 10 + Math.random() * 14,
            vy: -26 - Math.random() * 18,
            life: 0,
            maxLife: 1.5,
            size: 14 + Math.random() * 4,
            kind: 'note',
            symbol: Math.random() > 0.5 ? '♪' : '♫',
            color: 'rgba(255, 244, 178, ',
            phase: Math.random() * Math.PI * 2,
          });
        } else if (this.currentHero === 'diep_van_sinh' || this.currentHero === 'lam_thanh_dao') {
          this.vfxList.push({
            x: pedX + (Math.random() - 0.5) * 60,
            y: pedY - drawH * (0.18 + Math.random() * 0.14),
            vx: (Math.random() - 0.5) * 14,
            vy: -22 - Math.random() * 16,
            life: 0,
            maxLife: 1.35,
            size: 4.5 + Math.random() * 3,
            kind: 'leaf',
            color: spec.ringPrimary,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }

      // Sword-Qi crescent slash arcs for Thẩm Thanh Y
      for (let i = this.slashes.length - 1; i >= 0; i--) {
        const sl = this.slashes[i];
        sl.life += dt;
        if (sl.life >= sl.maxLife) {
          this.slashes.splice(i, 1);
          continue;
        }
        if (sl.life < 0) continue;
        const p = sl.life / sl.maxLife;
        const alpha = Math.sin(p * Math.PI) * 0.85;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.translate(pedX, pedY - drawH * 0.28);
        ctx.rotate(sl.dir * (-0.55 + p * 1.45));
        ctx.strokeStyle = `rgba(180, 228, 255, ${alpha})`;
        ctx.lineWidth = (7 - p * 4) * scaleY;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, drawH * 0.25, -0.75, 0.75);
        ctx.stroke();
        ctx.restore();
      }

      // Floating signature VFX particles (notes, glowing herb leaves, sparks)
      for (let i = this.vfxList.length - 1; i >= 0; i--) {
        const v = this.vfxList[i];
        v.life += dt;
        if (v.life >= v.maxLife) {
          this.vfxList.splice(i, 1);
          continue;
        }
        const p = v.life / v.maxLife;
        const alpha = Math.sin(p * Math.PI) * 0.92;
        v.x += (v.vx + Math.sin(t * 2.8 + v.phase) * 12) * dt;
        v.y += v.vy * dt;

        ctx.save();
        if (v.kind === 'note' && v.symbol) {
          ctx.font = `700 ${Math.round(v.size)}px Georgia, serif`;
          ctx.fillStyle = `${v.color}${alpha})`;
          ctx.shadowColor = 'rgba(255, 224, 128, 0.8)';
          ctx.shadowBlur = 8;
          ctx.fillText(v.symbol, v.x, v.y);
        } else if (v.kind === 'leaf') {
          ctx.translate(v.x, v.y);
          ctx.rotate(t * 2.4 + v.phase);
          ctx.fillStyle = `${v.color}${alpha})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, v.size, v.size * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `${v.color}${alpha})`;
          ctx.beginPath();
          ctx.arc(v.x, v.y, v.size * (1 - p * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 5. RISING SPIRIT MOTES AROUND THE PEDESTAL
      for (const m of pedestalMotes) {
        m.height += m.speedY * dt;
        if (m.height > 0.46) m.height = 0;
        const a = Math.sin((m.height / 0.46) * Math.PI) * 0.72;
        const mx = pedX + Math.cos(m.angle + t * 0.7) * drawW * m.radius;
        const my = pedY - m.height * drawH;
        ctx.fillStyle = `${spec.ringSecondary}${a})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. DRIFTING PEACH PETALS
      for (const p of petals) {
        p.x += (p.vx + Math.sin(t * 1.3 + p.phase) * 10) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.x > w * 0.62) p.x = -20;
        if (p.y > h + 20) {
          p.y = -20;
          p.x = Math.random() * w * 0.45;
        }
        const img = this.petalsImg[p.imgIdx];
        if (!ready(img)) continue;
        const ph = p.size * (img.naturalHeight / img.naturalWidth);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.drawImage(img, -p.size * 0.5, -ph * 0.5, p.size, ph);
        ctx.restore();
      }

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }

  destroy(): void {
    this.stop();
    window.removeEventListener('resize', this.resizeHandler);
    this.canvas.removeEventListener('pointerdown', this.pointerDownHandler);
  }

  private resize(): void {
    if (!this.ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    this.canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}
