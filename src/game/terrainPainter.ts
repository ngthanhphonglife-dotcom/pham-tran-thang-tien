import { Texture } from 'pixi.js';
import { WORLD_H, WORLD_W } from './villageData';

/**
 * Generates a rich, hand-painted watercolor & storybook terrain texture
 * for Thanh Khê Thôn (2400×1600 rendered at 0.5x = 1200×800 and upscaled smoothly
 * for crisp painterly brushstrokes with minimal GPU memory on mobile).
 */
export function createPaintedVillageGround(): Texture {
  const S = 0.5;
  const w = Math.round(WORLD_W * S);
  const h = Math.round(WORLD_H * S);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Seeded deterministic RNG so the village looks identical every launch
  let seed = 13379;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // 1. Base warm sunlit meadow gradient
  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, '#c2d692');
  baseGrad.addColorStop(0.45, '#b6cc86');
  baseGrad.addColorStop(1, '#9fbe78');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Painterly watercolor meadow washes (organic overlapping soft blobs)
  const washes = ['#a9c37a', '#cde09d', '#98b76e', '#d6df9e', '#8fae6b'];
  for (let i = 0; i < 160; i++) {
    const cx = rand() * w;
    const cy = rand() * h;
    const rx = 35 + rand() * 95;
    const ry = 20 + rand() * 55;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rand() - 0.5) * 0.6);
    ctx.fillStyle = washes[Math.floor(rand() * washes.length)];
    ctx.globalAlpha = 0.16 + rand() * 0.14;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // 3. Northern terraced hillside depth band (layered misty ridges)
  const hillGrad = ctx.createLinearGradient(0, 0, 0, 82);
  hillGrad.addColorStop(0, '#6a8a58');
  hillGrad.addColorStop(0.65, '#86a66a');
  hillGrad.addColorStop(1, 'rgba(134,166,106,0)');
  ctx.fillStyle = hillGrad;
  ctx.fillRect(0, 0, w, 82);

  // Terraced stone/grass ridge lines
  ctx.strokeStyle = 'rgba(72, 95, 58, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    const y0 = 18 + row * 19;
    ctx.moveTo(0, y0);
    for (let x = 0; x <= w; x += 60) {
      ctx.quadraticCurveTo(x + 30, y0 + Math.sin(x * 0.015 + row) * 7, x + 60, y0);
    }
    ctx.stroke();
  }

  // 4. Biome floor zones with soft feathered painterly edges
  const paintSoftZone = (x: number, y: number, zw: number, zh: number, color: string, alpha: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x * S, y * S, zw * S, zh * S, 26);
    ctx.fill();
    ctx.restore();
  };

  // Rừng trúc deeper lush moss
  paintSoftZone(1190, 770, 1170, 790, '#7ea564', 0.55);
  paintSoftZone(1280, 840, 1020, 640, '#6e9658', 0.32);

  // Sân Nhà courtyard
  paintSoftZone(175, 290, 535, 340, '#e3d2ab', 0.88);
  // Y Quán courtyard
  paintSoftZone(1290, 310, 445, 290, '#e4d5b3', 0.88);
  // Trà Quán terrace
  paintSoftZone(1890, 320, 355, 270, '#e8d7b0', 0.88);
  // Sương Lam Phường Thị warm stone plaza
  paintSoftZone(125, 865, 715, 550, '#dcc89f', 0.9);

  // 5. Cobblestone paths with warm earthen borders
  const drawRoad = (x: number, y: number, rw: number, rh: number) => {
    ctx.fillStyle = '#c8b288';
    ctx.beginPath();
    ctx.roundRect((x - 6) * S, (y - 6) * S, (rw + 12) * S, (rh + 12) * S, 14);
    ctx.fill();
    ctx.fillStyle = '#ebdcb9';
    ctx.beginPath();
    ctx.roundRect(x * S, y * S, rw * S, rh * S, 11);
    ctx.fill();
  };

  drawRoad(380, 495, 1740, 58);
  drawRoad(380, 1095, 1540, 56);
  drawRoad(435, 515, 56, 625);
  drawRoad(1475, 515, 56, 625);
  drawRoad(465, 805, 480, 44);

  // Hand-placed irregular cobblestone pavers along roads
  const drawStonesHorizontal = (x0: number, x1: number, yMid: number) => {
    for (let sx = x0; sx < x1; sx += 34) {
      if (sx > 930 && sx < 1150) continue;
      for (let row = -1; row <= 1; row += 2) {
        const px = (sx + (rand() - 0.5) * 10) * S;
        const py = (yMid + row * 12 + (rand() - 0.5) * 6) * S;
        const sw = (16 + rand() * 10) * S;
        const sh = (10 + rand() * 6) * S;
        ctx.fillStyle = rand() > 0.5 ? '#d7c59e' : '#dfcfa9';
        ctx.strokeStyle = 'rgba(122, 92, 58, 0.38)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(px, py, sw, sh, 3.5);
        ctx.fill();
        ctx.stroke();
      }
    }
  };
  drawStonesHorizontal(395, 2095, 524);
  drawStonesHorizontal(395, 1900, 1123);

  // Vertical road stones
  const drawStonesVertical = (xMid: number, y0: number, y1: number) => {
    for (let sy = y0; sy < y1; sy += 34) {
      const px = (xMid + (rand() - 0.5) * 14) * S;
      const py = sy * S;
      ctx.fillStyle = rand() > 0.5 ? '#d7c59e' : '#dfcfa9';
      ctx.strokeStyle = 'rgba(122, 92, 58, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(px - 7, py, 14, 9, 3);
      ctx.fill();
      ctx.stroke();
    }
  };
  drawStonesVertical(463, 555, 1085);
  drawStonesVertical(1503, 555, 1085);

  // 6. Organic painted grass tufts & tiny colorful wildflowers
  for (let i = 0; i < 420; i++) {
    const gx = rand() * WORLD_W;
    const gy = 110 + rand() * (WORLD_H - 130);
    // Skip stream center & roads
    if (gx > 930 && gx < 1150) continue;
    if (Math.abs(gy - 524) < 42 || Math.abs(gy - 1123) < 42) continue;
    const x = gx * S;
    const y = gy * S;
    ctx.strokeStyle = rand() > 0.45 ? 'rgba(84, 122, 62, 0.55)' : 'rgba(105, 142, 72, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2.5, y - 5);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.5, y - 6);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 3, y - 4.5);
    ctx.stroke();

    if (rand() < 0.16) {
      ctx.fillStyle = rand() > 0.5 ? '#fff6d1' : '#f7b2ba';
      ctx.beginPath();
      ctx.arc(x + 1, y - 5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 7. Organic winding Thanh Khê Stream with sandy bank, shallow turquoise & deep jade center
  const drawStreamRibbon = (halfW: number, fillStyle: string | CanvasGradient) => {
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    for (let y = 0; y <= h; y += 16) {
      const sway = Math.sin(y * 0.012) * 10;
      const xL = 1040 * S + sway - halfW * S;
      if (y === 0) ctx.moveTo(xL, y);
      else ctx.lineTo(xL, y);
    }
    for (let y = h; y >= 0; y -= 16) {
      const sway = Math.sin(y * 0.012) * 10;
      const xR = 1040 * S + sway + halfW * S;
      ctx.lineTo(xR, y);
    }
    ctx.closePath();
    ctx.fill();
  };

  drawStreamRibbon(98, '#d8c599');
  drawStreamRibbon(82, '#86cadc');
  const waterGrad = ctx.createLinearGradient(970 * S, 0, 1110 * S, 0);
  waterGrad.addColorStop(0, '#68b4cc');
  waterGrad.addColorStop(0.5, '#468fb0');
  waterGrad.addColorStop(1, '#68b4cc');
  drawStreamRibbon(66, waterGrad);

  // Riverbank smooth pebbles
  for (let y = 20; y < h - 20; y += 18) {
    const sway = Math.sin(y * 0.012) * 10;
    for (const side of [-1, 1]) {
      if (rand() < 0.65) {
        const px = 1040 * S + sway + side * (86 * S + (rand() - 0.5) * 6);
        ctx.fillStyle = rand() > 0.5 ? '#b3a384' : '#9c8f76';
        ctx.beginPath();
        ctx.ellipse(px, y, 4 + rand() * 3, 2.5 + rand() * 2, rand(), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  return Texture.from(canvas);
}
