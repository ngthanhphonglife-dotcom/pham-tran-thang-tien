/**
 * Màn 2 — Title Screen Living Scene (60fps) matching m2_title_master_concept 1:1
 * - Static locked background: m2_bg.jpg (Thanh Khê Village sunlit stone terrace, adaptive wide framing matching Màn 1)
 * - 4 Animated Chibi Heroes anchored firmly to the stone courtyard (back-to-front depth order):
 *   1. Tô Miên (back-left)
 *   2. Thẩm Thanh Y (back-right)
 *   3. Diệp Vân Sinh (front-left) + glowing spirit sprout aura
 *   4. Lâm Thanh Dao (front-right) + glowing herb basket aura
 * - Interactive tap on any hero makes them bounce cheerfully with sparkles!
 * - Natural living environment: breathing sunrise rays, cottage smoke, 3 soaring cranes (6-frame),
 *   drifting peach petals & tiny golden spirit motes.
 */

function loadImage(src: string): HTMLImageElement {
  const img = new Image();
  img.src = src;
  return img;
}

function ready(img: HTMLImageElement | undefined): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

interface HeroSlot {
  id: string;
  img: HTMLImageElement;
  uCx: number;
  vBot: number;
  hFrac: number;
  breathSpeed: number;
  breathPhase: number;
  swayAmp: number;
  glowOffset?: [number, number]; // normalized (dx/w, dy/h) from bottom-center
  glowColor?: string;
  bounce: number; // 0..1 tap bounce timer
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  r: number;
  color: string;
}

export class TitleScene {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private onTapHero?: (heroId: string) => void;

  private bgImg = loadImage('./art/m2_bg.jpg');
  private cranesImg = [
    loadImage('./art/m1_crane_1.png'),
    loadImage('./art/m1_crane_2.png'),
    loadImage('./art/m1_crane_3.png'),
    loadImage('./art/m1_crane_4.png'),
    loadImage('./art/m1_crane_5.png'),
    loadImage('./art/m1_crane_6.png'),
  ];
  private petalsImg = [
    loadImage('./art/m1_petal_1.png'),
    loadImage('./art/m1_petal_2.png'),
    loadImage('./art/m1_petal_3.png'),
    loadImage('./art/m1_petal_4.png'),
    loadImage('./art/m1_petal_5.png'),
  ];

  // Back-to-front exact UV placements matched to m2_title_master_concept
  private heroes: HeroSlot[] = [
    {
      id: 'to_mien',
      img: loadImage('./art/m2_hero_tomien.png'),
      uCx: 0.306,
      vBot: 0.842,
      hFrac: 0.478,
      breathSpeed: 1.9,
      breathPhase: 0.4,
      swayAmp: 0.011,
      bounce: 0,
    },
    {
      id: 'tham_mac',
      img: loadImage('./art/m2_hero_thanhy.png'),
      uCx: 0.452,
      vBot: 0.874,
      hFrac: 0.492,
      breathSpeed: 2.15,
      breathPhase: 2.1,
      swayAmp: 0.01,
      bounce: 0,
    },
    {
      id: 'diep_van_sinh',
      img: loadImage('./art/m2_hero_vansinh.png'),
      uCx: 0.258,
      vBot: 0.938,
      hFrac: 0.412,
      breathSpeed: 2.35,
      breathPhase: 1.1,
      swayAmp: 0.014,
      glowOffset: [0.33, -0.52],
      glowColor: 'rgba(135, 255, 165, ',
      bounce: 0,
    },
    {
      id: 'lam_thanh_dao',
      img: loadImage('./art/m2_hero_thanhdao.png'),
      uCx: 0.376,
      vBot: 0.924,
      hFrac: 0.358,
      breathSpeed: 2.5,
      breathPhase: 3.4,
      swayAmp: 0.015,
      glowOffset: [-0.07, -0.46],
      glowColor: 'rgba(160, 255, 185, ',
      bounce: 0,
    },
  ];

  private lastHeroBoxes: Array<{ hero: HeroSlot; x: number; y: number; w: number; h: number }> = [];
  private tapSparks: Spark[] = [];

  private running = false;
  private rafId = 0;
  private resizeHandler: () => void;
  private pointerDownHandler: (e: PointerEvent) => void;

