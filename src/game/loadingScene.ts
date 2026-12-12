/**
 * Màn 1 — Cinematic 7-Layer Living Loading Scene (60fps)
 * Zero static wallpaper feel: every layer animates independently with exact UV locking
 * and true multi-depth parallax (auto camera breathing + interactive finger tilt/drag):
 *
 *  Layer 1 (0.4×): Deep sunrise valley backdrop with subtle 2.5D parallax & volumetric
 *                  rotating golden god-rays locked precisely to Tiên Môn (0.71, 0.24)
 *  Layer 2 (0.65×): Rolling 3-tier sea of clouds drifting across the mountain chasm +
 *                   graceful curved-wing white cranes gliding at 2 altitudes
 *  Layer 3 (0.85×): Ascending jade-gold spirit ribbons flowing UP the S-curve Cloud Staircase
 *                   + pulsing Immortal Gate portal & hanging gate lantern glows
 *  Layer 4 (1.0×): Living village valley — curling chimney smoke from 3 cottages +
 *                  animated flowing water shimmers & sparkles along the winding river
 *  Layer 5 (1.08×): Real 6-frame animated chibi Diệp Vân Sinh walking up the mossy stone
 *                   steps and gazing up toward Tiên Môn + flickering stone lantern halo
 *  Layer 6 (1.28×): Swaying hand-drawn foreground peach branches & emerald bamboo stalks
 *                   reacting to rhythmic mountain wind gusts + detaching blossoms
 *  Layer 7 (1.52×): Foreground depth-of-field bokeh petals, rising golden-jade fireflies,
 *                   and 6-frame animated chibi walker marching along the loading bar
 */

interface ArtTransform {
  x0: number;
  y0: number;
  drawW: number;
  drawH: number;
  scale: number;
}

const STAIR_CURVE: ReadonlyArray<[number, number]> = [
  [0.60, 0.62],
  [0.655, 0.565],
  [0.692, 0.505],
  [0.694, 0.458],
  [0.642, 0.402],
  [0.655, 0.35],
  [0.695, 0.30],
  [0.71, 0.245],
];

