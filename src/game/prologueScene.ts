/**
 * Màn 4 — Prologue 3-Frame Living Scene (60fps)
 * - 3 static locked hand-painted Studio Ghibli 16:9 backdrops with smooth 450ms cross-fade:
 *   * Step 0: Morning in Thanh Khê Village (glowing Mysterious Seed pot, dawn beams, stream shimmer, smoke, petals)
 *   * Step 1: Bamboo Grove & Distant Cloudwood Sect (slanting sunbeams, drifting bamboo leaves, tea steam, lantern glow, valley spirit motes)
 *   * Step 2: Thanh Khê Village Archway (bilingual carved plaque, 3 flying 6-frame white cranes, hearth smoke, peach petals)
 * - Selected hero rendered on the left via our 60fps Live2D elastic mesh rig (`drawLive2DHero`),
 *   acting expressively to each story frame (curious -> thoughtful/wink -> joyful "hihi" ready to set out!)
 */

import { drawLive2DHero, type Live2DMeshState } from './live2dMesh';
import type { HeroId } from './selectScene';
import type { Lang } from './i18n';

function loadImage(src: string): HTMLImageElement {
  const img = new Image();
  img.src = src;
  return img;
}

function ready(img: HTMLImageElement | undefined): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

interface HeroRigImgs {
  base: HTMLImageElement;
  blink: HTMLImageElement;
  hihi: HTMLImageElement;
  wink?: HTMLImageElement;
  hFrac: number;
  ringPrimary: string;
  ringSecondary: string;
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

export class PrologueScene {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;

  private sceneImgs = [
    loadImage('./art/m4_scene1_morning.jpg'),
    loadImage('./art/m4_scene2_bamboo.jpg'),
    loadImage('./art/m4_scene3_gate.jpg'),
  ];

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

  private heroRigs: Record<HeroId, HeroRigImgs> = {
    diep_van_sinh: {
      base: loadImage('./art/rig/vansinh_base.png'),
      blink: loadImage('./art/rig/vansinh_blink.png'),
      hihi: loadImage('./art/rig/vansinh_hihi.png'),
      hFrac: 0.69,
      ringPrimary: 'rgba(130, 245, 165, ',
      ringSecondary: 'rgba(255, 226, 132, ',
    },
    to_mien: {
      base: loadImage('./art/rig/tomien_base.png'),
      blink: loadImage('./art/rig/tomien_blink.png'),
      hihi: loadImage('./art/rig/tomien_hihi.png'),
      hFrac: 0.72,
      ringPrimary: 'rgba(135, 225, 255, ',
      ringSecondary: 'rgba(255, 238, 168, ',
    },
    lam_thanh_dao: {
      base: loadImage('./art/rig/thanhdao_base.png'),
      blink: loadImage('./art/rig/thanhdao_blink.png'),
      wink: loadImage('./art/rig/thanhdao_wink.png'),
      hihi: loadImage('./art/rig/thanhdao_hihi.png'),
      hFrac: 0.65,
      ringPrimary: 'rgba(255, 185, 206, ',
      ringSecondary: 'rgba(155, 245, 182, ',
    },
    tham_mac: {
      base: loadImage('./art/rig/thanhy_base.png'),
      blink: loadImage('./art/rig/thanhy_blink.png'),
      wink: loadImage('./art/rig/thanhy_wink.png'),
      hihi: loadImage('./art/rig/thanhy_hihi.png'),
      hFrac: 0.72,
      ringPrimary: 'rgba(145, 195, 255, ',
      ringSecondary: 'rgba(232, 246, 255, ',
    },
  };

  private currentHero: HeroId = 'diep_van_sinh';
  private lang: Lang = 'vi';
  private currentStep = 0;
  private prevStep = 0;
  private fadeElapsed = 1;
  private readonly fadeDur = 0.45;

  // Live2D acting state
  private actionActive = false;
  private actionElapsed = 0;
  private actionDur = 1.65;
  private blinkCountdown = 2.2;
  private blinkRemaining = 0;
  private vfxList: FloatingVfx[] = [];
  private ambientTimer = 0;

