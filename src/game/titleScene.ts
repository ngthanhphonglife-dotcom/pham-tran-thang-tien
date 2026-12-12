/**
 * Màn 2 — Title Screen Living Scene (60fps Live2D Heroes + Swaying Peach & Bamboo)
 * - Backdrop: m2_bg.jpg with localized 60fps Live2D wind-swaying peach blossoms & bamboo stalks
 *   (mountains, stone courtyard, cottages & balustrade remain 100% rock-solid static locked)
 * - All 4 Chibi Heroes upgraded to TRUE 60FPS Live2D Elastic Mesh Rig (`drawLive2DHero`) with
 *   independent blinking, winks, rosy "hihi" laughs, continuous palm-fan waving, billowing hair
 *   ribbons, golden guqin shimmers, rocking herb basket, and sweeping ponytail physics:
 *   1. Tô Miên (back-left)
 *   2. Thẩm Thanh Y (back-right)
 *   3. Diệp Vân Sinh (front-left)
 *   4. Lâm Thanh Dao (front-right)
 * - Tapping any hero triggers their 60fps joyful celebration + sparkles!
 */

import { drawLive2DBackdrop, drawLive2DHero, type Live2DMeshState } from './live2dMesh';
import type { HeroId } from './selectScene';

function loadImage(src: string): HTMLImageElement {
  const img = new Image();
  img.src = src;
  return img;
}

function ready(img: HTMLImageElement | undefined): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

interface HeroSlot {
  id: HeroId;
  base: HTMLImageElement;
  blink: HTMLImageElement;
  hihi: HTMLImageElement;
  wink?: HTMLImageElement;
  uCx: number;
  vBot: number;
  hFrac: number;
  timeOffset: number;
  glowOffset?: [number, number];
  glowColor?: string;
  actionActive: boolean;
  actionElapsed: number;
  actionDur: number;
  actionCount: number;
  nextAutoAction: number;
  blinkCountdown: number;
  blinkRemaining: number;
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
  symbol?: string;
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