const RIVER_CURVE: ReadonlyArray<[number, number]> = [
  [0.632, 0.695],
  [0.688, 0.745],
  [0.678, 0.795],
  [0.605, 0.855],
  [0.585, 0.905],
  [0.645, 0.97],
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

export class LoadingScene {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private walkerCanvas: HTMLCanvasElement;
  private walkerCtx: CanvasRenderingContext2D | null;

  private bgImg = new Image();
  private animImg = new Image();
  private peachImg = new Image();
  private bambooImg = new Image();

  private bgReady = false;
  private animReady = false;
  private peachReady = false;
  private bambooReady = false;

  private running = false;
  private rafId = 0;
  private progress = 0;
  private readyToEnter = false;

  // Interactive + gentle automatic 2.5D camera parallax offset (-1..1)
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

    this.bgImg.onload = () => { this.bgReady = true; };
    this.bgImg.src = './art/loading_bg.jpg';

    this.animImg.onload = () => { this.animReady = true; };
    this.animImg.src = './art/anim_diep_van_sinh.png';

    this.peachImg.onload = () => { this.peachReady = true; };
    this.peachImg.src = './art/prop_peach_tree.png';

    this.bambooImg.onload = () => { this.bambooReady = true; };
    this.bambooImg.src = './art/prop_bamboo.png';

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

    // Layer 2: Multi-depth billowing cloud puffs across valley chasm
    const clouds = Array.from({ length: 12 }, (_, i) => ({
      u: (i * 0.14) % 1.35 - 0.18,
      v: 0.34 + (i % 4) * 0.085,
      rx: 85 + (i % 3) * 52,
      ry: 18 + (i % 3) * 9,
      speed: 0.008 + (i % 3) * 0.007,
      depth: 0.65 + (i % 3) * 0.16,
      alpha: 0.16 + (i % 3) * 0.07,
      phase: i * 1.35,
    }));

    // Layer 2b: Two-altitude flocks of graceful white cranes
    const cranes = Array.from({ length: 6 }, (_, i) => ({
      x: Math.random() * w0,
      y: h0 * (0.12 + (i % 4) * 0.06),
      speed: 18 + (i % 3) * 11,
      scale: 0.5 + (i % 3) * 0.26,
      depth: 0.55 + (i % 3) * 0.25,
      phase: i * 1.75,
    }));

    // Layer 3: Ascending jade-gold spirit ribbons flowing UP the cloud staircase
    const stairWisps = Array.from({ length: 14 }, (_, i) => ({
      u: i / 14,
      speed: 0.11 + (i % 3) * 0.035,
      offset: ((i % 5) - 2) * 0.0045,
      size: 2.6 + (i % 3) * 1.4,
      gold: i % 2 === 0,
    }));

    // Layer 4: Chimney smoke particles from the 3 village houses
    const chimneys: Array<[number, number]> = [
      [0.405, 0.615],
      [0.468, 0.605],
      [0.802, 0.755],
    ];
    const smokes = Array.from({ length: 18 }, (_, i) => ({
      chimney: i % chimneys.length,
      age: (i / 18) * 3.0,
      maxAge: 3.0 + (i % 3) * 0.5,
      drift: (Math.random() - 0.5) * 0.012,
    }));

    // Layer 4b: Flowing river light shimmer streaks
    const riverShimmers = Array.from({ length: 16 }, (_, i) => ({
      u: i / 16,
      speed: 0.12 + (i % 3) * 0.04,
      side: ((i % 5) - 2) * 0.008,
      len: 14 + (i % 3) * 8,
    }));

    // Layer 7: Mid & foreground depth-of-field tumbling peach petals
    const petals = Array.from({ length: 40 }, (_, i) => {
      const isFg = i >= 28;
      return {
        x: Math.random() * w0,
        y: Math.random() * h0,
        vx: isFg ? 44 + Math.random() * 28 : 20 + Math.random() * 22,
        vy: isFg ? 28 + Math.random() * 20 : 14 + Math.random() * 16,
        size: isFg ? 9 + Math.random() * 6 : 4 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 3.2,
        phase: Math.random() * Math.PI * 2,
        depth: isFg ? 1.52 : 1.15,
        alpha: isFg ? 0.54 : 0.88,
      };
    });

    // Layer 7b: Rising golden & jade spirit fireflies
    const fireflies = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * w0,
      y: Math.random() * h0,
      vy: -12 - Math.random() * 20,
      r: 1.8 + Math.random() * 3.0,
      gold: i % 3 !== 0,
      depth: 1.05 + (i % 3) * 0.22,
      phase: Math.random() * Math.PI * 2,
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

      // Smooth orbital auto-parallax combined with gentle finger drag
      const autoX = Math.sin(t * 0.42) * 0.65;
      const autoY = Math.cos(t * 0.31) * 0.45;
      this.camX += (autoX + this.targetCamX * 0.55 - this.camX) * Math.min(1, dt * 3.5);
      this.camY += (autoY + this.targetCamY * 0.55 - this.camY) * Math.min(1, dt * 3.5);
      // Gradually relax pointer influence back to center
      this.targetCamX *= 1 - dt * 0.8;
      this.targetCamY *= 1 - dt * 0.8;

      const maxShiftX = Math.min(28, w * 0.032);
      const maxShiftY = Math.min(14, h * 0.028);

      // Compute exact cover-fit transform for 16:9 artwork anchored at focalY=0.20 (keeps Tiên Môn 100% visible on wide iPhones!)
      const imgW = this.bgReady ? this.bgImg.naturalWidth : 1600;
      const imgH = this.bgReady ? this.bgImg.naturalHeight : 900;
      const breatheZoom = 1.06 + Math.sin(t * 0.28) * 0.02;
      const coverScale = Math.max(w / imgW, h / imgH) * breatheZoom;
      const drawW = imgW * coverScale;
      const drawH = imgH * coverScale;
      const baseX0 = (w - drawW) * 0.5;
      const baseY0 = (h - drawH) * 0.2;

      const tr: ArtTransform = {
        x0: baseX0 - this.camX * maxShiftX * 0.55,
        y0: baseY0 - this.camY * maxShiftY * 0.55,
        drawW,
        drawH,
        scale: coverScale,
      };
      const uv = (u: number, v: number, depth = 1.0): [number, number] => [
        baseX0 + u * drawW - this.camX * maxShiftX * depth,
        baseY0 + v * drawH - this.camY * maxShiftY * depth,
      ];

      ctx.clearRect(0, 0, w, h);

      // ============================================================
      // LAYER 1: BASE VALLEY ARTWORK + LIVING SUNRISE GOD-RAYS
      // ============================================================
      if (this.bgReady) {
        ctx.drawImage(this.bgImg, tr.x0, tr.y0, tr.drawW, tr.drawH);
      } else {
        ctx.fillStyle = '#362415';
        ctx.fillRect(0, 0, w, h);
      }

      // Rotating volumetric golden god-rays locked accurately to Tiên Môn (0.71, 0.24)
      const [gx, gy] = uv(0.71, 0.24, 0.55);
      const gatePulse = 0.78 + Math.sin(t * 2.2) * 0.22;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.translate(gx, gy);
      ctx.rotate(t * 0.055);
      for (let i = 0; i < 10; i++) {
        ctx.rotate((Math.PI * 2) / 10);
        const rayLen = Math.max(w, h) * 0.55;
        const rg = ctx.createLinearGradient(0, 0, 0, rayLen);
        rg.addColorStop(0, `rgba(255, 240, 178, ${0.22 * gatePulse})`);
        rg.addColorStop(0.55, `rgba(255, 224, 130, ${0.06 * gatePulse})`);
        rg.addColorStop(1, 'rgba(255, 224, 130, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(10, 0);
        ctx.lineTo(52, rayLen);
        ctx.lineTo(-52, rayLen);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Radiant pulsing portal glow inside Tiên Môn arch + 2 tiny hanging lanterns
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const portalGrad = ctx.createRadialGradient(gx, gy, 4, gx, gy, 115 * coverScale);
      portalGrad.addColorStop(0, `rgba(255, 250, 215, ${0.65 * gatePulse})`);
      portalGrad.addColorStop(0.45, `rgba(255, 224, 130, ${0.24 * gatePulse})`);
      portalGrad.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = portalGrad;
      ctx.beginPath();
      ctx.arc(gx, gy, 115 * coverScale, 0, Math.PI * 2);
      ctx.fill();

      for (const [lu, lv] of [[0.656, 0.232], [0.766, 0.232]]) {
        const [lx, ly] = uv(lu, lv, 0.55);
        const fl = 0.78 + Math.sin(t * 6.5 + lu * 10) * 0.22;
        const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, 26 * coverScale);
        lg.addColorStop(0, `rgba(255, 230, 140, ${0.6 * fl})`);
        lg.addColorStop(1, 'rgba(255, 200, 90, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, ly, 26 * coverScale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // ============================================================
      // LAYER 2: 3-TIER ROLLING CLOUD SEA & 2-ALTITUDE WHITE CRANES
      // ============================================================
      for (const c of clouds) {
        c.u += c.speed * dt;
        if (c.u > 1.25) c.u = -0.22;
        const [cx, cy] = uv(c.u, c.v, c.depth);
        const a = c.alpha + Math.sin(t * 0.9 + c.phase) * 0.04;
        const rx = c.rx * coverScale;
        const ry = c.ry * coverScale;
        ctx.fillStyle = `rgba(255, 250, 238, ${a})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - rx * 0.44, cy + ry * 0.25, rx * 0.56, ry * 0.72, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + rx * 0.44, cy + ry * 0.2, rx * 0.52, ry * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const cr of cranes) {
        cr.x += cr.speed * dt;
        if (cr.x > w + 50) cr.x = -50;
        const cx = cr.x - this.camX * maxShiftX * cr.depth;
        const cy = cr.y + Math.sin(t * 1.45 + cr.phase) * 7 - this.camY * maxShiftY * cr.depth;
        const flap = Math.sin(t * 5.8 + cr.phase) * 5.5;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(cr.scale, cr.scale);
        ctx.strokeStyle = 'rgba(255, 251, 242, 0.92)';
        ctx.lineWidth = 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-14, -1 + flap);
        ctx.quadraticCurveTo(-7, -9 - flap * 0.35, 0, -1);
        ctx.quadraticCurveTo(7, -9 - flap * 0.35, 14, -1 + flap);
        ctx.stroke();
        ctx.restore();
      }

      // ============================================================
      // LAYER 3: ASCENDING JADE-GOLD SPIRIT ENERGY UP THE CLOUD STAIRS
      // ============================================================
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const sw of stairWisps) {
        sw.u = (sw.u + sw.speed * dt) % 1;
        const [su, sv] = sampleCurve(STAIR_CURVE, sw.u);
        const [sx, sy] = uv(su + sw.offset + Math.sin(t * 3 + sw.u * 12) * 0.005, sv, 0.68);
        const a = Math.sin(sw.u * Math.PI) * 0.82;
        ctx.fillStyle = sw.gold
          ? `rgba(255, 236, 156, ${a})`
          : `rgba(148, 240, 198, ${a})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sw.size * coverScale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // ============================================================
      // LAYER 4: LIVING VILLAGE — CHIMNEY SMOKE & FLOWING RIVER SHIMMERS
      // ============================================================
      for (const sm of smokes) {
        sm.age += dt;
        if (sm.age >= sm.maxAge) sm.age = 0;
        const p = sm.age / sm.maxAge;
        const [cu, cv] = chimneys[sm.chimney];
        const [sx, sy] = uv(cu + p * 0.022 + Math.sin(t * 1.4 + sm.age * 2) * 0.004 + sm.drift, cv - p * 0.075, 0.72);
        const rad = (5 + p * 18) * coverScale;
        ctx.fillStyle = `rgba(255, 250, 240, ${Math.sin(p * Math.PI) * 0.34})`;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flowing shimmering river reflections along exact S-curve
      for (const rs of riverShimmers) {
        rs.u = (rs.u + rs.speed * dt) % 1;
        const [ru, rv] = sampleCurve(RIVER_CURVE, rs.u);
        const [rx, ry] = uv(ru + rs.side, rv, 0.75);
        const a = Math.sin(rs.u * Math.PI) * 0.58;
        ctx.strokeStyle = `rgba(235, 252, 255, ${a})`;
        ctx.lineWidth = 2.2 * coverScale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rx - rs.len * 0.5 * coverScale, ry);
        ctx.lineTo(rx + rs.len * 0.5 * coverScale, ry + 3 * coverScale);
        ctx.stroke();
      }

      // ============================================================
      // LAYER 5: ANIMATED STONE LANTERN FLAME & CHIBI HERO ON STEPS
      // ============================================================
      const [lanX, lanY] = uv(0.21, 0.548, 0.85);
      const lanFlicker = 0.82 + Math.sin(t * 7.8) * 0.12 + Math.sin(t * 13.1) * 0.06;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const lanGrad = ctx.createRadialGradient(lanX, lanY, 3, lanX, lanY, 92 * coverScale);
      lanGrad.addColorStop(0, `rgba(255, 236, 150, ${0.72 * lanFlicker})`);
      lanGrad.addColorStop(0.42, `rgba(255, 198, 92, ${0.26 * lanFlicker})`);
      lanGrad.addColorStop(1, 'rgba(255, 198, 92, 0)');
      ctx.fillStyle = lanGrad;
      ctx.beginPath();
      ctx.arc(lanX, lanY, 92 * coverScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Animated Chibi Diệp Vân Sinh walking up mossy steps & gazing at Tiên Môn
      if (this.animReady) {
        const fw = Math.floor(this.animImg.width / 6);
        const fh = Math.floor(this.animImg.height / 4);
        // Walk gently up the stone steps during the first 1.8s, then stand gazing at Tiên Môn
        const climbProg = Math.min(1, t / 1.8);
        const ease = 1 - (1 - climbProg) * (1 - climbProg);
        const heroU = 0.255 - ease * 0.065;
        const heroV = 0.775 - ease * 0.088;
        const [hx, hy] = uv(heroU, heroV, 0.92);
        const hh = 118 * coverScale;
        const hw = hh * (fw / fh);

        const isWalkingUp = climbProg < 0.99;
        const frameIdx = isWalkingUp ? Math.floor((t * 9.5) % 6) : 0;
        const row = 2; // Row 2 = Back view (gazing up at Tiên Môn)
        const stepBob = isWalkingUp
          ? -Math.abs(Math.sin(t * 9.5 * Math.PI * 0.5)) * 3.5
          : Math.sin(t * 2.1) * 1.6;
        const breatheScaleY = isWalkingUp ? 1 : 1 + Math.sin(t * 2.1) * 0.018;

        ctx.fillStyle = 'rgba(35, 24, 14, 0.34)';
        ctx.beginPath();
        ctx.ellipse(hx, hy - 3, hw * 0.28, 5.5 * coverScale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.drawImage(
          this.animImg,
          frameIdx * fw,
          row * fh,
          fw,
          fh,
          hx - hw * 0.5,
          hy - hh * breatheScaleY + stepBob,
          hw,
          hh * breatheScaleY
        );
      }

      // ============================================================
      // LAYER 6: LIVING SWAYING FOREGROUND PEACH BRANCHES & BAMBOO (1.28×)
      // ============================================================
      const windGust = Math.sin(t * 1.25) + Math.sin(t * 2.7) * 0.35;

      // Top-left swaying peach blossom canopy framing the foreground
      if (this.peachReady) {
        ctx.save();
        const px = -24 - this.camX * maxShiftX * 1.28;
        const py = -18 - this.camY * maxShiftY * 1.28;
        ctx.translate(px, py);
        ctx.rotate(0.28 + windGust * 0.032);
        const pw = Math.min(265, w * 0.3);
        const ph = pw * (this.peachImg.naturalHeight / this.peachImg.naturalWidth);
        ctx.globalAlpha = 0.88;
        ctx.drawImage(this.peachImg, -pw * 0.22, -ph * 0.26, pw, ph);
        ctx.restore();
      }

      // Bottom-right swaying foreground emerald bamboo cluster
      if (this.bambooReady) {
        ctx.save();
        const bx = w + 18 - this.camX * maxShiftX * 1.32;
        const by = h + 20 - this.camY * maxShiftY * 1.32;
        ctx.translate(bx, by);
        ctx.rotate(-0.08 + windGust * 0.042);
        const bw = Math.min(200, w * 0.22);
        const bh = bw * (this.bambooImg.naturalHeight / this.bambooImg.naturalWidth);
        ctx.globalAlpha = 0.92;
        ctx.drawImage(this.bambooImg, -bw * 0.82, -bh * 0.92, bw, bh);
        ctx.restore();
      }

      // ============================================================
      // LAYER 7: RISING FIREFLIES & 2-DEPTH BOKEH TUMBLING PETALS (1.5×)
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
        p.x += (p.vx + Math.sin(t * 1.5 + p.phase) * 18 + windGust * 8) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.x > w + 28) p.x = -28;
        if (p.y > h + 28) {
          p.y = -28;
          p.x = Math.random() * w * 0.7;
        }
        const px = p.x - this.camX * maxShiftX * p.depth;
        const py = p.y - this.camY * maxShiftY * p.depth;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(249, 174, 188, ${p.alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Render 6-frame chibi walker marching on top of the loading bar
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

    if (!this.animReady) return;
    const fw = Math.floor(this.animImg.width / 6);
    const fh = Math.floor(this.animImg.height / 4);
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
