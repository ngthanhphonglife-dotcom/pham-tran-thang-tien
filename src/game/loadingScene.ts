/**
 * Màn 1 — True 8-Layer Separated Living Scene matching IMG_8200.png 1:1 (60fps)
 * Uses all 6 separated user-provided plates (IMG_8201..IMG_8206):
 *  Layer 1 (0.28×): Far Sunrise Sky & Distant Mountains (m1_sky.jpg) + rotating volumetric sunbeams
 *  Layer 2 (0.44×): Background watercolor clouds drifting BEHIND the midground mountain peaks!
 *  Layer 3 (0.64×): Separated Midground Valley (m1_mid.png) — misty pine cliffs, terraced fields, cottages & river
 *  Layer 4 (0.72×): Living valley details — curling cottage chimney smoke & shimmering flowing river water
 *  Layer 5 (0.80×): Valley-hugging swirling watercolor clouds drifting IN FRONT of the lower cliffs
 *  Layer 6 (0.90×): Cohesive 4-crane flock flying with true 6-frame hand-painted wing animation (m1_crane_1..6)
 *  Layer 7 (1.14–1.34×): Separated foreground mossy steps + flickering stone lantern, swaying peach branch & tall bamboo
 *  Layer 8 (1.48×): Hand-painted tumbling pink petals (m1_petal_1..5) & subtle golden spirit sparkles
 */

