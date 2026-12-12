/**
 * Dedicated 60fps Cinematic Loading Screen Renderer
 * Renders 6 living depth layers on top of loading_bg.jpg:
 *  1. Volumetric pulsing & slowly rotating golden god-rays from Tiên Môn
 *  2. 3-depth rolling valley cloud sea
 *  3. Animated flapping white cranes gliding across the peaks
 *  4. Flickering warm glow on the foreground mossy stone lantern
 *  5. Mid & foreground depth-of-field tumbling peach petals + rising fireflies
 *  6. Real 6-frame animated chibi Diệp Vân Sinh walking along the progress bar!
 */
export class LoadingScene {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private walkerCanvas: HTMLCanvasElement;
  private walkerCtx: CanvasRenderingContext2D | null;
  private animImg: HTMLImageElement;
  private animReady = false;
  private running = false;
  private rafId = 0;
  private progress = 0;
  private resizeHandler: () => void;

  constructor(canvas: HTMLCanvasElement, walkerCanvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.walkerCanvas = walkerCanvas;
    this.walkerCtx = walkerCanvas.getContext('2d');

    this.animImg = new Image();
    this.animImg.onload = () => {
      this.animReady = true;
    };
    this.animImg.src = './art/anim_diep_van_sinh.png';

    this.resizeHandler = () => this.resize();
    this.resize();
    window.addEventListener('resize', this.resizeHandler);
  }

  setProgress(pct: number): void {
    this.progress = Math.max(0, Math.min(100, pct));
  }

