/**
 * Màn 1 — AAA Hand-Painted 7-Layer Living Loading Scene (60fps)
 * Built 100% from the user's custom 4 Gemini hand-painted asset layers:
 *  - Ảnh 1 (m1_bg.jpg): Deep golden sunrise valley, Tiên Môn & Cloud Staircase
 *  - Ảnh 2 (m1_fg_peach, m1_fg_steps, m1_fg_bamboo): Separated swaying foreground layers
 *  - Ảnh 3 (m1_cloud_1..3, m1_crane_1..3, m1_lotus, m1_petal_1..4): Hand-painted animated clouds,
 *          3-frame flapping red-crowned white cranes, tumbling peach petals & golden lotus
 *  - Ảnh 4 (m1_ui_plaque, m1_ui_bar): Hand-painted carved wood-jade UI frames
 */

const STAIR_CURVE: ReadonlyArray<[number, number]> = [
  [0.64, 0.84],
  [0.73, 0.76],
  [0.79, 0.68],
  [0.77, 0.59],
  [0.70, 0.52],
  [0.65, 0.46],
  [0.695, 0.41],
  [0.732, 0.31],
];

const RIVER_CURVE: ReadonlyArray<[number, number]> = [
  [0.36, 0.64],
  [0.295, 0.69],
  [0.36, 0.74],
  [0.39, 0.79],
  [0.31, 0.85],
  [0.20, 0.91],
  [0.12, 0.98],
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
  private walkerCanvas: HTMLCanvasElement;
  private walkerCtx: CanvasRenderingContext2D | null;

  private bgImg = loadImage('./art/m1_bg.jpg');
  private animImg = loadImage('./art/anim_diep_van_sinh.png');
  private fgPeach = loadImage('./art/m1_fg_peach.png');
  private fgSteps = loadImage('./art/m1_fg_steps.png');
  private fgBamboo = loadImage('./art/m1_fg_bamboo.png');
  private cloudsImg = [
    loadImage('./art/m1_cloud_1.png'),
    loadImage('./art/m1_cloud_2.png'),
    loadImage('./art/m1_cloud_3.png'),
  ];
  private cranesImg = [
    loadImage('./art/m1_crane_1.png'),
    loadImage('./art/m1_crane_2.png'),
    loadImage('./art/m1_crane_3.png'),
  ];
  private petalsImg = [
    loadImage('./art/m1_petal_1.png'),
    loadImage('./art/m1_petal_2.png'),
    loadImage('./art/m1_petal_3.png'),
    loadImage('./art/m1_petal_4.png'),
  ];

  private running = false;
  private rafId = 0;
  private progress = 0;
  private readyToEnter = false;

  private targetCamX = 0;
  private targetCamY = 0;
  private camX = 0;
  private camY = 0;

  private resizeHandler: () => void;
  private pointerMoveHandler: (e: PointerEvent) => void;

  constructor(canvas: HTMLCanvasElement, walkerCanvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.walkerCanvas = walkerCanvas;
    this.walkerCtx = walkerCanvas.getContext('2d');

    this.resizeHandler = () => this.resize();
    this.pointerMoveHandler = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      this.targetCamX = Math.max(-1, Math.min(1, nx));
      this.targetCamY = Math.max(-1, Math.min(1, ny));
    };

    this.resize();
    window.addEventListener('resize', this.resizeHandler);
    window.addEventListener('pointermove', this.pointerMoveHandler, { passive: true });
  }

  setProgress(pct: number): void {
    this.progress = Math.max(0, Math.min(100, pct));
    if (this.progress >= 100) this.readyToEnter = true;
  }

  start(): void {
    if (this.running || !this.ctx) return;
    this.running = true;

    const w0 = window.innerWidth;
    const h0 = window.innerHeight;

    // 3-tier hand-painted drifting watercolor clouds (using m1_cloud_1..3.png)
    const clouds = [
      { imgIdx: 0, u: 0.05, v: 0.24, wScale: 0.22, speed: 0.008, depth: 0.55, alpha: 0.72, phase: 0.4 },
      { imgIdx: 2, u: 0.48, v: 0.16, wScale: 0.14, speed: 0.006, depth: 0.5, alpha: 0.65, phase: 1.7 },
      { imgIdx: 1, u: 0.34, v: 0.52, wScale: 0.2, speed: 0.013, depth: 0.76, alpha: 0.82, phase: 2.3 },
      { imgIdx: 0, u: 0.66, v: 0.58, wScale: 0.25, speed: 0.011, depth: 0.82, alpha: 0.78, phase: 3.1 },
      { imgIdx: 2, u: 0.86, v: 0.48, wScale: 0.17, speed: 0.015, depth: 0.86, alpha: 0.76, phase: 4.5 },
      { imgIdx: 1, u: -0.1, v: 0.62, wScale: 0.22, speed: 0.017, depth: 0.92, alpha: 0.7, phase: 5.2 },
    ];

    // Flapping 3-frame red-crowned white cranes (ping-pong 0 -> 1 -> 2 -> 1)
    const cranes = [
      { x: w0 * 0.12, y: h0 * 0.22, speed: 34, size: 62, depth: 0.7, phase: 0.0, flapSpeed: 4.6 },
      { x: w0 * 0.44, y: h0 * 0.17, speed: 26, size: 46, depth: 0.58, phase: 1.4, flapSpeed: 4.2 },
      { x: w0 * 0.76, y: h0 * 0.28, speed: 42, size: 74, depth: 0.84, phase: 2.8, flapSpeed: 5.0 },
      { x: w0 * 0.28, y: h0 * 0.34, speed: 22, size: 38, depth: 0.52, phase: 3.9, flapSpeed: 3.9 },
    ];

    // Ascending spirit wisps along Ảnh_1's Cloud Staircase
    const stairWisps = Array.from({ length: 16 }, (_, i) => ({
      u: i / 16,
      speed: 0.11 + (i % 3) * 0.035,
      offset: ((i % 5) - 2) * 0.005,
      size: 2.8 + (i % 3) * 1.4,
      gold: i % 2 === 0,
    }));

    // Village chimney smoke puffs from Ảnh_1's left valley cottages
    const chimneys: Array<[number, number]> = [
      [0.185, 0.66],
      [0.125, 0.715],
      [0.445, 0.61],
    ];
    const smokes = Array.from({ length: 18 }, (_, i) => ({
      chimney: i % chimneys.length,
      age: (i / 18) * 3.2,
      maxAge: 3.2 + (i % 3) * 0.5,
      drift: (Math.random() - 0.5) * 0.01,
    }));

    // Flowing water shimmer streaks along Ảnh_1's turquoise river
    const riverShimmers = Array.from({ length: 18 }, (_, i) => ({
      u: i / 18,
      speed: 0.12 + (i % 3) * 0.04,
      side: ((i % 5) - 2) * 0.008,
      len: 14 + (i % 3) * 8,
    }));

    // Hand-painted tumbling pink petals (using m1_petal_1..4.png) at 2 parallax depths
    const petals = Array.from({ length: 28 }, (_, i) => {
      const isFg = i >= 20;
      return {
        imgIdx: i % 4,
        x: Math.random() * w0,
        y: Math.random() * h0,
        vx: isFg ? 48 + Math.random() * 28 : 22 + Math.random() * 22,
        vy: isFg ? 26 + Math.random() * 18 : 13 + Math.random() * 15,
        size: isFg ? 24 + Math.random() * 12 : 12 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2.8,
        phase: Math.random() * Math.PI * 2,
        depth: isFg ? 1.55 : 1.15,
        alpha: isFg ? 0.72 : 0.92,
      };
    });

    // Rising golden-jade spirit fireflies
    const fireflies = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * w0,
      y: Math.random() * h0,
      vy: -13 - Math.random() * 18,
      r: 2.0 + Math.random() * 2.8,
      gold: i % 3 !== 0,
      depth: 1.05 + (i % 3) * 0.22,
      phase: Math.random() * Math.PI * 2,
    }));

    const startTime = performance.now();
    let last = startTime;
    const flapCycle = [0, 1, 2, 1];

    const tick = (now: number) => {
      if (!this.running || !this.ctx) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - startTime) / 1000;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const ctx = this.ctx;

      // Smooth 2.5D orbital parallax + interactive finger drag parallax
      const autoX = Math.sin(t * 0.42) * 0.65;
      const autoY = Math.cos(t * 0.31) * 0.42;
      this.camX += (autoX + this.targetCamX * 0.65 - this.camX) * Math.min(1, dt * 3.8);
      this.camY += (autoY + this.targetCamY * 0.65 - this.camY) * Math.min(1, dt * 3.8);
      this.targetCamX *= 1 - dt * 0.75;
      this.targetCamY *= 1 - dt * 0.75;

      const maxShiftX = Math.min(30, w * 0.034);
      const maxShiftY = Math.min(14, h * 0.028);

      const imgW = ready(this.bgImg) ? this.bgImg.naturalWidth : 1600;
      const imgH = ready(this.bgImg) ? this.bgImg.naturalHeight : 900;
      const breatheZoom = 1.07 + Math.sin(t * 0.26) * 0.018;
      const coverScale = Math.max(w / imgW, h / imgH) * breatheZoom;
      const drawW = imgW * coverScale;
      const drawH = imgH * coverScale;
      const baseX0 = (w - drawW) * 0.5;
      const baseY0 = (h - drawH) * 0.24;

      const uv = (u: number, v: number, depth = 1.0): [number, number] => [
        baseX0 + u * drawW - this.camX * maxShiftX * depth,
        baseY0 + v * drawH - this.camY * maxShiftY * depth,
      ];

      ctx.clearRect(0, 0, w, h);

      // ============================================================
      // LAYER 1: HAND-PAINTED SUNRISE VALLEY BACKDROP (Ảnh 1)
      // ============================================================
      if (ready(this.bgImg)) {
        const [bx0, by0] = uv(0, 0, 0.45);
        ctx.drawImage(this.bgImg, bx0, by0, drawW, drawH);
      } else {
        ctx.fillStyle = '#3b2817';
        ctx.fillRect(0, 0, w, h);
      }

      // Volumetric golden sunbeams from sunrise horizon (0.41, 0.34) & Tiên Môn radiance (0.735, 0.28)
      const [sunX, sunY] = uv(0.41, 0.34, 0.45);
      const [gateX, gateY] = uv(0.735, 0.28, 0.48);
      const sunPulse = 0.8 + Math.sin(t * 1.8) * 0.2;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.translate(sunX, sunY);
      ctx.rotate(t * 0.035);
      for (let i = 0; i < 8; i++) {
        ctx.rotate((Math.PI * 2) / 8);
        const rayLen = Math.max(w, h) * 0.65;
        const rg = ctx.createLinearGradient(0, 0, 0, rayLen);
        rg.addColorStop(0, `rgba(255, 242, 186, ${0.18 * sunPulse})`);
        rg.addColorStop(0.55, `rgba(255, 224, 134, ${0.05 * sunPulse})`);
        rg.addColorStop(1, 'rgba(255, 224, 134, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(12, 0);
        ctx.lineTo(64, rayLen);
        ctx.lineTo(-64, rayLen);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const gateGrad = ctx.createRadialGradient(gateX, gateY, 6, gateX, gateY, 125 * coverScale);
      gateGrad.addColorStop(0, `rgba(255, 248, 206, ${0.56 * sunPulse})`);
      gateGrad.addColorStop(0.45, `rgba(255, 220, 128, ${0.2 * sunPulse})`);
      gateGrad.addColorStop(1, 'rgba(255, 220, 128, 0)');
      ctx.fillStyle = gateGrad;
      ctx.beginPath();
      ctx.arc(gateX, gateY, 125 * coverScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ============================================================
      // LAYER 2: HAND-PAINTED WATERCOLOR CLOUDS & 3-FRAME CRANES (Ảnh 3)
      // ============================================================
      for (const c of clouds) {
        c.u += c.speed * dt;
        if (c.u > 1.24) c.u = -0.26;
        const img = this.cloudsImg[c.imgIdx];
        if (!ready(img)) continue;
        const [cx, cy] = uv(c.u, c.v, c.depth);
        const cw = w * c.wScale;
        const ch = cw * (img.naturalHeight / img.naturalWidth);
        ctx.save();
        ctx.globalAlpha = c.alpha + Math.sin(t * 0.85 + c.phase) * 0.08;
        ctx.drawImage(img, cx - cw * 0.5, cy - ch * 0.5 + Math.sin(t * 0.9 + c.phase) * 4, cw, ch);
        ctx.restore();
      }

      for (const cr of cranes) {
        cr.x += cr.speed * dt;
        if (cr.x > w + 90) cr.x = -90;
        const fIdx = flapCycle[Math.floor((t * cr.flapSpeed + cr.phase) % 4)];
        const img = this.cranesImg[fIdx];
        if (!ready(img)) continue;
        const cx = cr.x - this.camX * maxShiftX * cr.depth;
        const cy = cr.y + Math.sin(t * 1.5 + cr.phase) * 8 - this.camY * maxShiftY * cr.depth;
        const ch = cr.size * (img.naturalHeight / img.naturalWidth);
        ctx.drawImage(img, cx - cr.size * 0.5, cy - ch * 0.5, cr.size, ch);
      }

      // ============================================================
      // LAYER 3: LIVING VILLAGE SMOKE, FLOWING RIVER & STAIRCASE QI
      // ============================================================
      for (const sm of smokes) {
        sm.age += dt;
        if (sm.age >= sm.maxAge) sm.age = 0;
        const p = sm.age / sm.maxAge;
        const [cu, cv] = chimneys[sm.chimney];
        const [sx, sy] = uv(cu + p * 0.025 + Math.sin(t * 1.5 + sm.age * 2) * 0.004 + sm.drift, cv - p * 0.08, 0.58);
        const rad = (4 + p * 16) * coverScale;
        ctx.fillStyle = `rgba(255, 250, 238, ${Math.sin(p * Math.PI) * 0.34})`;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const rs of riverShimmers) {
        rs.u = (rs.u + rs.speed * dt) % 1;
        const [ru, rv] = sampleCurve(RIVER_CURVE, rs.u);
        const [rx, ry] = uv(ru + rs.side, rv, 0.62);
        const a = Math.sin(rs.u * Math.PI) * 0.62;
        ctx.strokeStyle = `rgba(238, 253, 255, ${a})`;
        ctx.lineWidth = 2.2 * coverScale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rx - rs.len * 0.5 * coverScale, ry);
        ctx.lineTo(rx + rs.len * 0.5 * coverScale, ry + 3 * coverScale);
        ctx.stroke();
      }

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const sw of stairWisps) {
        sw.u = (sw.u + sw.speed * dt) % 1;
        const [su, sv] = sampleCurve(STAIR_CURVE, sw.u);
        const [sx, sy] = uv(su + sw.offset + Math.sin(t * 3 + sw.u * 10) * 0.006, sv, 0.68);
        const a = Math.sin(sw.u * Math.PI) * 0.85;
        ctx.fillStyle = sw.gold
          ? `rgba(255, 236, 158, ${a})`
          : `rgba(148, 242, 202, ${a})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sw.size * coverScale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // ============================================================
      // LAYER 4: SEPARATED FOREGROUND MOSSY STEPS + LANTERN + CHIBI HERO (Ảnh 2)
      // ============================================================
      const stepsDepth = 1.12;
      const stepsW = Math.min(315, w * 0.34);
      const stepsH = ready(this.fgSteps)
        ? stepsW * (this.fgSteps.naturalHeight / this.fgSteps.naturalWidth)
        : 220;
      const stepsX = -14 - this.camX * maxShiftX * stepsDepth;
      const stepsY = h - stepsH * 0.84 - this.camY * maxShiftY * stepsDepth;

      if (ready(this.fgSteps)) {
        ctx.drawImage(this.fgSteps, stepsX, stepsY, stepsW, stepsH);

        // Living flickering warm candle glow right inside the foreground stone lantern window!
        const lanX = stepsX + stepsW * 0.775;
        const lanY = stepsY + stepsH * 0.43;
        const lf = 0.8 + Math.sin(t * 7.6) * 0.14 + Math.sin(t * 12.8) * 0.06;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const lg = ctx.createRadialGradient(lanX, lanY, 3, lanX, lanY, stepsW * 0.28);
        lg.addColorStop(0, `rgba(255, 238, 156, ${0.78 * lf})`);
        lg.addColorStop(0.45, `rgba(255, 198, 92, ${0.28 * lf})`);
        lg.addColorStop(1, 'rgba(255, 198, 92, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lanX, lanY, stepsW * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Real 6-frame animated Chibi Diệp Vân Sinh walking up the mossy stone steps & gazing toward Tiên Môn!
      if (ready(this.animImg)) {
        const fw = Math.floor(this.animImg.naturalWidth / 6);
        const fh = Math.floor(this.animImg.naturalHeight / 4);
        const climbProg = Math.min(1, t / 1.9);
        const ease = 1 - (1 - climbProg) * (1 - climbProg);
        const hx = stepsX + stepsW * (0.56 - ease * 0.14);
        const hy = stepsY + stepsH * (0.76 - ease * 0.26);
        const hh = Math.min(108, h * 0.26);
        const hw = hh * (fw / fh);
        const isWalking = climbProg < 0.99;
        const frameIdx = isWalking ? Math.floor((t * 9.5) % 6) : 0;
        const bob = isWalking
          ? -Math.abs(Math.sin(t * 9.5 * Math.PI * 0.5)) * 3.2
          : Math.sin(t * 2.1) * 1.6;
        const br = isWalking ? 1 : 1 + Math.sin(t * 2.1) * 0.018;

        ctx.fillStyle = 'rgba(34, 24, 14, 0.34)';
        ctx.beginPath();
        ctx.ellipse(hx, hy - 2, hw * 0.26, 4.8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Row 2 = Back view (facing toward Tiên Môn!)
        ctx.drawImage(
          this.animImg,
          frameIdx * fw,
          2 * fh,
          fw,
          fh,
          hx - hw * 0.5,
          hy - hh * br + bob,
          hw,
          hh * br
        );
      }

      // ============================================================
      // LAYER 5: SWAYING FOREGROUND PEACH BRANCH & EMERALD BAMBOO (Ảnh 2, 1.32×)
      // ============================================================
      const wind = Math.sin(t * 1.2) + Math.sin(t * 2.55) * 0.38;

      if (ready(this.fgPeach)) {
        ctx.save();
        const px = -12 - this.camX * maxShiftX * 1.3;
        const py = -10 - this.camY * maxShiftY * 1.3;
        const pw = Math.min(340, w * 0.37);
        const ph = pw * (this.fgPeach.naturalHeight / this.fgPeach.naturalWidth);
        // Pivot right at the woody stem on the left edge so the whole blossom bough sways naturally!
        ctx.translate(px, py + ph * 0.65);
        ctx.rotate(wind * 0.036);
        ctx.drawImage(this.fgPeach, -pw * 0.06, -ph * 0.76, pw, ph);
        ctx.restore();
      }

      if (ready(this.fgBamboo)) {
        ctx.save();
        const bx = w + 16 - this.camX * maxShiftX * 1.35;
        const by = h + 18 - this.camY * maxShiftY * 1.35;
        const bw = Math.min(225, w * 0.24);
        const bh = bw * (this.fgBamboo.naturalHeight / this.fgBamboo.naturalWidth);
        // Pivot at the bottom roots so bamboo tops bend smoothly in the breeze!
        ctx.translate(bx - bw * 0.42, by);
        ctx.rotate(-0.04 + wind * 0.044);
        ctx.drawImage(this.fgBamboo, -bw * 0.45, -bh * 0.94, bw, bh);
        ctx.restore();
      }

      // ============================================================
      // LAYER 6: FIREFLIES & HAND-PAINTED TUMBLING PETALS (Ảnh 3, 1.55×)
      // ============================================================
      for (const f of fireflies) {
        f.y += f.vy * dt;
        f.x += Math.sin(t * 1.6 + f.phase) * 16 * dt;
        if (f.y < -16) {
          f.y = h + 16;
          f.x = Math.random() * w;
        }
        const fx = f.x - this.camX * maxShiftX * f.depth;
        const fy = f.y - this.camY * maxShiftY * f.depth;
        const a = 0.45 + Math.sin(t * 3.8 + f.phase) * 0.4;
        ctx.fillStyle = f.gold
          ? `rgba(255, 238, 162, ${a})`
          : `rgba(156, 242, 200, ${a})`;
        ctx.beginPath();
        ctx.arc(fx, fy, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of petals) {
        p.x += (p.vx + Math.sin(t * 1.5 + p.phase) * 18 + wind * 9) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.x > w + 36) p.x = -36;
        if (p.y > h + 36) {
          p.y = -36;
          p.x = Math.random() * w * 0.65;
        }
        const img = this.petalsImg[p.imgIdx];
        if (!ready(img)) continue;
        const px = p.x - this.camX * maxShiftX * p.depth;
        const py = p.y - this.camY * maxShiftY * p.depth;
        const ph = p.size * (img.naturalHeight / img.naturalWidth);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.drawImage(img, -p.size * 0.5, -ph * 0.5, p.size, ph);
        ctx.restore();
      }

      // Render 6-frame chibi walker marching on top of the hand-painted loading bar
      this.drawChibiWalker(t);

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  private drawChibiWalker(t: number): void {
    const wctx = this.walkerCtx;
    if (!wctx) return;
    const cw = this.walkerCanvas.width;
    const ch = this.walkerCanvas.height;
    wctx.clearRect(0, 0, cw, ch);

    if (!ready(this.animImg)) return;
    const fw = Math.floor(this.animImg.naturalWidth / 6);
    const fh = Math.floor(this.animImg.naturalHeight / 4);
    const done = this.readyToEnter || this.progress >= 99.5;
    const frameIdx = done ? Math.floor((t * 4) % 2) : Math.floor((t * 10.5) % 6);
    const row = done ? 0 : 1;

    wctx.fillStyle = 'rgba(255, 224, 130, 0.36)';
    wctx.beginPath();
    wctx.ellipse(cw * 0.5, ch - 6, 18, 5, 0, 0, Math.PI * 2);
    wctx.fill();

    const bob = done ? Math.sin(t * 3) * 1.6 : -Math.abs(Math.sin(t * 10.5 * Math.PI * 0.5)) * 2.6;
    wctx.drawImage(
      this.animImg,
      frameIdx * fw,
      row * fh,
      fw,
      fh,
      (cw - 56) * 0.5,
      ch - 64 + bob,
      56,
      62
    );
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resizeHandler);
    window.removeEventListener('pointermove', this.pointerMoveHandler);
  }

  private resize(): void {
    if (!this.ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    this.canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}
