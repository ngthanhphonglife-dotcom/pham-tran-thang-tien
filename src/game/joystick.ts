export interface JoyVector {
  x: number;
  y: number;
  active: boolean;
}

export class VirtualJoystick {
  private base: HTMLElement;
  private knob: HTMLElement;
  private maxRadius: number;
  private pointerId: number | null = null;
  private centerX = 0;
  private centerY = 0;
  private joyX = 0;
  private joyY = 0;
  private keys = new Set<string>();
  private onChange: (vec: JoyVector) => void;

  constructor(baseEl: HTMLElement, knobEl: HTMLElement, onChange: (vec: JoyVector) => void, maxRadius = 42) {
    this.base = baseEl;
    this.knob = knobEl;
    this.onChange = onChange;
    this.maxRadius = maxRadius;
    this.bindEvents();
  }

  reset(): void {
    this.pointerId = null;
    this.joyX = 0;
    this.joyY = 0;
    this.knob.style.transform = 'translate(-50%, -50%)';
    this.base.classList.remove('active');
    this.emit();
  }

  private bindEvents(): void {
    this.base.addEventListener('pointerdown', (e) => {
      if (this.pointerId !== null) return;
      e.preventDefault();
      this.pointerId = e.pointerId;
      try {
        this.base.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
      const rect = this.base.getBoundingClientRect();
      this.centerX = rect.left + rect.width * 0.5;
      this.centerY = rect.top + rect.height * 0.5;
      this.base.classList.add('active');
      this.updateFromPoint(e.clientX, e.clientY);
    });

    this.base.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.pointerId) return;
      e.preventDefault();
      this.updateFromPoint(e.clientX, e.clientY);
    });

    const release = (e: PointerEvent) => {
      if (e.pointerId !== this.pointerId) return;
      this.pointerId = null;
      this.joyX = 0;
      this.joyY = 0;
      this.knob.style.transform = 'translate(-50%, -50%)';
      this.base.classList.remove('active');
      this.emit();
    };

    this.base.addEventListener('pointerup', release);
    this.base.addEventListener('pointercancel', release);

    // Keyboard fallback (WASD + Arrows) for desktop testing
    window.addEventListener('keydown', (e) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        this.keys.add(k);
        this.emit();
      }
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (this.keys.delete(k)) {
        this.emit();
      }
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.reset();
    });
  }

  private updateFromPoint(clientX: number, clientY: number): void {
    const dx = clientX - this.centerX;
    const dy = clientY - this.centerY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, this.maxRadius);
    const angle = Math.atan2(dy, dx);
    const ox = Math.cos(angle) * clamped;
    const oy = Math.sin(angle) * clamped;

    this.knob.style.transform = `translate(calc(-50% + ${ox.toFixed(1)}px), calc(-50% + ${oy.toFixed(1)}px))`;

    const norm = clamped / this.maxRadius;
    if (norm < 0.12) {
      this.joyX = 0;
      this.joyY = 0;
    } else {
      this.joyX = (ox / this.maxRadius);
      this.joyY = (oy / this.maxRadius);
    }
    this.emit();
  }

  private emit(): void {
    let x = this.joyX;
    let y = this.joyY;

    if (Math.hypot(x, y) < 0.05 && this.keys.size > 0) {
      let kx = 0;
      let ky = 0;
      if (this.keys.has('a') || this.keys.has('arrowleft')) kx -= 1;
      if (this.keys.has('d') || this.keys.has('arrowright')) kx += 1;
      if (this.keys.has('w') || this.keys.has('arrowup')) ky -= 1;
      if (this.keys.has('s') || this.keys.has('arrowdown')) ky += 1;
      const mag = Math.hypot(kx, ky);
      if (mag > 0) {
        x = kx / mag;
        y = ky / mag;
      }
    }

    this.onChange({ x, y, active: Math.hypot(x, y) > 0.05 });
  }
}