  start(): void {
    if (this.running || !this.ctx) return;
    this.running = true;

    const w0 = window.innerWidth;
    const h0 = window.innerHeight;

    // 3-depth rolling clouds
    const clouds = Array.from({ length: 9 }, (_, i) => ({
      x: (i * 210) % (w0 + 360) - 180,
      y: h0 * (0.36 + (i % 4) * 0.11),
      rx: 120 + (i % 3) * 55,
      ry: 24 + (i % 3) * 10,
      speed: 8 + (i % 3) * 8,
      alpha: 0.12 + (i % 3) * 0.055,
      phase: i * 1.4,
    }));

    // Soaring white cranes
    const cranes = Array.from({ length: 4 }, (_, i) => ({
      x: Math.random() * w0,
      y: h0 * (0.14 + i * 0.065),
      speed: 24 + i * 7,
      scale: 0.65 + (i % 3) * 0.22,
      phase: i * 1.9,
    }));

    // Mid + foreground bokeh tumbling peach petals
    const petals = Array.from({ length: 34 }, (_, i) => {
      const isFg = i >= 24;
      return {
        x: Math.random() * w0,
        y: Math.random() * h0,
        vx: isFg ? 34 + Math.random() * 24 : 18 + Math.random() * 20,
        vy: isFg ? 24 + Math.random() * 18 : 13 + Math.random() * 15,
        size: isFg ? 8 + Math.random() * 5 : 4 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 3.0,
        phase: Math.random() * Math.PI * 2,
        alpha: isFg ? 0.52 : 0.85,
      };
    });

    // Rising golden-jade spirit fireflies
    const fireflies = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * w0,
      y: Math.random() * h0,
      vy: -12 - Math.random() * 18,
      r: 1.8 + Math.random() * 2.8,
      gold: i % 3 !== 0,
      phase: Math.random() * Math.PI * 2,
    }));

    let last = performance.now();
    const tick = (now: number) => {
      if (!this.running || !this.ctx) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const ctx = this.ctx;

      ctx.clearRect(0, 0, w, h);

      // 1. Volumetric golden rays & pulsing aura from Tiên Môn (upper right)
      const gx = w * 0.71;
      const gy = h * 0.22;
      const pulse = 0.8 + Math.sin(t * 2.0) * 0.2;

      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(t * 0.045);
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        const rayGrad = ctx.createLinearGradient(0, 0, 0, Math.max(w, h) * 0.55);
        rayGrad.addColorStop(0, `rgba(255, 241, 184, ${0.22 * pulse})`);
        rayGrad.addColorStop(0.6, `rgba(255, 224, 132, ${0.06 * pulse})`);
        rayGrad.addColorStop(1, 'rgba(255, 224, 132, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(12, 0);
        ctx.lineTo(54, Math.max(w, h) * 0.55);
        ctx.lineTo(-54, Math.max(w, h) * 0.55);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      const coreGrad = ctx.createRadialGradient(gx, gy, 8, gx, gy, Math.max(w, h) * 0.34);
      coreGrad.addColorStop(0, `rgba(255, 248, 212, ${0.46 * pulse})`);
      coreGrad.addColorStop(0.45, `rgba(255, 226, 138, ${0.15 * pulse})`);
      coreGrad.addColorStop(1, 'rgba(255, 226, 138, 0)');
      ctx.fillStyle = coreGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. 3-depth rolling cloud sea
      for (const c of clouds) {
        c.x += c.speed * dt;
        if (c.x - c.rx > w + 60) c.x = -c.rx - 60;
        const a = c.alpha + Math.sin(t * 0.9 + c.phase) * 0.03;
        ctx.fillStyle = `rgba(255, 250, 238, ${a})`;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x - c.rx * 0.42, c.y + 6, c.rx * 0.55, c.ry * 0.72, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + c.rx * 0.42, c.y + 5, c.rx * 0.5, c.ry * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Graceful curved watercolor white cranes gliding across distant peaks
      for (const cr of cranes) {
        cr.x += cr.speed * dt;
        const cy = cr.y + Math.sin(t * 1.4 + cr.phase) * 7;
        if (cr.x > w + 45) cr.x = -45;
        const flap = Math.sin(t * 5.8 + cr.phase) * 6;
        ctx.save();
        ctx.translate(cr.x, cy);
        ctx.scale(cr.scale, cr.scale);
        ctx.strokeStyle = 'rgba(255, 251, 242, 0.88)';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        // Delicate curved gull/crane silhouette
        ctx.moveTo(-14, -2 + flap);
        ctx.quadraticCurveTo(-7, -9 - flap * 0.35, 0, -1);
        ctx.quadraticCurveTo(7, -9 - flap * 0.35, 14, -2 + flap);
        ctx.stroke();
        ctx.restore();
      }

      // 3b. Back-view chibi Diệp Vân Sinh standing on the mossy stone steps gazing up at Tiên Môn
      if (this.animReady) {
        const fw = Math.floor(this.animImg.width / 6);
        const fh = Math.floor(this.animImg.height / 4);
        const hx = w * 0.295;
        const hy = h * 0.725;
        const hh = Math.min(112, h * 0.27);
        const hw = hh * (fw / fh);
        const breathe = Math.sin(t * 2.0) * 1.6;
        // Soft ground shadow on stone step
        ctx.fillStyle = 'rgba(38, 28, 18, 0.28)';
        ctx.beginPath();
        ctx.ellipse(hx, hy - 3, hw * 0.28, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Row 2 = Back view (gazing up toward the Immortal Gate)
        ctx.drawImage(
          this.animImg,
          0,
          2 * fh,
          fw,
          fh,
          hx - hw * 0.5,
          hy - hh + breathe,
          hw,
          hh
        );
      }

      // 4. Flickering warm glow on foreground mossy stone lantern (left)
      const lx = w * 0.21;
      const ly = h * 0.55;
      const lf = 0.8 + Math.sin(t * 7.2) * 0.12 + Math.sin(t * 11.4) * 0.06;
      const lanGrad = ctx.createRadialGradient(lx, ly, 4, lx, ly, 78);
      lanGrad.addColorStop(0, `rgba(255, 232, 148, ${0.52 * lf})`);
      lanGrad.addColorStop(0.5, `rgba(255, 198, 98, ${0.18 * lf})`);
      lanGrad.addColorStop(1, 'rgba(255, 198, 98, 0)');
      ctx.fillStyle = lanGrad;
      ctx.beginPath();
      ctx.arc(lx, ly, 78, 0, Math.PI * 2);
      ctx.fill();

      // 5. Rising golden & jade spirit fireflies
      for (const f of fireflies) {
        f.y += f.vy * dt;
        f.x += Math.sin(t * 1.6 + f.phase) * 14 * dt;
        if (f.y < -14) {
          f.y = h + 14;
          f.x = Math.random() * w;
        }
        const a = 0.42 + Math.sin(t * 3.6 + f.phase) * 0.38;
        ctx.fillStyle = f.gold
          ? `rgba(255, 236, 158, ${a})`
          : `rgba(156, 238, 196, ${a})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Mid & foreground tumbling peach petals
      for (const p of petals) {
        p.x += (p.vx + Math.sin(t * 1.5 + p.phase) * 16) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.x > w + 24) p.x = -24;
        if (p.y > h + 24) {
          p.y = -24;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(249, 174, 186, ${p.alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 7. Render 6-frame animated chibi Diệp Vân Sinh walking on top of progress bar!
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
    // Row 1 (0-indexed) of 4x6 atlas = Walk Right (6 smooth frames!)
    const fw = Math.floor(this.animImg.width / 6);
    const fh = Math.floor(this.animImg.height / 4);
    const frameIdx = this.progress >= 99.5 ? 0 : Math.floor((t * 10.5) % 6);
    const row = this.progress >= 99.5 ? 0 : 1; // Face front & smile when 100% ready!

    // Soft golden aura underneath chibi feet
    wctx.fillStyle = 'rgba(255, 224, 130, 0.35)';
    wctx.beginPath();
    wctx.ellipse(cw * 0.5, ch - 6, 18, 5, 0, 0, Math.PI * 2);
    wctx.fill();

    const bob = this.progress >= 99.5 ? Math.sin(t * 3) * 1.5 : -Math.abs(Math.sin(t * 10.5 * Math.PI * 0.5)) * 2.5;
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
  }

  private resize(): void {
    if (!this.ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    this.canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}
