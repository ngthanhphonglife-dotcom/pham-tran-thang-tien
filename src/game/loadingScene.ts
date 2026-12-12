/**
 * Màn 1 — Exact Composition & 60fps Living Animation matching the user's approved layout:
 *  - Bright, crisp watercolor sunlight (zero muddy dark vignette)
 *  - NO extra chibi characters cluttering the serene landscape
 *  - Exact layer placement:
 *      • Layer 1 (0.4×): m1_bg.jpg (sunrise valley, Tiên Môn & winding staircase) + soft sunrise rays & portal glow
 *      • Layer 2 (0.65×): Flowing turquoise river shimmers, curling village smoke, ascending golden staircase motes
 *      • Layer 3 (0.78×): Hand-painted swirling clouds nested naturally in the left valley & staircase mist gap
 *      • Layer 4 (0.88×): Cohesive 3-crane flock gliding across the golden upper-left/center sky (3-frame wing flap)
 *      • Layer 5 (1.12×): Flush bottom-left mossy stone steps & glowing lantern (flickering amber flame inside!)
 *      • Layer 6 (1.28×): Swaying top-left blooming peach branch & tall bottom-right swaying emerald bamboo
 *      • Layer 7 (1.45×): Graceful hand-painted pink petals (m1_petal_1..4) & subtle golden spirit sparkles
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

  private bgImg = loadImage('./art/m1_bg.jpg');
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

  private targetCamX = 0;
  private targetCamY = 0;
  private camX = 0;
  private camY = 0;

  private resizeHandler: () => void;
  private pointerMoveHandler: (e: PointerEvent) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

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

  setProgress(_pct: number): void {
    // Progress bar & golden lotus are rendered seamlessly in the HUD track
  }

  start(): void {
    if (this.running || !this.ctx) return;
    this.running = true;

    const w0 = window.innerWidth;
    const h0 = window.innerHeight;

    // Valley-hugging hand-painted watercolor clouds matching the reference layout:
    // Left hill mist bank + base-of-staircase swirling cloud + subtle distant valley wisps
    const valleyClouds = [
      { imgIdx: 1, baseU: 0.11, baseV: 0.51, ampU: 0.032, wRatio: 0.17, speed: 0.38, depth: 0.72, alpha: 0.88, phase: 0.2 },
      { imgIdx: 1, baseU: 0.555, baseV: 0.77, ampU: 0.036, wRatio: 0.145, speed: 0.44, depth: 0.82, alpha: 0.9, phase: 2.1 },
      { imgIdx: 0, baseU: 0.34, baseV: 0.54, ampU: 0.045, wRatio: 0.19, speed: 0.28, depth: 0.62, alpha: 0.42, phase: 1.1 },
      { imgIdx: 2, baseU: 0.87, baseV: 0.49, ampU: 0.03, wRatio: 0.14, speed: 0.34, depth: 0.68, alpha: 0.48, phase: 3.6 },
    ];

    // Cohesive 3-crane V-formation flock gliding gracefully across the golden sky
    const flock = {
      x: w0 * 0.28,
      y: h0 * 0.36,
      speed: 22,
      members: [
        { ox: -52, oy: -12, size: 78, phase: 0.0, flapSpeed: 4.1 },
        { ox: 46, oy: -28, size: 72, phase: 1.35, flapSpeed: 4.3 },
        { ox: -4, oy: 26, size: 76, phase: 2.6, flapSpeed: 3.9 },
      ],
    };

    // Subtle ascending golden spirit motes along the stone staircase
    const stairWisps = Array.from({ length: 12 }, (_, i) => ({
      u: i / 12,
      speed: 0.095 + (i % 3) * 0.028,
      offset: ((i % 5) - 2) * 0.0045,
      size: 2.4 + (i % 3) * 1.1,
    }));

    // Gentle hearth smoke from distant valley village
    const chimneys: Array<[number, number]> = [
      [0.185, 0.66],
      [0.445, 0.61],
    ];
    const smokes = Array.from({ length: 12 }, (_, i) => ({
      chimney: i % chimneys.length,
      age: (i / 12) * 3.4,
      maxAge: 3.4 + (i % 2) * 0.6,
      drift: (Math.random() - 0.5) * 0.008,
    }));

    // Flowing water shimmer streaks along the turquoise river
    const riverShimmers = Array.from({ length: 14 }, (_, i) => ({
      u: i / 14,
      speed: 0.11 + (i % 3) * 0.035,
      side: ((i % 5) - 2) * 0.007,
      len: 13 + (i % 3) * 7,
    }));

    // Serene hand-painted pink petals drifting gently across the landscape (matching reference density)
    const petals = Array.from({ length: 16 }, (_, i) => {
      const isFg = i >= 11;
      return {
        imgIdx: i % 4,
        x: Math.random() * w0,
        y: Math.random() * h0,
        vx: isFg ? 34 + Math.random() * 20 : 16 + Math.random() * 16,
        vy: isFg ? 18 + Math.random() * 14 : 10 + Math.random() * 12,
        size: isFg ? 24 + Math.random() * 10 : 15 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2.1,
        phase: Math.random() * Math.PI * 2,
        depth: isFg ? 1.45 : 1.12,
        alpha: isFg ? 0.88 : 0.94,
      };
    });

    // Subtle rising golden sparkles
    const sparkles = Array.from({ length: 16 }, (_, i) => ({
      x: Math.random() * w0,
      y: Math.random() * h0,
      vy: -9 - Math.random() * 12,
      r: 1.6 + Math.random() * 2.0,
      phase: i * 0.9,
      depth: 1.05 + (i % 3) * 0.18,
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

      // Gentle 2.5D orbital parallax + interactive finger drag parallax
      const autoX = Math.sin(t * 0.36) * 0.55;
      const autoY = Math.cos(t * 0.28) * 0.35;
      this.camX += (autoX + this.targetCamX * 0.6 - this.camX) * Math.min(1, dt * 3.5);
      this.camY += (autoY + this.targetCamY * 0.6 - this.camY) * Math.min(1, dt * 3.5);
      this.targetCamX *= 1 - dt * 0.75;
      this.targetCamY *= 1 - dt * 0.75;

      const maxShiftX = Math.min(22, w * 0.024);
      const maxShiftY = Math.min(10, h * 0.02);

      const imgW = ready(this.bgImg) ? this.bgImg.naturalWidth : 1600;
      const imgH = ready(this.bgImg) ? this.bgImg.naturalHeight : 900;
      const breatheZoom = 1.035 + Math.sin(t * 0.24) * 0.012;
      const coverScale = Math.max(w / imgW, h / imgH) * breatheZoom;
      const drawW = imgW * coverScale;
      const drawH = imgH * coverScale;
      const baseX0 = (w - drawW) * 0.5;
      const baseY0 = (h - drawH) * 0.26;

      const uv = (u: number, v: number, depth = 1.0): [number, number] => [
        baseX0 + u * drawW - this.camX * maxShiftX * depth,
        baseY0 + v * drawH - this.camY * maxShiftY * depth,
      ];

      ctx.clearRect(0, 0, w, h);

      // ============================================================
      // LAYER 1: SUNRISE VALLEY BACKDROP + SOFT GOLDEN SUNBEAMS
      // ============================================================
      if (ready(this.bgImg)) {
        const [bx0, by0] = uv(0, 0, 0.42);
        ctx.drawImage(this.bgImg, bx0, by0, drawW, drawH);
      } else {
        ctx.fillStyle = '#e7d5a8';
        ctx.fillRect(0, 0, w, h);
      }

      const [sunX, sunY] = uv(0.41, 0.34, 0.42);
      const [gateX, gateY] = uv(0.735, 0.28, 0.46);
      const sunPulse = 0.82 + Math.sin(t * 1.6) * 0.18;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.translate(sunX, sunY);
      ctx.rotate(t * 0.028);
      for (let i = 0; i < 6; i++) {
        ctx.rotate((Math.PI * 2) / 6);
        const rayLen = Math.max(w, h) * 0.6;
        const rg = ctx.createLinearGradient(0, 0, 0, rayLen);
        rg.addColorStop(0, `rgba(255, 244, 194, ${0.14 * sunPulse})`);
        rg.addColorStop(0.55, `rgba(255, 228, 146, ${0.04 * sunPulse})`);
        rg.addColorStop(1, 'rgba(255, 228, 146, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(14, 0);
        ctx.lineTo(68, rayLen);
        ctx.lineTo(-68, rayLen);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const gateGrad = ctx.createRadialGradient(gateX, gateY, 6, gateX, gateY, 105 * coverScale);
      gateGrad.addColorStop(0, `rgba(255, 248, 210, ${0.42 * sunPulse})`);
      gateGrad.addColorStop(0.5, `rgba(255, 222, 132, ${0.14 * sunPulse})`);
      gateGrad.addColorStop(1, 'rgba(255, 222, 132, 0)');
      ctx.fillStyle = gateGrad;
      ctx.beginPath();
      ctx.arc(gateX, gateY, 105 * coverScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ============================================================
      // LAYER 2: FLOWING RIVER SHIMMERS, VILLAGE SMOKE & STAIR MOTES
      // ============================================================
      for (const sm of smokes) {
        sm.age += dt;
        if (sm.age >= sm.maxAge) sm.age = 0;
        const p = sm.age / sm.maxAge;
        const [cu, cv] = chimneys[sm.chimney];
        const [sx, sy] = uv(cu + p * 0.022 + Math.sin(t * 1.4 + sm.age * 2) * 0.004 + sm.drift, cv - p * 0.072, 0.56);
        ctx.fillStyle = `rgba(255, 250, 240, ${Math.sin(p * Math.PI) * 0.28})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (4 + p * 14) * coverScale, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const rs of riverShimmers) {
        rs.u = (rs.u + rs.speed * dt) % 1;
        const [ru, rv] = sampleCurve(RIVER_CURVE, rs.u);
        const [rx, ry] = uv(ru + rs.side, rv, 0.6);
        const a = Math.sin(rs.u * Math.PI) * 0.56;
        ctx.strokeStyle = `rgba(238, 253, 255, ${a})`;
        ctx.lineWidth = 2.0 * coverScale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rx - rs.len * 0.5 * coverScale, ry);
        ctx.lineTo(rx + rs.len * 0.5 * coverScale, ry + 2.8 * coverScale);
        ctx.stroke();
      }

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const sw of stairWisps) {
        sw.u = (sw.u + sw.speed * dt) % 1;
        const [su, sv] = sampleCurve(STAIR_CURVE, sw.u);
        const [sx, sy] = uv(su + sw.offset + Math.sin(t * 2.6 + sw.u * 10) * 0.005, sv, 0.66);
        const a = Math.sin(sw.u * Math.PI) * 0.72;
        ctx.fillStyle = `rgba(255, 238, 168, ${a})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sw.size * coverScale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // ============================================================
      // LAYER 3: VALLEY SWIRLING WATERCOLOR CLOUDS (MATCHING REFERENCE)
      // ============================================================
      for (const vc of valleyClouds) {
        const img = this.cloudsImg[vc.imgIdx];
        if (!ready(img)) continue;
        const driftU = vc.baseU + Math.sin(t * vc.speed + vc.phase) * vc.ampU;
        const driftV = vc.baseV + Math.cos(t * vc.speed * 0.7 + vc.phase) * 0.008;
        const [cx, cy] = uv(driftU, driftV, vc.depth);
        const cw = w * vc.wRatio;
        const ch = cw * (img.naturalHeight / img.naturalWidth);
        ctx.save();
        ctx.globalAlpha = vc.alpha + Math.sin(t * 0.7 + vc.phase) * 0.06;
        ctx.drawImage(img, cx - cw * 0.5, cy - ch * 0.5, cw, ch);
        ctx.restore();
      }

      // ============================================================
      // LAYER 4: COHESIVE 3-CRANE FLOCK GLIDING ACROSS GOLDEN SKY
      // ============================================================
      flock.x += flock.speed * dt;
      if (flock.x > w + 140) flock.x = -140;
      const flockScale = Math.min(1.05, Math.max(0.7, w / 920));
      for (const m of flock.members) {
        const fIdx = flapCycle[Math.floor((t * m.flapSpeed + m.phase) % 4)];
        const img = this.cranesImg[fIdx];
        if (!ready(img)) continue;
        const cx = flock.x + m.ox * flockScale - this.camX * maxShiftX * 0.86;
        const cy =
          h * 0.36 +
          m.oy * flockScale +
          Math.sin(t * 1.45 + m.phase) * 7 -
          this.camY * maxShiftY * 0.86;
        const cw = m.size * flockScale;
        const ch = cw * (img.naturalHeight / img.naturalWidth);
        ctx.drawImage(img, cx - cw * 0.5, cy - ch * 0.5, cw, ch);
      }

      // ============================================================
      // LAYER 5: FLUSH BOTTOM-LEFT MOSSY STEPS & GLOWING STONE LANTERN
      // ============================================================
      if (ready(this.fgSteps)) {
        const stepsW = Math.min(410, w * 0.34);
        const stepsH = stepsW * (this.fgSteps.naturalHeight / this.fgSteps.naturalWidth);
        const stepsX = -stepsW * 0.05 - this.camX * maxShiftX * 1.12;
        const stepsY = h - stepsH * 0.96 - this.camY * maxShiftY * 1.12;
        ctx.drawImage(this.fgSteps, stepsX, stepsY, stepsW, stepsH);

        // Warm flickering lantern glow locked to lantern window
        const lanX = stepsX + stepsW * 0.775;
        const lanY = stepsY + stepsH * 0.425;
        const lf = 0.82 + Math.sin(t * 7.2) * 0.12 + Math.sin(t * 12.1) * 0.06;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const lg = ctx.createRadialGradient(lanX, lanY, 3, lanX, lanY, stepsW * 0.26);
        lg.addColorStop(0, `rgba(255, 240, 162, ${0.78 * lf})`);
        lg.addColorStop(0.45, `rgba(255, 202, 98, ${0.26 * lf})`);
        lg.addColorStop(1, 'rgba(255, 202, 98, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lanX, lanY, stepsW * 0.26, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // ============================================================
      // LAYER 6: SWAYING TOP-LEFT PEACH BRANCH & TALL BOTTOM-RIGHT BAMBOO
      // ============================================================
      const wind = Math.sin(t * 1.15) + Math.sin(t * 2.4) * 0.35;

      if (ready(this.fgPeach)) {
        ctx.save();
        const pw = Math.min(370, w * 0.315);
        const ph = pw * (this.fgPeach.naturalHeight / this.fgPeach.naturalWidth);
        const px = -pw * 0.04 - this.camX * maxShiftX * 1.28;
        const py = -ph * 0.06 - this.camY * maxShiftY * 1.28;
        // Pivot at left branch stem for realistic natural breeze sway
        ctx.translate(px, py + ph * 0.62);
        ctx.rotate(wind * 0.032);
        ctx.drawImage(this.fgPeach, -pw * 0.02, -ph * 0.62, pw, ph);
        ctx.restore();
      }

      if (ready(this.fgBamboo)) {
        ctx.save();
        const bh = Math.min(h * 0.68, 420);
        const bw = bh * (this.fgBamboo.naturalWidth / this.fgBamboo.naturalHeight);
        const bx = w - bw * 0.42 - this.camX * maxShiftX * 1.32;
        const by = h + bh * 0.04 - this.camY * maxShiftY * 1.32;
        ctx.translate(bx, by);
        ctx.rotate(-0.02 + wind * 0.038);
        ctx.drawImage(this.fgBamboo, -bw * 0.46, -bh, bw, bh);
        ctx.restore();
      }

      // ============================================================
      // LAYER 7: HAND-PAINTED TUMBLING PETALS & SOFT GOLDEN SPARKLES
      // ============================================================
      for (const s of sparkles) {
        s.y += s.vy * dt;
        s.x += Math.sin(t * 1.5 + s.phase) * 12 * dt;
        if (s.y < -12) {
          s.y = h + 12;
          s.x = Math.random() * w;
        }
        const sx = s.x - this.camX * maxShiftX * s.depth;
        const sy = s.y - this.camY * maxShiftY * s.depth;
        const a = 0.38 + Math.sin(t * 3.4 + s.phase) * 0.36;
        ctx.fillStyle = `rgba(255, 240, 174, ${a})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of petals) {
        p.x += (p.vx + Math.sin(t * 1.4 + p.phase) * 14 + wind * 7) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.x > w + 36) p.x = -36;
        if (p.y > h + 36) {
          p.y = -36;
          p.x = Math.random() * w * 0.72;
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

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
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
