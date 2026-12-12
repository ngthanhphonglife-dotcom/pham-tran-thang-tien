/**
 * Màn 1 — 1:1 Living Scene matching IMG_8200.png (60fps)
 * - Far Sky (m1_sky.jpg), Midground Valley (m1_mid.png), and Plate 3 Foreground (steps+lantern, peach, bamboo)
 *   are LOCKED together in exact IMG_8200.png UV coordinates (ZERO drifting/sliding of static scenery!).
 * - Plate 5 cartoon clouds removed completely (using natural painted mist from m1_mid.png).
 * - Natural living animations only:
 *   1. Soft golden sunrise rays breathing gently from upper-right
 *   2. Delicate curling chimney smoke from the thatched cottage
 *   3. Shimmering flowing ripples along the turquoise valley stream
 *   4. Cohesive 4-crane flock gliding across the sunrise sky with true 6-frame wing animation (m1_crane_1..6)
 *   5. Warm flickering candle glow inside the stone village lantern
 *   6. Gentle drifting pink peach petals (m1_petal_1..5) & tiny golden spirit motes
 */

const RIVER_CURVE: ReadonlyArray<[number, number]> = [
  [0.448, 0.625],
  [0.408, 0.66],
  [0.432, 0.70],
  [0.388, 0.745],
  [0.328, 0.795],
  [0.352, 0.855],
  [0.415, 0.905],
];