  // Back-to-front exact UV placements matched to m2_title_master_concept,
  // with staggered blink & celebration timers so all 4 friends feel genuinely alive together!
  private heroes: HeroSlot[] = [
    {
      id: 'to_mien',
      base: loadImage('./art/rig/tomien_base.png'),
      blink: loadImage('./art/rig/tomien_blink.png'),
      hihi: loadImage('./art/rig/tomien_hihi.png'),
      uCx: 0.306,
      vBot: 0.842,
      hFrac: 0.478,
      timeOffset: 0.5,
      glowOffset: [0.14, -0.5],
      glowColor: 'rgba(155, 232, 255, ',
      actionActive: false,
      actionElapsed: 0,
      actionDur: 1.9,
      actionCount: 0,
      nextAutoAction: 3.4,
      blinkCountdown: 1.9,
      blinkRemaining: 0,
    },
    {
      id: 'tham_mac',
      base: loadImage('./art/rig/thanhy_base.png'),
      blink: loadImage('./art/rig/thanhy_blink.png'),
      wink: loadImage('./art/rig/thanhy_wink.png'),
      hihi: loadImage('./art/rig/thanhy_hihi.png'),
      uCx: 0.452,
      vBot: 0.874,
      hFrac: 0.492,
      timeOffset: 2.2,
      actionActive: false,
      actionElapsed: 0,
      actionDur: 1.6,
      actionCount: 0,
      nextAutoAction: 5.8,
      blinkCountdown: 3.1,
      blinkRemaining: 0,
    },
    {
      id: 'diep_van_sinh',
      base: loadImage('./art/rig/vansinh_base.png'),
      blink: loadImage('./art/rig/vansinh_blink.png'),
      hihi: loadImage('./art/rig/vansinh_hihi.png'),
      uCx: 0.258,
      vBot: 0.938,
      hFrac: 0.412,
      timeOffset: 1.3,
      glowOffset: [0.35, -0.55],
      glowColor: 'rgba(135, 255, 165, ',
      actionActive: false,
      actionElapsed: 0,
      actionDur: 1.65,
      actionCount: 0,
      nextAutoAction: 1.8,
      blinkCountdown: 2.5,
      blinkRemaining: 0,
    },
    {
      id: 'lam_thanh_dao',
      base: loadImage('./art/rig/thanhdao_base.png'),
      blink: loadImage('./art/rig/thanhdao_blink.png'),
      wink: loadImage('./art/rig/thanhdao_wink.png'),
      hihi: loadImage('./art/rig/thanhdao_hihi.png'),
      uCx: 0.376,
      vBot: 0.924,
      hFrac: 0.358,
      timeOffset: 3.6,
      glowOffset: [-0.12, -0.5],
      glowColor: 'rgba(160, 255, 185, ',
      actionActive: false,
      actionElapsed: 0,
      actionDur: 1.65,
      actionCount: 0,
      nextAutoAction: 4.5,
      blinkCountdown: 3.8,
      blinkRemaining: 0,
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

  private triggerHeroCelebration(hero: HeroSlot, box?: { x: number; y: number; w: number; h: number }): void {
    hero.actionActive = true;
    hero.actionElapsed = 0;
    hero.actionCount += 1;
    hero.nextAutoAction = 5.2 + Math.random() * 3.5;

    if (box) {
      const count = hero.id === 'to_mien' ? 6 : 10;
      for (let k = 0; k < count; k++) {
        const ang = (Math.PI * 2 * k) / count + Math.random() * 0.4;
        const spd = 28 + Math.random() * 42;
        const isNote = hero.id === 'to_mien' && k % 2 === 0;
        this.tapSparks.push({
          x: box.x + box.w * 0.5 + (Math.random() - 0.5) * box.w * 0.32,
          y: box.y + box.h * 0.38 + (Math.random() - 0.5) * box.h * 0.2,
          vx: Math.cos(ang) * spd * 0.7,
          vy: -20 - Math.random() * 36,
          life: 0,
          maxLife: isNote ? 1.15 : 0.65 + Math.random() * 0.3,
          r: isNote ? 13 : 2.2 + Math.random() * 2.2,
          color: k % 2 === 0 ? 'rgba(255, 242, 170, ' : 'rgba(155, 255, 185, ',
          symbol: isNote ? (k % 4 === 0 ? '♫' : '♪') : undefined,
        });
      }
    }
  }

  private handleTap(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    for (let i = this.lastHeroBoxes.length - 1; i >= 0; i--) {
      const box = this.lastHeroBoxes[i];
      if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
        this.triggerHeroCelebration(box.hero, box);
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

    const flock = {
      u: 0.555,
      speedU: 0.016,
      members: [
        { du: -0.025, dv: 0.026, sizeU: 0.028, phase: 1.1, flapSpeed: 5.8 },
        { du: 0.0, dv: -0.008, sizeU: 0.032, phase: 0.0, flapSpeed: 5.5 },
        { du: 0.036, dv: -0.018, sizeU: 0.02, phase: 2.6, flapSpeed: 6.1 },
      ],
    };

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

      // 1. SCENIC BACKDROP WITH 60FPS LIVE2D SWAYING PEACH BLOSSOMS & BAMBOO
      if (ready(this.bgImg)) {
        drawLive2DBackdrop(ctx, this.bgImg, x0, y0, drawW, drawH, t, 'm2_m3');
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

      // 4. ALL FOUR HEROES RUNNING TRUE 60FPS LIVE2D ELASTIC RIG (Back -> Front)
      this.lastHeroBoxes = [];
      for (const hero of this.heroes) {
        // Autonomous staggered celebration timer
        if (hero.actionActive) {
          hero.actionElapsed += dt;
          if (hero.actionElapsed >= hero.actionDur) {
            hero.actionActive = false;
            hero.actionElapsed = 0;
          }
        } else {
          hero.nextAutoAction -= dt;
          if (hero.nextAutoAction <= 0) {
            this.triggerHeroCelebration(hero);
          }
        }

        // Independent natural blinking
        if (hero.blinkRemaining > 0) {
          hero.blinkRemaining = Math.max(0, hero.blinkRemaining - dt);
        } else {
          hero.blinkCountdown -= dt;
          if (hero.blinkCountdown <= 0) {
            hero.blinkRemaining = 0.14;
            hero.blinkCountdown = Math.random() < 0.22 ? 0.28 : 2.8 + Math.random() * 2.2;
          }
        }

        let actionPower = 0;
        let hopLift = 0;
        let squash = 0;
        if (hero.actionActive) {
          const p = Math.max(0, Math.min(1, hero.actionElapsed / hero.actionDur));
          actionPower = Math.sin(p * Math.PI);
          if (hero.id === 'diep_van_sinh' || hero.id === 'lam_thanh_dao') {
            if (p < 0.16) squash = Math.sin((p / 0.16) * Math.PI) * 0.042;
            else if (p < 0.56) {
              hopLift = Math.sin(((p - 0.16) / 0.4) * Math.PI) * 0.72;
              squash = -hopLift * 0.025;
            } else if (p < 0.74) {
              squash = Math.sin(((p - 0.56) / 0.18) * Math.PI) * 0.032;
            }
          } else if (hero.id === 'tham_mac') {
            if (p < 0.28) squash = Math.sin((p / 0.28) * Math.PI) * 0.036;
          }
        }

        // Select crisp pixel-matched facial expression texture
        let activeFace: HTMLImageElement = hero.base;
        if (hero.actionActive) {
          const p = hero.actionElapsed / hero.actionDur;
          if (hero.wink && hero.actionCount % 2 === 0 && p > 0.12 && p < 0.84) {
            activeFace = ready(hero.wink) ? hero.wink : hero.hihi;
          } else if (p > 0.1 && p < 0.86) {
            activeFace = ready(hero.hihi) ? hero.hihi : hero.base;
          }
        } else if (hero.blinkRemaining > 0 && ready(hero.blink)) {
          activeFace = hero.blink;
        }

        const heroImg = ready(activeFace) ? activeFace : hero.base;
        if (!ready(heroImg)) continue;

        const [footX, footY] = uv(hero.uCx, hero.vBot);
        const targetH = drawH * hero.hFrac;
        const targetW = targetH * (heroImg.naturalWidth / heroImg.naturalHeight);
        const shadowScale = 1 - hopLift * 0.24;

        // Ground contact shadow on courtyard stones
        ctx.save();
        ctx.fillStyle = 'rgba(42, 26, 14, 0.24)';
        ctx.beginPath();
        ctx.ellipse(footX, footY - 3, targetW * 0.34 * shadowScale, targetH * 0.032 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const destX = footX - targetW * 0.5;
        const destY = footY - targetH;

        const meshState: Live2DMeshState = {
          t: t + hero.timeOffset,
          actionPower,
          actionPhase: hero.actionElapsed,
          hopLift,
          squash,
        };
        drawLive2DHero(ctx, hero.id, heroImg, destX, destY, targetW, targetH, meshState);

        // Living spirit-herb / mysterious-seed / guqin shimmer aura
        if (hero.glowOffset && hero.glowColor) {
          const gx = footX + targetW * hero.glowOffset[0];
          const gy = footY + targetH * hero.glowOffset[1] - hopLift * targetH * 0.085;
          const gPulse = 0.68 + Math.sin(t * 3.1 + hero.timeOffset) * 0.28 + actionPower * 0.3;
          const gR = targetW * 0.22;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const gr = ctx.createRadialGradient(gx, gy, 2, gx, gy, gR);
          gr.addColorStop(0, `${hero.glowColor}${0.58 * gPulse})`);
          gr.addColorStop(0.5, `${hero.glowColor}${0.18 * gPulse})`);
          gr.addColorStop(1, `${hero.glowColor}0)`);
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(gx, gy, gR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        this.lastHeroBoxes.push({
          hero,
          x: footX - targetW * 0.42,
          y: footY - targetH,
          w: targetW * 0.84,
          h: targetH,
        });
      }

      // 5. TAP & CELEBRATION SPARKLES / MUSICAL NOTES
      for (let i = this.tapSparks.length - 1; i >= 0; i--) {
        const sp = this.tapSparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          this.tapSparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        if (!sp.symbol) sp.vy += 32 * dt;
        const a = Math.sin((sp.life / sp.maxLife) * Math.PI);
        ctx.save();
        if (sp.symbol) {
          ctx.font = `700 ${Math.round(sp.r)}px Georgia, serif`;
          ctx.fillStyle = `rgba(255, 244, 178, ${a * 0.92})`;
          ctx.shadowColor = 'rgba(255, 224, 128, 0.75)';
          ctx.shadowBlur = 6;
          ctx.fillText(sp.symbol, sp.x, sp.y);
        } else {
          ctx.fillStyle = `${sp.color}${a * 0.9})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r * (0.4 + 0.6 * a), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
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