const RIVER_CURVE: ReadonlyArray<[number, number]> = [
  [0.45, 0.625],
  [0.41, 0.66],
  [0.435, 0.70],
  [0.39, 0.74],
  [0.33, 0.79],
  [0.355, 0.855],
  [0.42, 0.90],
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
  private cloudsImg = [
    loadImage('./art/m1_cloud_1.png'),
    loadImage('./art/m1_cloud_2.png'),
    loadImage('./art/m1_cloud_3.png'),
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
    // 4-frame blooming lotus & golden bar progress are updated in main.ts
  }

  start(): void {
    if (this.running || !this.ctx) return;
    this.running = true;

    const w0 = window.innerWidth;
    const h0 = window.innerHeight;

    // Layer 2: Distant clouds drifting BEHIND the midground mountain peaks!
    const bgClouds = [
      { imgIdx: 0, u: 0.14, v: 0.24, wRatio: 0.22, speed: 0.008, depth: 0.42, alpha: 0.48, phase: 0.3 },
      { imgIdx: 2, u: 0.58, v: 0.19, wRatio: 0.16, speed: 0.006, depth: 0.38, alpha: 0.42, phase: 1.9 },
      { imgIdx: 1, u: 0.84, v: 0.26, wRatio: 0.19, speed: 0.009, depth: 0.45, alpha: 0.45, phase: 3.1 },
    ];

    // Layer 5: Valley-hugging clouds drifting softly IN FRONT of the lower mist banks
    const fgClouds = [
      { imgIdx: 1, baseU: 0.10, baseV: 0.54, ampU: 0.028, wRatio: 0.16, speed: 0.35, depth: 0.78, alpha: 0.55, phase: 0.4 },
      { imgIdx: 0, baseU: 0.74, baseV: 0.79, ampU: 0.036, wRatio: 0.22, speed: 0.32, depth: 0.82, alpha: 0.62, phase: 2.2 },
    ];

    // Layer 6: Cohesive 4-crane flock matching IMG_8200.png with true 6-frame wing flap animation!
    const flock = {
      x: w0 * 0.28,
      speed: 24,
      members: [
        { ox: -78, oy: 6, size: 54, phase: 0.8, flapSpeed: 6.2 },
        { ox: -4, oy: -18, size: 78, phase: 0.0, flapSpeed: 5.8 },
        { ox: -38, oy: 26, size: 68, phase: 2.1, flapSpeed: 6.0 },
        { ox: 66, oy: 20, size: 62, phase: 3.6, flapSpeed: 6.4 },
      ],
    };

    // Layer 4: Cottage chimney smoke puffs
    const chimneys: Array<[number, number]> = [
      [0.248, 0.605],
      [0.562, 0.585],
    ];
    const smokes = Array.from({ length: 14 }, (_, i) => ({
      chimney: i % chimneys.length,
      age: (i / 14) * 3.4,
      maxAge: 3.4 + (i % 2) * 0.5,
      drift: (Math.random() - 0.5) * 0.008,
    }));

    // Layer 4b: Flowing turquoise river shimmers
    const riverShimmers = Array.from({ length: 16 }, (_, i) => ({
      u: i / 16,
      speed: 0.11 + (i % 3) * 0.035,
      side: ((i % 5) - 2) * 0.007,
      len: 13 + (i % 3) * 7,
    }));

    // Layer 8: Hand-painted tumbling pink petals (5 distinct shapes from IMG_8205)
    const petals = Array.from({ length: 18 }, (_, i) => {
      const isFg = i >= 13;
      return {
        imgIdx: i % 5,
        x: Math.random() * w0,
        y: Math.random() * h0,
        vx: isFg ? 36 + Math.random() * 20 : 17 + Math.random() * 16,
        vy: isFg ? 19 + Math.random() * 14 : 11 + Math.random() * 12,
        size: isFg ? 24 + Math.random() * 10 : 14 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2.2,
        phase: Math.random() * Math.PI * 2,
        depth: isFg ? 1.48 : 1.12,
        alpha: isFg ? 0.88 : 0.94,
      };
    });

    // Subtle rising golden spirit motes
    const sparkles = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * w0,
      y: Math.random() * h0,
      vy: -9 - Math.random() * 12,
      r: 1.6 + Math.random() * 2.1,
      phase: i * 0.85,
      depth: 1.05 + (i % 3) * 0.18,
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

      // Smooth 2.5D orbital parallax + interactive finger drag parallax
      const autoX = Math.sin(t * 0.36) * 0.6;
      const autoY = Math.cos(t * 0.28) * 0.38;
      this.camX += (autoX + this.targetCamX * 0.65 - this.camX) * Math.min(1, dt * 3.5);
      this.camY += (autoY + this.targetCamY * 0.65 - this.camY) * Math.min(1, dt * 3.5);
      this.targetCamX *= 1 - dt * 0.75;
      this.targetCamY *= 1 - dt * 0.75;

      const maxShiftX = Math.min(26, w * 0.028);
      const maxShiftY = Math.min(12, h * 0.022);

      const imgW = 1600;
      const imgH = 900;
      const breatheZoom = 1.045 + Math.sin(t * 0.24) * 0.012;
      const coverScale = Math.max(w / imgW, h / imgH) * breatheZoom;
      const drawW = imgW * coverScale;
      const drawH = imgH * coverScale;
      const baseX0 = (w - drawW) * 0.5;
      const baseY0 = (h - drawH) * 0.34;

      const uv = (u: number, v: number, depth = 1.0): [number, number] => [
        baseX0 + u * drawW - this.camX * maxShiftX * depth,
        baseY0 + v * drawH - this.camY * maxShiftY * depth,
      ];

      ctx.clearRect(0, 0, w, h);

      // ============================================================
      // LAYER 1 (0.28×): FAR SUNRISE SKY & DISTANT PEAKS (IMG_8201)
      // ============================================================
      if (ready(this.skyImg)) {
        const [sx0, sy0] = uv(0, 0, 0.28);
        ctx.drawImage(this.skyImg, sx0, sy0, drawW, drawH);
      } else {
        ctx.fillStyle = '#f2deb0';
        ctx.fillRect(0, 0, w, h);
      }

      // Soft rotating golden volumetric sunbeams radiating from the horizon
      const [sunX, sunY] = uv(0.49, 0.28, 0.32);
      const sunPulse = 0.8 + Math.sin(t * 1.5) * 0.2;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.translate(sunX, sunY);
      ctx.rotate(t * 0.025);
      for (let i = 0; i < 6; i++) {
        ctx.rotate((Math.PI * 2) / 6);
        const rayLen = Math.max(w, h) * 0.65;
        const rg = ctx.createLinearGradient(0, 0, 0, rayLen);
        rg.addColorStop(0, `rgba(255, 244, 194, ${0.18 * sunPulse})`);
        rg.addColorStop(0.55, `rgba(255, 228, 146, ${0.05 * sunPulse})`);
        rg.addColorStop(1, 'rgba(255, 228, 146, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(14, 0);
        ctx.lineTo(70, rayLen);
        ctx.lineTo(-70, rayLen);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // ============================================================
      // LAYER 2 (0.42×): CLOUDS DRIFTING *BEHIND* MIDGROUND PEAKS!
      // ============================================================
      for (const c of bgClouds) {
        c.u += c.speed * dt;
        if (c.u > 1.24) c.u = -0.24;
        const img = this.cloudsImg[c.imgIdx];
        if (!ready(img)) continue;
        const [cx, cy] = uv(c.u, c.v, c.depth);
        const cw = w * c.wRatio;
        const ch = cw * (img.naturalHeight / img.naturalWidth);
        ctx.save();
        ctx.globalAlpha = c.alpha + Math.sin(t * 0.7 + c.phase) * 0.06;
        ctx.drawImage(img, cx - cw * 0.5, cy - ch * 0.5, cw, ch);
        ctx.restore();
      }

      // ============================================================
      // LAYER 3 (0.64×): SEPARATED MIDGROUND VALLEY & PINE PEAKS (IMG_8202)
      // ============================================================
      if (ready(this.midImg)) {
        const [mx0, my0] = uv(0, 0, 0.64);
        ctx.drawImage(this.midImg, mx0, my0, drawW, drawH);
      }

      // ============================================================
      // LAYER 4 (0.68×): LIVING VILLAGE SMOKE & FLOWING RIVER SHIMMERS
      // ============================================================
      for (const sm of smokes) {
        sm.age += dt;
        if (sm.age >= sm.maxAge) sm.age = 0;
        const p = sm.age / sm.maxAge;
        const [cu, cv] = chimneys[sm.chimney];
        const [sx, sy] = uv(cu + p * 0.02 + Math.sin(t * 1.4 + sm.age * 2) * 0.004 + sm.drift, cv - p * 0.075, 0.66);
        ctx.fillStyle = `rgba(255, 250, 240, ${Math.sin(p * Math.PI) * 0.32})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (4 + p * 14) * coverScale, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const rs of riverShimmers) {
        rs.u = (rs.u + rs.speed * dt) % 1;
        const [ru, rv] = sampleCurve(RIVER_CURVE, rs.u);
        const [rx, ry] = uv(ru + rs.side, rv, 0.68);
        const a = Math.sin(rs.u * Math.PI) * 0.58;
        ctx.strokeStyle = `rgba(238, 253, 255, ${a})`;
        ctx.lineWidth = 2.0 * coverScale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rx - rs.len * 0.5 * coverScale, ry);
        ctx.lineTo(rx + rs.len * 0.5 * coverScale, ry + 2.8 * coverScale);
        ctx.stroke();
      }

      // ============================================================
      // LAYER 5 (0.80×): VALLEY-HUGGING SWIRLING WATERCOLOR CLOUDS
      // ============================================================
      for (const fc of fgClouds) {
        const img = this.cloudsImg[fc.imgIdx];
        if (!ready(img)) continue;
        const du = fc.baseU + Math.sin(t * fc.speed + fc.phase) * fc.ampU;
        const dv = fc.baseV + Math.cos(t * fc.speed * 0.7 + fc.phase) * 0.008;
        const [cx, cy] = uv(du, dv, fc.depth);
        const cw = w * fc.wRatio;
        const ch = cw * (img.naturalHeight / img.naturalWidth);
        ctx.save();
        ctx.globalAlpha = fc.alpha + Math.sin(t * 0.65 + fc.phase) * 0.07;
        ctx.drawImage(img, cx - cw * 0.5, cy - ch * 0.5, cw, ch);
        ctx.restore();
      }

      // ============================================================
      // LAYER 6 (0.90×): 4-CRANE FLOCK WITH TRUE 6-FRAME WING ANIMATION (IMG_8204)
      // ============================================================
      flock.x += flock.speed * dt;
      if (flock.x > w + 160) flock.x = -160;
      const flockScale = Math.min(1.05, Math.max(0.68, w / 920));
      for (const m of flock.members) {
        const fIdx = Math.floor((t * m.flapSpeed + m.phase) % 6);
        const img = this.cranesImg[fIdx];
        if (!ready(img)) continue;
        const cx = flock.x + m.ox * flockScale - this.camX * maxShiftX * 0.9;
        const cy =
          h * 0.37 +
          m.oy * flockScale +
          Math.sin(t * 1.5 + m.phase) * 7 -
          this.camY * maxShiftY * 0.9;
        const cw = m.size * flockScale;
        const ch = cw * (img.naturalHeight / img.naturalWidth);
        ctx.drawImage(img, cx - cw * 0.5, cy - ch * 0.5, cw, ch);
      }

      // ============================================================
      // LAYER 7 (1.14–1.34×): FOREGROUND STEPS+LANTERN, SWAYING PEACH & BAMBOO (IMG_8203)
      // ============================================================
      if (ready(this.fgSteps)) {
        const stepsW = Math.min(395, w * 0.32);
        const stepsH = stepsW * (this.fgSteps.naturalHeight / this.fgSteps.naturalWidth);
        const stepsX = -stepsW * 0.06 - this.camX * maxShiftX * 1.14;
        const stepsY = h - stepsH * 0.92 - this.camY * maxShiftY * 1.14;
        ctx.drawImage(this.fgSteps, stepsX, stepsY, stepsW, stepsH);

        // Warm flickering lantern candle glow locked right onto IMG_8203's lantern window
        const lanX = stepsX + stepsW * 0.648;
        const lanY = stepsY + stepsH * 0.42;
        const lf = 0.82 + Math.sin(t * 7.2) * 0.12 + Math.sin(t * 12.4) * 0.06;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const lg = ctx.createRadialGradient(lanX, lanY, 3, lanX, lanY, stepsW * 0.24);
        lg.addColorStop(0, `rgba(255, 240, 160, ${0.8 * lf})`);
        lg.addColorStop(0.45, `rgba(255, 202, 98, ${0.28 * lf})`);
        lg.addColorStop(1, 'rgba(255, 202, 98, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lanX, lanY, stepsW * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const wind = Math.sin(t * 1.15) + Math.sin(t * 2.35) * 0.35;

      if (ready(this.fgPeach)) {
        ctx.save();
        const pw = Math.min(350, w * 0.31);
        const ph = pw * (this.fgPeach.naturalHeight / this.fgPeach.naturalWidth);
        const px = -pw * 0.04 - this.camX * maxShiftX * 1.28;
        const py = -ph * 0.06 - this.camY * maxShiftY * 1.28;
        ctx.translate(px, py + ph * 0.35);
        ctx.rotate(wind * 0.032);
        ctx.drawImage(this.fgPeach, -pw * 0.02, -ph * 0.35, pw, ph);
        ctx.restore();
      }

      if (ready(this.fgBamboo)) {
        ctx.save();
        const bh = Math.min(h * 0.72, 430);
        const bw = bh * (this.fgBamboo.naturalWidth / this.fgBamboo.naturalHeight);
        const bx = w - bw * 0.4 - this.camX * maxShiftX * 1.34;
        const by = h + bh * 0.04 - this.camY * maxShiftY * 1.34;
        ctx.translate(bx, by);
        ctx.rotate(-0.02 + wind * 0.04);
        ctx.drawImage(this.fgBamboo, -bw * 0.48, -bh, bw, bh);
        ctx.restore();
      }

      // ============================================================
      // LAYER 8 (1.48×): HAND-PAINTED TUMBLING PETALS & GOLDEN SPARKLES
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