function sampleCurve(pts: ReadonlyArray<[number, number]>, u: number): [number, number] {
  const clamped = Math.max(0, Math.min(0.9999, u));
  const scaled = clamped * (pts.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const a = pts[idx];
  const b = pts[Math.min(pts.length - 1, idx + 1)];
  return [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
}

function loadImage(src: string): HTMLImageElement {
  const img = new Image();
  img.src = src;
  return img;
}

function ready(img: HTMLImageElement): boolean {
  return img.complete && img.naturalWidth > 0;
}

export class LoadingScene {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;

  private skyImg = loadImage('./art/m1_sky.jpg');
  private midImg = loadImage('./art/m1_mid.png');
  private fgPeach = loadImage('./art/m1_fg_peach.png');
  private fgSteps = loadImage('./art/m1_fg_steps.png');
  private fgBamboo = loadImage('./art/m1_fg_bamboo.png');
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

  setProgress(_pct: number): void {
    // 4-frame blooming lotus & golden bar progress are updated in main.ts
  }

  start(): void {
    if (this.running || !this.ctx) return;
    this.running = true;

    const w0 = window.innerWidth;
    const h0 = window.innerHeight;

    // Cohesive 4-crane flock matching IMG_8200.png formation, starting right in the left sunrise sky
    const flock = {
      u: 0.275,
      speedU: 0.022,
      members: [
        { du: -0.068, dv: 0.012, sizeU: 0.036, phase: 0.9, flapSpeed: 6.0 },
        { du: 0.004, dv: -0.022, sizeU: 0.056, phase: 0.0, flapSpeed: 5.6 },
        { du: -0.032, dv: 0.044, sizeU: 0.048, phase: 2.2, flapSpeed: 5.9 },
        { du: 0.072, dv: 0.034, sizeU: 0.044, phase: 3.7, flapSpeed: 6.2 },
      ],
    };

    // Cottage chimney smoke puffs
    const chimneys: Array<[number, number]> = [
      [0.246, 0.605],
      [0.562, 0.588],
    ];
    const smokes = Array.from({ length: 12 }, (_, i) => ({
      chimney: i % chimneys.length,
      age: (i / 12) * 3.6,
      maxAge: 3.6 + (i % 2) * 0.5,
      drift: (Math.random() - 0.5) * 0.006,
    }));

    // Flowing turquoise river shimmers
    const riverShimmers = Array.from({ length: 15 }, (_, i) => ({
      u: i / 15,
      speed: 0.1 + (i % 3) * 0.03,
      side: ((i % 5) - 2) * 0.006,
      len: 11 + (i % 3) * 6,
    }));

    // Delicate drifting pink peach petals (compact natural scale matching IMG_8200.png)
    const petals = Array.from({ length: 11 }, (_, i) => ({
      imgIdx: i % 5,
      x: Math.random() * w0,
      y: Math.random() * h0,
      vx: 15 + Math.random() * 14,
      vy: 9 + Math.random() * 10,
      size: 11 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 1.8,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.85 + Math.random() * 0.12,
    }));

    // Subtle rising golden spirit motes
    const sparkles = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random() * w0,
      y: Math.random() * h0,
      vy: -7 - Math.random() * 9,
      r: 1.3 + Math.random() * 1.6,
      phase: i * 0.9,
    }));

    const startTime = performance.now();
    let last = startTime;

    const tick = (now: number) => {
      if (!this.running || !this.ctx) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - startTime) / 1000;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const ctx = this.ctx;

      // Adaptive wide-screen framing: preserves nearly 100% of IMG_8200.png composition
      // (peaks, village, 2 bridges, river, stone steps & bamboo) on 19.5:9 iPhones without over-cropping
      const imgW = 1600;
      const imgH = 900;
      const viewAspect = w / Math.max(1, h);
      const artAspect = imgW / imgH;
      const stretchX = viewAspect > artAspect ? Math.min(1.12, viewAspect / artAspect) : 1.0;
      const scaleY = Math.max(h / imgH, w / stretchX / imgW);
      const drawW = imgW * scaleY * stretchX;
      const drawH = imgH * scaleY;
      const x0 = (w - drawW) * 0.5;
      const y0 = (h - drawH) * 0.48;

      const uv = (u: number, v: number): [number, number] => [x0 + u * drawW, y0 + v * drawH];

      ctx.clearRect(0, 0, w, h);

      // ============================================================
      // 1. FAR SUNRISE SKY & DISTANT PEAKS (IMG_8201) — STATIC LOCKED
      // ============================================================
      if (ready(this.skyImg)) {
        ctx.drawImage(this.skyImg, x0, y0, drawW, drawH);
      } else {
        ctx.fillStyle = '#f2deb0';
        ctx.fillRect(0, 0, w, h);
      }

      // Soft breathing golden sunrise beams from upper-center-right
      const [sunX, sunY] = uv(0.56, 0.22);
      const sunPulse = 0.72 + Math.sin(t * 1.1) * 0.22;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.translate(sunX, sunY);
      ctx.rotate(Math.sin(t * 0.18) * 0.04);
      for (let i = 0; i < 5; i++) {
        const ang = 0.35 + i * 0.24;
        ctx.save();
        ctx.rotate(ang);
        const rayLen = Math.max(w, h) * 0.58;
        const rg = ctx.createLinearGradient(0, 0, 0, rayLen);
        rg.addColorStop(0, `rgba(255, 245, 200, ${0.13 * sunPulse})`);
        rg.addColorStop(0.55, `rgba(255, 228, 150, ${0.04 * sunPulse})`);
        rg.addColorStop(1, 'rgba(255, 228, 150, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(12, 0);
        ctx.lineTo(54, rayLen);
        ctx.lineTo(-54, rayLen);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // ============================================================
      // 2. MIDGROUND VALLEY, COTTAGES & PINE PEAKS (IMG_8202) — STATIC LOCKED
      // ============================================================
      if (ready(this.midImg)) {
        ctx.drawImage(this.midImg, x0, y0, drawW, drawH);
      }

      // ============================================================
      // 3. LIVING VALLEY DETAILS — CHIMNEY SMOKE & STREAM SHIMMERS
      // ============================================================
      for (const sm of smokes) {
        sm.age += dt;
        if (sm.age >= sm.maxAge) sm.age = 0;
        const p = sm.age / sm.maxAge;
        const [cu, cv] = chimneys[sm.chimney];
        const [sx, sy] = uv(cu + p * 0.018 + Math.sin(t * 1.3 + sm.age * 2) * 0.003 + sm.drift, cv - p * 0.068);
        ctx.fillStyle = `rgba(255, 251, 242, ${Math.sin(p * Math.PI) * 0.28})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (3.5 + p * 12) * scaleY, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const rs of riverShimmers) {
        rs.u = (rs.u + rs.speed * dt) % 1;
        const [ru, rv] = sampleCurve(RIVER_CURVE, rs.u);
        const [rx, ry] = uv(ru + rs.side, rv);
        const a = Math.sin(rs.u * Math.PI) * 0.52;
        ctx.strokeStyle = `rgba(240, 253, 255, ${a})`;
        ctx.lineWidth = 1.8 * scaleY;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rx - rs.len * 0.5 * scaleY, ry);
        ctx.lineTo(rx + rs.len * 0.5 * scaleY, ry + 2.4 * scaleY);
        ctx.stroke();
      }

      // ============================================================
      // 4. 4-CRANE FLOCK WITH TRUE 6-FRAME WING ANIMATION (IMG_8204)
      // ============================================================
      flock.u += flock.speedU * dt;
      if (flock.u > 1.16) flock.u = -0.14;
      for (const m of flock.members) {
        const fIdx = Math.floor((t * m.flapSpeed + m.phase) % 6);
        const img = this.cranesImg[fIdx];
        if (!ready(img)) continue;
        const [cx, cy] = uv(flock.u + m.du, 0.375 + m.dv + Math.sin(t * 1.45 + m.phase) * 0.007);
        const cw = drawW * m.sizeU;
        const ch = cw * (img.naturalHeight / img.naturalWidth);
        ctx.drawImage(img, cx - cw * 0.5, cy - ch * 0.5, cw, ch);
      }

      // ============================================================
      // 5. PLATE 3 FOREGROUND (STEPS+LANTERN, PEACH, BAMBOO) — 100% STATIC LOCKED TO IMG_8200.png!
      // ============================================================
      if (ready(this.fgSteps)) {
        const [sx, sy] = uv(-0.015, 0.658);
        const sw = drawW * 0.312;
        const sh = drawH * 0.358;
        ctx.drawImage(this.fgSteps, sx, sy, sw, sh);

        // Warm flickering candle glow inside the stone village lantern window
        const lanX = sx + sw * 0.648;
        const lanY = sy + sh * 0.418;
        const lf = 0.8 + Math.sin(t * 6.8) * 0.13 + Math.sin(t * 11.7) * 0.07;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const lg = ctx.createRadialGradient(lanX, lanY, 2, lanX, lanY, sw * 0.21);
        lg.addColorStop(0, `rgba(255, 240, 162, ${0.78 * lf})`);
        lg.addColorStop(0.45, `rgba(255, 200, 96, ${0.26 * lf})`);
        lg.addColorStop(1, 'rgba(255, 200, 96, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lanX, lanY, sw * 0.21, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (ready(this.fgPeach)) {
        const [px, py] = uv(-0.008, -0.018);
        ctx.drawImage(this.fgPeach, px, py, drawW * 0.295, drawH * 0.336);
      }

      if (ready(this.fgBamboo)) {
        const [bx, by] = uv(0.818, 0.355);
        ctx.drawImage(this.fgBamboo, bx, by, drawW * 0.195, drawH * 0.655);
      }

      // ============================================================
      // 6. DELICATE DRIFTING PETALS & SUBTLE GOLDEN SPARKLES
      // ============================================================
      for (const s of sparkles) {
        s.y += s.vy * dt;
        s.x += Math.sin(t * 1.4 + s.phase) * 9 * dt;
        if (s.y < -10) {
          s.y = h + 10;
          s.x = Math.random() * w;
        }
        const a = 0.32 + Math.sin(t * 3.1 + s.phase) * 0.32;
        ctx.fillStyle = `rgba(255, 242, 182, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of petals) {
        p.x += (p.vx + Math.sin(t * 1.3 + p.phase) * 11) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.x > w + 24) p.x = -24;
        if (p.y > h + 24) {
          p.y = -24;
          p.x = Math.random() * w * 0.72;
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