  private running = false;
  private rafId = 0;
  private resizeHandler: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resizeHandler = () => this.resize();
    this.resize();
    window.addEventListener('resize', this.resizeHandler);
  }

  setHero(heroId: HeroId): void {
    this.currentHero = heroId;
  }

  setLang(lang: Lang): void {
    this.lang = lang;
  }

  setStep(stepIdx: number, immediate = false): void {
    const clamped = Math.max(0, Math.min(2, stepIdx));
    if (immediate) {
      this.prevStep = clamped;
      this.currentStep = clamped;
      this.fadeElapsed = this.fadeDur;
    } else if (clamped !== this.currentStep) {
      this.prevStep = this.currentStep;
      this.currentStep = clamped;
      this.fadeElapsed = 0;
    }
    this.triggerReaction(clamped);
  }

  triggerReaction(stepIdx = this.currentStep): void {
    this.actionActive = true;
    this.actionElapsed = 0;
    this.actionDur = stepIdx === 2 ? 2.1 : 1.5;

    const rig = this.heroRigs[this.currentHero];
    const cx = Math.max(85, window.innerWidth * 0.145);
    const cy = window.innerHeight * 0.56;
    const count = stepIdx === 2 ? 10 : 6;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const isNote = this.currentHero === 'to_mien' && i % 2 === 0;
      const isLeaf = (this.currentHero === 'diep_van_sinh' || this.currentHero === 'lam_thanh_dao') && i % 2 === 0;
      this.vfxList.push({
        x: cx + (Math.random() - 0.5) * 44,
        y: cy + (Math.random() - 0.5) * 44,
        vx: Math.cos(ang) * (18 + Math.random() * 28),
        vy: -22 - Math.random() * 34,
        life: 0,
        maxLife: 1.0 + Math.random() * 0.55,
        size: isNote ? 14 + Math.random() * 4 : isLeaf ? 5.5 + Math.random() * 3 : 2.5 + Math.random() * 2,
        kind: isNote ? 'note' : isLeaf ? 'leaf' : 'spark',
        symbol: isNote ? (i % 4 === 0 ? '♫' : '♪') : undefined,
        color: i % 2 === 0 ? rig.ringPrimary : rig.ringSecondary,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  start(): void {
    if (this.running || !this.ctx) return;
    this.running = true;

    const w0 = window.innerWidth;
    const h0 = window.innerHeight;

    const petals = Array.from({ length: 11 }, (_, i) => ({
      imgIdx: i % 5,
      x: Math.random() * w0,
      y: Math.random() * h0,
      vx: 14 + Math.random() * 14,
      vy: 9 + Math.random() * 9,
      size: 10 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 1.8,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.85 + Math.random() * 0.12,
    }));

    const bambooLeaves = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random() * w0,
      y: Math.random() * h0,
      vx: 16 + Math.random() * 14,
      vy: 14 + Math.random() * 12,
      len: 10 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2.2,
      phase: i * 0.7,
    }));

    const cranes = [
      { x: 0.12, y: 0.22, vx: 0.036, size: 54, phase: 0.0, speed: 7.4 },
      { x: 0.34, y: 0.16, vx: 0.032, size: 44, phase: 2.1, speed: 6.9 },
      { x: 0.62, y: 0.26, vx: 0.028, size: 38, phase: 4.3, speed: 6.5 },
    ];

    const smokes = Array.from({ length: 7 }, (_, i) => ({
      age: (i / 7) * 3.8,
      maxAge: 3.8 + (i % 2) * 0.4,
      drift: (Math.random() - 0.5) * 0.005,
    }));

    const motes = Array.from({ length: 18 }, (_, i) => ({
      u: 0.2 + Math.random() * 0.72,
      v: Math.random() * 0.85,
      vy: 0.035 + Math.random() * 0.04,
      r: 1.4 + Math.random() * 2.0,
      phase: i * 0.9,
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

      // Adaptive wide-screen framing identical to Màn 1, Màn 2 & Màn 3
      const imgW = 1600;
      const imgH = 900;
      const viewAspect = w / Math.max(1, h);
      const artAspect = imgW / imgH;
      const stretchX = viewAspect > artAspect ? Math.min(1.12, viewAspect / artAspect) : 1.0;
      const scaleY = Math.max(h / imgH, w / stretchX / imgW);
      const drawW = imgW * scaleY * stretchX;
      const drawH = imgH * scaleY;
      const x0 = (w - drawW) * 0.5;
      const y0 = (h - drawH) * 0.5;
      const uv = (u: number, v: number): [number, number] => [x0 + u * drawW, y0 + v * drawH];

      ctx.clearRect(0, 0, w, h);

      // 1. STATIC LOCKED BACKDROP WITH SMOOTH 450ms CROSS-FADE
      if (this.fadeElapsed < this.fadeDur) {
        this.fadeElapsed = Math.min(this.fadeDur, this.fadeElapsed + dt);
      }
      const fadeP = Math.max(0, Math.min(1, this.fadeElapsed / this.fadeDur));
      const ease = fadeP * fadeP * (3 - 2 * fadeP);

      const drawSceneBg = (idx: number, alpha: number) => {
        if (alpha <= 0.01) return;
        const img = this.sceneImgs[idx];
        ctx.save();
        ctx.globalAlpha = alpha;
        if (ready(img)) {
          ctx.drawImage(img, x0, y0, drawW, drawH);
        } else {
          ctx.fillStyle = '#f2deb0';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.restore();
      };

      if (ease < 0.999 && this.prevStep !== this.currentStep) {
        drawSceneBg(this.prevStep, 1);
        drawSceneBg(this.currentStep, ease);
      } else {
        drawSceneBg(this.currentStep, 1);
      }

      // 2. PER-SCENE LIVING 60FPS ATMOSPHERIC EFFECTS
      if (this.currentStep === 0) {
        // Scene 1: Golden morning glow + glowing Mysterious Seed pot + cottage smoke + stream shimmer + petals
        const [sunX, sunY] = uv(0.46, 0.34);
        const sunP = 0.78 + Math.sin(t * 1.1) * 0.2;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const sg = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, drawW * 0.32);
        sg.addColorStop(0, `rgba(255, 246, 206, ${0.22 * sunP})`);
        sg.addColorStop(0.55, `rgba(255, 224, 146, ${0.07 * sunP})`);
        sg.addColorStop(1, 'rgba(255, 224, 146, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sunX, sunY, drawW * 0.32, 0, Math.PI * 2);
        ctx.fill();

        // Mysterious Seed clay pot emerald aura
        const [potX, potY] = uv(0.827, 0.618);
        const potP = 0.72 + Math.sin(t * 3.1) * 0.28;
        const pg = ctx.createRadialGradient(potX, potY, 2, potX, potY, drawW * 0.068);
        pg.addColorStop(0, `rgba(170, 255, 165, ${0.72 * potP})`);
        pg.addColorStop(0.45, `rgba(128, 242, 155, ${0.26 * potP})`);
        pg.addColorStop(1, 'rgba(128, 242, 155, 0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(potX, potY, drawW * 0.068, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Rising golden-emerald dewdrops from the Mysterious Seed pot
        for (let k = 0; k < 6; k++) {
          const lp = (t * 0.45 + k / 6) % 1;
          const [px, py] = uv(0.827 + Math.sin(t * 2.1 + k * 1.4) * 0.015, 0.62 - lp * 0.14);
          ctx.fillStyle = `rgba(180, 255, 175, ${Math.sin(lp * Math.PI) * 0.85})`;
          ctx.beginPath();
          ctx.arc(px, py, (1.8 + (k % 2)) * scaleY, 0, Math.PI * 2);
          ctx.fill();
        }

        // Distant cottage hearth smoke
        for (const sm of smokes) {
          sm.age += dt;
          if (sm.age >= sm.maxAge) sm.age = 0;
          const p = sm.age / sm.maxAge;
          const [sx, sy] = uv(0.195 + p * 0.016 + Math.sin(t + sm.age * 2) * 0.002 + sm.drift, 0.60 - p * 0.055);
          ctx.fillStyle = `rgba(255, 251, 242, ${Math.sin(p * Math.PI) * 0.24})`;
          ctx.beginPath();
          ctx.arc(sx, sy, (2.6 + p * 8) * scaleY, 0, Math.PI * 2);
          ctx.fill();
        }

        // Stream sparkles
        for (let k = 0; k < 5; k++) {
          const sp = 0.5 + 0.5 * Math.sin(t * 3.4 + k * 1.7);
          const [rx, ry] = uv(0.26 + k * 0.036, 0.77 - k * 0.014);
          ctx.fillStyle = `rgba(240, 255, 255, ${sp * 0.6})`;
          ctx.fillRect(rx - 6 * scaleY, ry, 12 * scaleY, 1.5 * scaleY);
        }
      } else if (this.currentStep === 1) {
        // Scene 2: Slanting bamboo sunbeams + lantern glow + tea steam + bamboo leaves + valley motes
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const beamP = 0.7 + Math.sin(t * 1.2) * 0.25;
        const [bx0, by0] = uv(0.16, 0.05);
        const [bx1, by1] = uv(0.56, 0.75);
        const bg = ctx.createLinearGradient(bx0, by0, bx1, by1);
        bg.addColorStop(0, `rgba(255, 245, 194, ${0.22 * beamP})`);
        bg.addColorStop(0.6, `rgba(255, 232, 152, ${0.08 * beamP})`);
        bg.addColorStop(1, 'rgba(255, 232, 152, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(bx0 - drawW * 0.06, by0);
        ctx.lineTo(bx0 + drawW * 0.14, by0);
        ctx.lineTo(bx1 + drawW * 0.14, by1);
        ctx.lineTo(bx1 - drawW * 0.08, by1);
        ctx.closePath();
        ctx.fill();

        // Hanging pavilion lantern soft flicker
        const [lx, ly] = uv(0.625, 0.372);
        const lp = 0.76 + Math.sin(t * 4.2) * 0.16;
        const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, drawW * 0.055);
        lg.addColorStop(0, `rgba(255, 230, 148, ${0.55 * lp})`);
        lg.addColorStop(1, 'rgba(255, 210, 110, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, ly, drawW * 0.055, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Warm tea steam curling gently above the stone-table teapot
        for (const sm of smokes) {
          sm.age += dt;
          if (sm.age >= sm.maxAge) sm.age = 0;
          const p = sm.age / sm.maxAge;
          const [tx, ty] = uv(0.778 + Math.sin(t * 2.2 + sm.age * 3) * 0.005, 0.58 - p * 0.075);
          ctx.fillStyle = `rgba(255, 252, 244, ${Math.sin(p * Math.PI) * 0.34})`;
          ctx.beginPath();
          ctx.arc(tx, ty, (2.2 + p * 6.5) * scaleY, 0, Math.PI * 2);
          ctx.fill();
        }

        // Drifting sunlit emerald bamboo leaves
        for (const lf of bambooLeaves) {
          lf.x += (lf.vx + Math.sin(t * 1.6 + lf.phase) * 14) * dt;
          lf.y += lf.vy * dt;
          lf.rot += lf.vrot * dt;
          if (lf.x > w + 20) lf.x = -20;
          if (lf.y > h + 20) {
            lf.y = -20;
            lf.x = Math.random() * w;
          }
          ctx.save();
          ctx.translate(lf.x, lf.y);
          ctx.rotate(lf.rot);
          ctx.fillStyle = 'rgba(130, 198, 102, 0.78)';
          ctx.beginPath();
          ctx.ellipse(0, 0, lf.len * 0.55, lf.len * 0.18, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Rising golden-jade spirit motes from the misty Cloudwood valley
        for (const m of motes) {
          m.v -= m.vy * dt;
          if (m.v < 0.06) m.v = 0.86;
          const [mx, my] = uv(m.u + Math.sin(t * 1.4 + m.phase) * 0.01, m.v);
          const a = Math.sin(m.v * Math.PI) * 0.65;
          ctx.fillStyle = `rgba(255, 240, 170, ${a})`;
          ctx.beginPath();
          ctx.arc(mx, my, m.r * scaleY, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Scene 3: Pixel-centered carved walnut & antique-gold archway plaque synchronized with game UI
        const [boardL, boardT] = uv(0.433, 0.315);
        const [boardR, boardB] = uv(0.566, 0.368);
        const bw = boardR - boardL;
        const bh = boardB - boardT;
        const signX = (boardL + boardR) * 0.5;
        const signY = (boardT + boardB) * 0.5 + bh * 0.03;

        ctx.save();
        ctx.globalAlpha = ease;

        // Recessed carved dark-walnut lacquer panel nested cleanly inside the archway's oak frame
        const rad = Math.max(2, bh * 0.14);
        const drawRoundRect = (rx: number, ry: number, rw: number, rh: number, r: number) => {
          ctx.beginPath();
          ctx.moveTo(rx + r, ry);
          ctx.lineTo(rx + rw - r, ry);
          ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r);
          ctx.lineTo(rx + rw, ry + rh - r);
          ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh);
          ctx.lineTo(rx + r, ry + rh);
          ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r);
          ctx.lineTo(rx, ry + r);
          ctx.quadraticCurveTo(rx, ry, rx + r, ry);
          ctx.closePath();
        };

        // Subtle recessed drop shadow into oak frame
        drawRoundRect(boardL - 1, boardT - 1, bw + 2, bh + 2, rad);
        ctx.fillStyle = 'rgba(34, 16, 6, 0.65)';
        ctx.fill();

        // Warm carved walnut lacquer body
        const woodGrad = ctx.createLinearGradient(0, boardT, 0, boardB);
        woodGrad.addColorStop(0, '#5a2f15');
        woodGrad.addColorStop(0.5, '#42200c');
        woodGrad.addColorStop(1, '#2f1506');
        drawRoundRect(boardL, boardT, bw, bh, rad);
        ctx.fillStyle = woodGrad;
        ctx.fill();

        // Antique gold outer bevel border
        ctx.lineWidth = Math.max(1.2, bh * 0.065);
        ctx.strokeStyle = '#d4a045';
        ctx.stroke();

        // Delicate inner gold filigree hairline
        const inset = Math.max(2.5, bh * 0.13);
        drawRoundRect(boardL + inset, boardT + inset, bw - inset * 2, bh - inset * 2, Math.max(1, rad * 0.6));
        ctx.lineWidth = Math.max(0.7, bh * 0.028);
        ctx.strokeStyle = 'rgba(247, 215, 134, 0.48)';
        ctx.stroke();

        // Twin miniature jade-emerald diamond studs matching speaker tag & header plaques
        const gemR = Math.max(2.6, bh * 0.145);
        const gemInsetX = bw * 0.075;
        for (const gx of [boardL + gemInsetX, boardR - gemInsetX]) {
          ctx.save();
          ctx.translate(gx, (boardT + boardB) * 0.5);
          ctx.rotate(Math.PI / 4);
          const gg = ctx.createLinearGradient(-gemR, -gemR, gemR, gemR);
          gg.addColorStop(0, '#b8ffe4');
          gg.addColorStop(0.5, '#37bd8f');
          gg.addColorStop(1, '#15664b');
          ctx.fillStyle = gg;
          ctx.fillRect(-gemR * 0.65, -gemR * 0.65, gemR * 1.3, gemR * 1.3);
          ctx.lineWidth = 0.85;
          ctx.strokeStyle = '#f7df99';
          ctx.strokeRect(-gemR * 0.65, -gemR * 0.65, gemR * 1.3, gemR * 1.3);
          ctx.restore();
        }

        // Gilded embossed serif calligraphy centered cleanly with generous side margins
        const signText = this.lang === 'en' ? 'THANH KHE VILLAGE' : 'THANH KHÊ THÔN';
        const fontPx = Math.max(9, Math.round(bh * (this.lang === 'en' ? 0.36 : 0.42)));
        const maxTextW = bw * 0.76;
        ctx.font = `800 ${fontPx}px "Noto Serif", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Deep carved wood shadow under gold lettering
        ctx.fillStyle = 'rgba(22, 8, 2, 0.88)';
        ctx.fillText(signText, signX, signY + Math.max(1, fontPx * 0.08), maxTextW);

        // Luminous warm gold-ivory lettering gradient
        const txtGrad = ctx.createLinearGradient(0, signY - fontPx * 0.5, 0, signY + fontPx * 0.5);
        txtGrad.addColorStop(0, '#fff7d6');
        txtGrad.addColorStop(0.55, '#f6d482');
        txtGrad.addColorStop(1, '#d49d3b');
        ctx.fillStyle = txtGrad;
        ctx.fillText(signText, signX, signY, maxTextW);
        ctx.restore();

        // Radiant sunrise behind archway
        const [sunX, sunY] = uv(0.495, 0.44);
        const sunP = 0.78 + Math.sin(t * 1.15) * 0.2;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, drawW * 0.28);
        sg.addColorStop(0, `rgba(255, 246, 200, ${0.24 * sunP})`);
        sg.addColorStop(1, 'rgba(255, 224, 146, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sunX, sunY, drawW * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Distant thatched cottage hearth smoke
        for (const sm of smokes) {
          sm.age += dt;
          if (sm.age >= sm.maxAge) sm.age = 0;
          const p = sm.age / sm.maxAge;
          const [sx, sy] = uv(0.245 + p * 0.015 + Math.sin(t + sm.age * 2) * 0.002 + sm.drift, 0.57 - p * 0.05);
          ctx.fillStyle = `rgba(255, 251, 242, ${Math.sin(p * Math.PI) * 0.26})`;
          ctx.beginPath();
          ctx.arc(sx, sy, (2.6 + p * 8) * scaleY, 0, Math.PI * 2);
          ctx.fill();
        }

        // 3 graceful 6-frame flying white cranes
        for (const cr of cranes) {
          cr.x += cr.vx * dt;
          if (cr.x > 1.12) cr.x = -0.12;
          const [cx, cy] = uv(cr.x, cr.y + Math.sin(t * 1.7 + cr.phase) * 0.014);
          const fIdx = ((Math.floor(t * cr.speed + cr.phase) % 6) + 6) % 6;
          const cImg = this.cranesImg[fIdx];
          if (!ready(cImg)) continue;
          const cw = cr.size * scaleY;
          const ch = cw * (cImg.naturalHeight / cImg.naturalWidth);
          ctx.drawImage(cImg, cx - cw * 0.5, cy - ch * 0.5, cw, ch);
        }
      }

      // Drifting pink peach petals on Scene 1 & Scene 3
      if (this.currentStep !== 1) {
        for (const p of petals) {
          p.x += (p.vx + Math.sin(t * 1.3 + p.phase) * 10) * dt;
          p.y += p.vy * dt;
          p.rot += p.vrot * dt;
          if (p.x > w + 20) p.x = -20;
          if (p.y > h + 20) {
            p.y = -20;
            p.x = Math.random() * w * 0.7;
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
      }

      // Soft warm cinematic bottom vignette behind dialogue scroll so parchment pops cleanly
      const vig = ctx.createLinearGradient(0, h * 0.62, 0, h);
      vig.addColorStop(0, 'rgba(32, 16, 6, 0)');
      vig.addColorStop(1, 'rgba(32, 16, 6, 0.34)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, h * 0.62, w, h * 0.38);

      // 3. LIVE2D 60FPS SELECTED HERO ON THE LEFT BESIDE THE DIALOGUE SCROLL
      if (this.actionActive) {
        this.actionElapsed += dt;
        if (this.actionElapsed >= this.actionDur) {
          this.actionActive = false;
          this.actionElapsed = 0;
        }
      }

      if (this.blinkRemaining > 0) {
        this.blinkRemaining = Math.max(0, this.blinkRemaining - dt);
      } else {
        this.blinkCountdown -= dt;
        if (this.blinkCountdown <= 0) {
          this.blinkRemaining = 0.14;
          this.blinkCountdown = 2.6 + Math.random() * 1.8;
        }
      }

      const rig = this.heroRigs[this.currentHero];
      let actionPower = 0;
      let hopLift = 0;
      let squash = 0;
      if (this.actionActive) {
        const p = Math.max(0, Math.min(1, this.actionElapsed / this.actionDur));
        actionPower = Math.sin(p * Math.PI);
        if (this.currentStep === 2) {
          // Excited ready-to-embark hop!
          if (p < 0.16) squash = Math.sin((p / 0.16) * Math.PI) * 0.04;
          else if (p < 0.54) {
            hopLift = Math.sin(((p - 0.16) / 0.38) * Math.PI) * 0.72;
            squash = -hopLift * 0.025;
          }
        }
      }

      // Choose expressive face matching the story step
      let activeFace: HTMLImageElement = rig.base;
      if (this.currentStep === 2) {
        activeFace = ready(rig.hihi) ? rig.hihi : rig.base;
      } else if (this.currentStep === 1 && this.actionActive && this.actionElapsed < this.actionDur * 0.82) {
        if (rig.wink && ready(rig.wink)) activeFace = rig.wink;
        else if (this.currentHero === 'to_mien' && ready(rig.hihi)) activeFace = rig.hihi;
      } else if (this.blinkRemaining > 0 && ready(rig.blink)) {
        activeFace = rig.blink;
      }

      const heroImg = ready(activeFace) ? activeFace : rig.base;
      if (ready(heroImg)) {
        const targetH = Math.min(h * rig.hFrac, 360);
        const targetW = targetH * (heroImg.naturalWidth / heroImg.naturalHeight);
        const heroCx = Math.max(targetW * 0.54 + 8, w * 0.148);
        const heroBottom = h - 4;

        // Soft warm ground contact shadow
        ctx.save();
        ctx.fillStyle = 'rgba(30, 14, 4, 0.3)';
        ctx.beginPath();
        ctx.ellipse(heroCx, heroBottom - 6, targetW * 0.32, targetH * 0.032, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const meshState: Live2DMeshState = {
          t,
          actionPower,
          actionPhase: this.actionElapsed,
          hopLift,
          squash,
        };
        drawLive2DHero(ctx, this.currentHero, heroImg, heroCx - targetW * 0.5, heroBottom - targetH, targetW, targetH, meshState);
      }

      // Subtle hero-specific ambient particles beside the hero
      this.ambientTimer += dt;
      if (this.ambientTimer > 0.75) {
        this.ambientTimer = 0;
        const hx = Math.max(85, w * 0.148);
        if (this.currentHero === 'to_mien') {
          this.vfxList.push({
            x: hx + (Math.random() - 0.2) * 36,
            y: h * 0.58,
            vx: 10 + Math.random() * 12,
            vy: -24 - Math.random() * 14,
            life: 0,
            maxLife: 1.45,
            size: 13 + Math.random() * 4,
            kind: 'note',
            symbol: Math.random() > 0.5 ? '♪' : '♫',
            color: 'rgba(255, 244, 178, ',
            phase: Math.random() * Math.PI * 2,
          });
        } else if (this.currentHero === 'diep_van_sinh' || this.currentHero === 'lam_thanh_dao') {
          this.vfxList.push({
            x: hx + (Math.random() - 0.5) * 52,
            y: h * 0.62,
            vx: (Math.random() - 0.5) * 14,
            vy: -20 - Math.random() * 14,
            life: 0,
            maxLife: 1.3,
            size: 4.5 + Math.random() * 2.5,
            kind: 'leaf',
            color: rig.ringPrimary,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }

      for (let i = this.vfxList.length - 1; i >= 0; i--) {
        const v = this.vfxList[i];
        v.life += dt;
        if (v.life >= v.maxLife) {
          this.vfxList.splice(i, 1);
          continue;
        }
        const p = v.life / v.maxLife;
        const alpha = Math.sin(p * Math.PI) * 0.9;
        v.x += (v.vx + Math.sin(t * 2.6 + v.phase) * 10) * dt;
        v.y += v.vy * dt;
        ctx.save();
        if (v.kind === 'note' && v.symbol) {
          ctx.font = `700 ${Math.round(v.size)}px Georgia, serif`;
          ctx.fillStyle = `${v.color}${alpha})`;
          ctx.shadowColor = 'rgba(255, 224, 128, 0.8)';
          ctx.shadowBlur = 7;
          ctx.fillText(v.symbol, v.x, v.y);
        } else if (v.kind === 'leaf') {
          ctx.translate(v.x, v.y);
          ctx.rotate(t * 2.3 + v.phase);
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
  }

  private resize(): void {
    if (!this.ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    this.canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}