  constructor(canvas: HTMLCanvasElement, onTapHero?: (heroId: string) => void) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onTapHero = onTapHero;
    this.resizeHandler = () => this.resize();
    this.pointerDownHandler = (e: PointerEvent) => this.handleTap(e);
    this.resize();
    window.addEventListener('resize', this.resizeHandler);
    this.canvas.addEventListener('pointerdown', this.pointerDownHandler);
  }

  private handleTap(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    // Check front-to-back so front heroes catch taps first
    for (let i = this.lastHeroBoxes.length - 1; i >= 0; i--) {
      const box = this.lastHeroBoxes[i];
      if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
        box.hero.bounce = 1.0;
        for (let k = 0; k < 10; k++) {
          const ang = (Math.PI * 2 * k) / 10 + Math.random() * 0.4;
          const spd = 32 + Math.random() * 48;
          this.tapSparks.push({
            x: box.x + box.w * 0.5 + (Math.random() - 0.5) * box.w * 0.3,
            y: box.y + box.h * 0.35 + (Math.random() - 0.5) * box.h * 0.2,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 24,
            life: 0,
            maxLife: 0.55 + Math.random() * 0.3,
            r: 2.2 + Math.random() * 2.2,
            color: k % 2 === 0 ? 'rgba(255, 242, 170, ' : 'rgba(155, 255, 185, ',
          });
        }
        this.onTapHero?.(box.hero.id);
        return;
      }
    }
  }

  start(): void {
    if (this.running || !this.ctx) return;
    this.running = true;

    const w0 = window.innerWidth;
    const h0 = window.innerHeight;

    // Subtle 3-crane distant flock matching m2_title_master_concept upper-center sky
    const flock = {
      u: 0.555,
      speedU: 0.016,
      members: [
        { du: -0.025, dv: 0.026, sizeU: 0.028, phase: 1.1, flapSpeed: 5.8 },
        { du: 0.0, dv: -0.008, sizeU: 0.032, phase: 0.0, flapSpeed: 5.5 },
        { du: 0.036, dv: -0.018, sizeU: 0.02, phase: 2.6, flapSpeed: 6.1 },
      ],
    };

    // Distant village cottage chimney smoke
    const chimneys: Array<[number, number]> = [
      [0.198, 0.618],
      [0.555, 0.585],
    ];
    const smokes = Array.from({ length: 10 }, (_, i) => ({
      chimney: i % chimneys.length,
      age: (i / 10) * 3.8,
      maxAge: 3.8 + (i % 2) * 0.5,
      drift: (Math.random() - 0.5) * 0.005,
    }));

    // Delicate floating peach petals
    const petals = Array.from({ length: 10 }, (_, i) => ({
      imgIdx: i % 5,
      x: Math.random() * w0,
      y: Math.random() * h0,
      vx: 14 + Math.random() * 13,
      vy: 8 + Math.random() * 9,
      size: 10 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 1.6,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.84 + Math.random() * 0.14,
    }));

    // Subtle rising golden spirit motes
    const motes = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random() * w0,
      y: Math.random() * h0,
      vy: -6 - Math.random() * 8,
      r: 1.3 + Math.random() * 1.5,
      phase: i * 0.85,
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

      // Adaptive wide-screen framing identical to Màn 1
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

      // 1. STATIC LOCKED SCENIC BACKGROUND (m2_bg.jpg)
      if (ready(this.bgImg)) {
        ctx.drawImage(this.bgImg, x0, y0, drawW, drawH);
      } else {
        ctx.fillStyle = '#f2deb0';
        ctx.fillRect(0, 0, w, h);
      }

      // Soft golden sunrise glow breathing gently
      const [sunX, sunY] = uv(0.51, 0.3);
      const sunPulse = 0.72 + Math.sin(t * 1.05) * 0.22;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, drawW * 0.34);
      sg.addColorStop(0, `rgba(255, 246, 204, ${0.22 * sunPulse})`);
      sg.addColorStop(0.55, `rgba(255, 224, 146, ${0.07 * sunPulse})`);
      sg.addColorStop(1, 'rgba(255, 224, 146, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sunX, sunY, drawW * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. DISTANT COTTAGE SMOKE
      for (const sm of smokes) {
        sm.age += dt;
        if (sm.age >= sm.maxAge) sm.age = 0;
        const p = sm.age / sm.maxAge;
        const [cu, cv] = chimneys[sm.chimney];
        const [sx, sy] = uv(cu + p * 0.015 + Math.sin(t * 1.2 + sm.age * 2) * 0.0025 + sm.drift, cv - p * 0.055);
        ctx.fillStyle = `rgba(255, 251, 242, ${Math.sin(p * Math.PI) * 0.24})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (3 + p * 10) * scaleY, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. DISTANT 3-CRANE FLOCK (6-frame wing flap animation)
      flock.u += flock.speedU * dt;
      if (flock.u > 1.12) flock.u = -0.12;
      for (const m of flock.members) {
        const fIdx = ((Math.floor(t * m.flapSpeed + m.phase) % 6) + 6) % 6;
        const img = this.cranesImg[fIdx];
        if (!ready(img)) continue;
        const [cx, cy] = uv(flock.u + m.du, 0.235 + m.dv + Math.sin(t * 1.4 + m.phase) * 0.005);
        const cw = drawW * m.sizeU;
        const ch = cw * (img.naturalHeight / img.naturalWidth);
        ctx.drawImage(img, cx - cw * 0.5, cy - ch * 0.5, cw, ch);
      }

      // 4. FOUR ANIMATED CHIBI HEROES ANCHORED TO COURTYARD STONES (Back -> Front)
      this.lastHeroBoxes = [];
      for (const hero of this.heroes) {
        if (!ready(hero.img)) continue;
        if (hero.bounce > 0) {
          hero.bounce = Math.max(0, hero.bounce - dt * 2.4);
        }

        const [footX, footY] = uv(hero.uCx, hero.vBot);
        const targetH = drawH * hero.hFrac;
        const targetW = targetH * (hero.img.naturalWidth / hero.img.naturalHeight);

        // Soft contact shadow grounded on stone courtyard
        const bounceJump = hero.bounce > 0 ? Math.sin(hero.bounce * Math.PI) * (targetH * 0.075) : 0;
        const shadowScale = 1 - (bounceJump / Math.max(1, targetH)) * 2.2;
        ctx.save();
        ctx.fillStyle = 'rgba(42, 26, 14, 0.24)';
        ctx.beginPath();
        ctx.ellipse(footX, footY - 3, targetW * 0.34 * shadowScale, targetH * 0.032 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Gentle living breath + subtle sway anchored at feet (ZERO foot-sliding!)
        const breath = Math.sin(t * hero.breathSpeed + hero.breathPhase);
        const squash = hero.bounce > 0 ? Math.sin(hero.bounce * Math.PI * 2) * 0.045 : 0;
        const sy = 1 + breath * 0.015 - squash;
        const sx = 1 - breath * 0.008 + squash * 0.7;
        const rot = Math.sin(t * hero.breathSpeed * 0.55 + hero.breathPhase) * hero.swayAmp;

        ctx.save();
        ctx.translate(footX, footY - bounceJump);
        ctx.rotate(rot);
        ctx.scale(sx, sy);
        ctx.drawImage(hero.img, -targetW * 0.5, -targetH, targetW, targetH);

        // Living spirit-herb / mysterious-seed aura glow
        if (hero.glowOffset && hero.glowColor) {
          const gx = targetW * hero.glowOffset[0];
          const gy = targetH * hero.glowOffset[1];
          const gPulse = 0.72 + Math.sin(t * 3.1 + hero.breathPhase) * 0.28;
          const gR = targetW * 0.24;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const gr = ctx.createRadialGradient(gx, gy, 2, gx, gy, gR);
          gr.addColorStop(0, `${hero.glowColor}${0.68 * gPulse})`);
          gr.addColorStop(0.5, `${hero.glowColor}${0.22 * gPulse})`);
          gr.addColorStop(1, `${hero.glowColor}0)`);
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(gx, gy, gR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();

        this.lastHeroBoxes.push({
          hero,
          x: footX - targetW * 0.42,
          y: footY - targetH,
          w: targetW * 0.84,
          h: targetH,
        });
      }

      // 5. TAP INTERACTION SPARKLES
      for (let i = this.tapSparks.length - 1; i >= 0; i--) {
        const sp = this.tapSparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          this.tapSparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 40 * dt;
        const a = 1 - sp.life / sp.maxLife;
        ctx.fillStyle = `${sp.color}${a * 0.9})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * a, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. DELICATE GOLDEN MOTES & FLOATING PEACH PETALS
      for (const m of motes) {
        m.y += m.vy * dt;
        m.x += Math.sin(t * 1.3 + m.phase) * 8 * dt;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        const a = 0.28 + Math.sin(t * 2.9 + m.phase) * 0.28;
        ctx.fillStyle = `rgba(255, 242, 182, ${a})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of petals) {
        p.x += (p.vx + Math.sin(t * 1.2 + p.phase) * 10) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.x > w + 24) p.x = -24;
        if (p.y > h + 24) {
          p.y = -24;
          p.x = Math.random() * w * 0.65;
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
