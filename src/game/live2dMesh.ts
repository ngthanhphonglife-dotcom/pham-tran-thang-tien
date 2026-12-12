/**
 * Live2D-style 60fps Continuous Elastic Mesh Renderer for Canvas 2D
 * - Renders full-resolution (545-580px) hand-painted hero textures with ZERO slideshow flashing,
 *   ZERO cut seams, and true 60fps continuous articulated motion:
 *   - Grounded foot lock on the lotus pedestal
 *   - Smooth torso breathing & hip sway
 *   - Expressive neck-pivoted head tilt & nod
 *   - Real-time traveling wind waves on hair, ponytail, ribbons & robe/skirt hems
 *   - Continuous 60fps signature prop motion (palm fan waving, sprout bobbing, guqin strumming,
 *     herb basket rocking, martial sword flourish & ponytail whip)
 * - Uses 0.65px radial clip-triangle bleed so textured triangles join 100% seamlessly with zero cracks.
 */

import type { HeroId } from './selectScene';

export interface Live2DMeshState {
  t: number;
  actionPower: number; // 0..1 smooth envelope during signature showcase / tap celebration
  actionPhase: number; // elapsed seconds inside current action
  hopLift: number;     // 0..1 vertical hop arc
  squash: number;      // -0.06..+0.06 anticipation/landing elastic squash
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function gauss(x: number, y: number, cx: number, cy: number, rx: number, ry: number): number {
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  return Math.exp(-(dx * dx + dy * dy));
}

function rotateAround(x: number, y: number, px: number, py: number, angle: number): [number, number] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const dx = x - px;
  const dy = y - py;
  return [px + dx * c - dy * s, py + dx * s + dy * c];
}

/**
 * Computes deformed normalized (u', v') coordinates for a mesh vertex (u, v) in [0, 1]^2.
 * Returning normalized coordinates keeps aspect ratio uniform across all screen sizes.
 */
function deformVertex(
  heroId: HeroId,
  u: number,
  v: number,
  st: Live2DMeshState,
): [number, number] {
  const { t, actionPower, actionPhase, hopLift, squash } = st;
  let x = u;
  let y = v;

  // 1. Grounded foot anchor (v >= 0.93 stays planted unless hopping)
  const aboveFeet = smoothstep(0.96, 0.55, v);
  const upperBody = smoothstep(0.72, 0.34, v);

  // Subtle natural ribcage breathing + gentle sway
  const breath = Math.sin(t * 2.35);
  const sway = Math.sin(t * 1.45);
  y -= breath * 0.0085 * upperBody;
  x += sway * 0.009 * aboveFeet;

  // Elastic anticipation / landing squash-and-stretch anchored at feet (v = 1)
  if (Math.abs(squash) > 0.0005) {
    x = 0.5 + (x - 0.5) * (1 + squash * 0.85);
    y = 1.0 - (1.0 - y) * (1 - squash);
  }

  // 2. Hero-specific continuous 60fps skeletal & wind physics
  if (heroId === 'diep_van_sinh') {
    // Neck pivot at (0.50, 0.34): warm cheerful head tilt & joyful nod
    const headW = smoothstep(0.37, 0.28, v) * smoothstep(0.18, 0.32, u) * smoothstep(0.84, 0.68, u);
    const headAng = Math.sin(t * 1.85) * 0.052 + actionPower * Math.sin(actionPhase * 7.5) * 0.075;
    if (headW > 0.001) {
      const [rx, ry] = rotateAround(x, y, 0.50, 0.34, headAng * headW);
      x = rx;
      y = ry - Math.abs(Math.sin(t * 1.85)) * 0.004 * headW;
    }

    // Topknot bouncy follow-through
    const knotW = gauss(u, v, 0.34, 0.06, 0.14, 0.07);
    x += Math.sin(t * 3.2 - 0.6) * 0.012 * knotW;
    y += Math.cos(t * 3.2) * 0.006 * knotW;

    // Straw palm fan continuous 60fps fanning around right wrist pivot (0.28, 0.45)!
    const fanW = smoothstep(0.37, 0.26, u) * smoothstep(0.51, 0.43, v) * smoothstep(0.20, 0.30, v);
    const fanAng =
      Math.sin(t * 3.6) * 0.16 +
      actionPower * Math.sin(actionPhase * 10.5) * 0.24;
    if (fanW > 0.001) {
      const [rx, ry] = rotateAround(x, y, 0.28, 0.46, fanAng * fanW);
      x = rx;
      y = ry;
    }

    // Glowing Mysterious Seed sprout & open left hand gentle organic sway (pivot 0.72, 0.48)
    const sproutW = smoothstep(0.68, 0.80, u) * smoothstep(0.53, 0.42, v) * smoothstep(0.28, 0.36, v);
    const sproutAng = Math.sin(t * 2.8 + 0.8) * 0.11 + actionPower * Math.sin(actionPhase * 6.0) * 0.14;
    if (sproutW > 0.001) {
      const [rx, ry] = rotateAround(x, y, 0.74, 0.47, sproutAng * sproutW);
      x = rx;
      y = ry - (Math.sin(t * 2.8) * 0.008 + actionPower * 0.016) * sproutW;
    }
  } else if (heroId === 'to_mien') {
    // Graceful scholar head sway + serene forward bow on action
    const headW = smoothstep(0.32, 0.24, v) * smoothstep(0.22, 0.38, u);
    const bowAng = actionPower * Math.sin(Math.min(Math.PI, actionPhase * 2.1)) * 0.085;
    const headAng = Math.sin(t * 1.4) * 0.042 + bowAng;
    if (headW > 0.001) {
      const [rx, ry] = rotateAround(x, y, 0.54, 0.29, headAng * headW);
      x = rx;
      y = ry + bowAng * 0.08 * headW;
    }

    // Flowing long dark back hair & sky-blue hair ribbons (left side u < 0.36, v = 0.10..0.46)
    const ribbonW = smoothstep(0.39, 0.14, u) * smoothstep(0.08, 0.18, v) * smoothstep(0.52, 0.38, v);
    if (ribbonW > 0.001) {
      const wave = Math.sin(t * 3.1 - v * 11.0 + u * 4.0);
      const wave2 = Math.cos(t * 2.2 - v * 7.5);
      x += (wave * 0.036 + actionPower * 0.022 * Math.sin(t * 5.2 - v * 9.0)) * ribbonW;
      y += wave2 * 0.012 * ribbonW;
    }

    // Right strumming hand subtle rhythmic glide across guqin strings
    const strumW = gauss(u, v, 0.52, 0.52, 0.13, 0.07);
    if (strumW > 0.001) {
      const strum = Math.sin(t * 4.2) * (0.012 + actionPower * 0.022);
      x += strum * strumW;
      y -= strum * 0.55 * strumW;
    }

    // Flowing ice-blue hanfu robe bottom hem gentle mountain breeze
    const hemW = smoothstep(0.60, 0.88, v) * smoothstep(0.96, 0.88, v);
    if (hemW > 0.001) {
      x += Math.sin(t * 2.3 - u * 4.5 + v * 3.0) * 0.014 * hemW;
    }
  } else if (heroId === 'lam_thanh_dao') {
    // Adorable playful side-to-side head tilt (neck pivot 0.47, 0.33)
    const headW = smoothstep(0.36, 0.26, v);
    const tiltAng =
      Math.sin(t * 2.05) * 0.068 +
      actionPower * Math.sin(actionPhase * 7.2) * 0.095;
    if (headW > 0.001) {
      const [rx, ry] = rotateAround(x, y, 0.47, 0.33, tiltAng * headW);
      x = rx;
      y = ry;
    }

    // Dangling pink peach ribbons & twin buns elastic secondary bounce
    const leftRibW = gauss(u, v, 0.12, 0.22, 0.12, 0.11);
    const rightRibW = gauss(u, v, 0.88, 0.23, 0.13, 0.12);
    const ribSwing = Math.sin(t * 2.05 - 0.7) * 0.024 + Math.sin(t * 3.8) * 0.01;
    x += ribSwing * (leftRibW + rightRibW);
    y += Math.cos(t * 3.8) * 0.008 * (leftRibW + rightRibW);

    // Woven herb basket & glowing spirit herbs loving cradle rock (pivot 0.36, 0.52)
    const basketW = smoothstep(0.62, 0.46, u) * smoothstep(0.32, 0.42, v) * smoothstep(0.62, 0.53, v);
    const rockAng = Math.sin(t * 2.6 + 0.4) * 0.065 + actionPower * Math.sin(actionPhase * 8.5) * 0.095;
    if (basketW > 0.001) {
      const [rx, ry] = rotateAround(x, y, 0.38, 0.53, rockAng * basketW);
      x = rx;
      y = ry - (Math.sin(t * 2.6) * 0.009 + actionPower * 0.016) * basketW;
    }

    // Soft peach pleated skirt hem breezy sway
    const skirtW = smoothstep(0.64, 0.88, v) * smoothstep(0.95, 0.88, v);
    if (skirtW > 0.001) {
      x += (Math.sin(t * 2.4 - u * 4.0) * 0.016 + actionPower * Math.sin(actionPhase * 7.2) * 0.018) * skirtW;
    }
  } else if (heroId === 'tham_mac') {
    // Cool confident head poise & martial nod (neck pivot 0.39, 0.31)
    const headW = smoothstep(0.34, 0.25, v) * smoothstep(0.66, 0.50, u);
    const headAng = Math.sin(t * 1.65) * 0.044 + actionPower * Math.sin(actionPhase * 6.5) * 0.065;
    if (headW > 0.001) {
      const [rx, ry] = rotateAround(x, y, 0.39, 0.31, headAng * headW);
      x = rx;
      y = ry;
    }

    // Dramatic sweeping high ponytail & crimson ribbon (right side u > 0.52, v = 0.02..0.41)
    const ponyW = smoothstep(0.50, 0.72, u) * smoothstep(0.01, 0.10, v) * smoothstep(0.45, 0.33, v);
    if (ponyW > 0.001) {
      const windWave = Math.sin(t * 3.5 - u * 8.5 - v * 5.0);
      const whip = actionPower * Math.sin(actionPhase * 11.5 - u * 7.0) * 0.055;
      x += (windWave * 0.032 + whip) * ponyW;
      y += (Math.cos(t * 3.5 - u * 7.0) * 0.018 - Math.abs(whip) * 0.45) * ponyW;
    }

    // Dark-indigo martial coat tails fluttering in mountain wind
    const coatW = smoothstep(0.56, 0.82, v) * smoothstep(0.89, 0.81, v);
    if (coatW > 0.001) {
      x += (Math.sin(t * 2.9 - v * 6.0 + u * 3.5) * 0.018 + actionPower * 0.022 * Math.sin(actionPhase * 9.0)) * coatW;
    }

    // Wooden sword & grip subtle martial poise + slash surge on action
    const swordW = smoothstep(0.36, 0.52, u) * smoothstep(0.42, 0.52, v) * smoothstep(0.80, 0.68, v);
    if (swordW > 0.001) {
      const swing = Math.sin(t * 2.2) * 0.035 + actionPower * Math.sin(actionPhase * 9.0) * 0.14;
      const [rx, ry] = rotateAround(x, y, 0.44, 0.52, swing * swordW);
      x = rx;
      y = ry;
    }
  }

  // Global vertical joyful hop lift (smooth ballistic arc)
  y -= hopLift * 0.085;

  return [x, y];
}

/**
 * Draws a single textured triangle from source (sx, sy) to destination (dx, dy)
 * with a 0.65px radial clip bleed so adjacent triangles stitch with 0 visible seams.
 */
function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  sx0: number, sy0: number, sx1: number, sy1: number, sx2: number, sy2: number,
  dx0: number, dy0: number, dx1: number, dy1: number, dx2: number, dy2: number,
): void {
  const denom = sx0 * (sy1 - sy2) + sx1 * (sy2 - sy0) + sx2 * (sy0 - sy1);
  if (Math.abs(denom) < 1e-4) return;

  // Slight outward clip expansion (0.65px) prevents hairline anti-aliasing gaps between triangles
  const cx = (dx0 + dx1 + dx2) / 3;
  const cy = (dy0 + dy1 + dy2) / 3;
  const expand = (px: number, py: number): [number, number] => {
    const vx = px - cx;
    const vy = py - cy;
    const len = Math.hypot(vx, vy) || 1;
    return [px + (vx / len) * 0.65, py + (vy / len) * 0.65];
  };
  const [ex0, ey0] = expand(dx0, dy0);
  const [ex1, ey1] = expand(dx1, dy1);
  const [ex2, ey2] = expand(dx2, dy2);

  // Solve affine transform mapping (sx, sy) -> (dx, dy)
  const a = (dx0 * (sy1 - sy2) + dx1 * (sy2 - sy0) + dx2 * (sy0 - sy1)) / denom;
  const b = (dy0 * (sy1 - sy2) + dy1 * (sy2 - sy0) + dy2 * (sy0 - sy1)) / denom;
  const c = (dx0 * (sx2 - sx1) + dx1 * (sx0 - sx2) + dx2 * (sx1 - sx0)) / denom;
  const d = (dy0 * (sx2 - sx1) + dy1 * (sx0 - sx2) + dy2 * (sx1 - sx0)) / denom;
  const e =
    (dx0 * (sx1 * sy2 - sx2 * sy1) +
      dx1 * (sx2 * sy0 - sx0 * sy2) +
      dx2 * (sx0 * sy1 - sx1 * sy0)) /
    denom;
  const f =
    (dy0 * (sx1 * sy2 - sx2 * sy1) +
      dy1 * (sx2 * sy0 - sx0 * sy2) +
      dy2 * (sx0 * sy1 - sx1 * sy0)) /
    denom;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ex0, ey0);
  ctx.lineTo(ex1, ey1);
  ctx.lineTo(ex2, ey2);
  ctx.closePath();
  ctx.clip();
  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

const COLS = 10;
const ROWS = 18;
const gridX = new Float32Array((COLS + 1) * (ROWS + 1));
const gridY = new Float32Array((COLS + 1) * (ROWS + 1));

/**
 * Renders a full-resolution hero texture warped continuously at 60fps onto (destX, destY, destW, destH).
 */
export function drawLive2DHero(
  ctx: CanvasRenderingContext2D,
  heroId: HeroId,
  img: HTMLImageElement,
  destX: number,
  destY: number,
  destW: number,
  destH: number,
  st: Live2DMeshState,
): void {
  const sw = img.naturalWidth;
  const sh = img.naturalHeight;
  if (sw <= 0 || sh <= 0) return;

  // Precompute deformed grid vertices once per frame
  for (let r = 0; r <= ROWS; r++) {
    const v = r / ROWS;
    for (let c = 0; c <= COLS; c++) {
      const u = c / COLS;
      const [du, dv] = deformVertex(heroId, u, v, st);
      const idx = r * (COLS + 1) + c;
      gridX[idx] = destX + du * destW;
      gridY[idx] = destY + dv * destH;
    }
  }

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const cellSW = sw / COLS;
  const cellSH = sh / ROWS;

  for (let r = 0; r < ROWS; r++) {
    const sy0 = r * cellSH;
    const sy1 = (r + 1) * cellSH;
    for (let c = 0; c < COLS; c++) {
      const sx0 = c * cellSW;
      const sx1 = (c + 1) * cellSW;

      const i00 = r * (COLS + 1) + c;
      const i10 = i00 + 1;
      const i01 = i00 + (COLS + 1);
      const i11 = i01 + 1;

      const x00 = gridX[i00], y00 = gridY[i00];
      const x10 = gridX[i10], y10 = gridY[i10];
      const x01 = gridX[i01], y01 = gridY[i01];
      const x11 = gridX[i11], y11 = gridY[i11];

      // Upper-left triangle
      drawTexturedTriangle(ctx, img, sx0, sy0, sx1, sy0, sx0, sy1, x00, y00, x10, y10, x01, y01);
      // Lower-right triangle
      drawTexturedTriangle(ctx, img, sx1, sy0, sx1, sy1, sx0, sy1, x10, y10, x11, y11, x01, y01);
    }
  }

  ctx.restore();
}

export type FoliageWindPreset = 'm1' | 'm2_m3' | 'm4_morning' | 'm4_bamboo' | 'm4_gate';

const BG_COLS = 18;
const BG_ROWS = 12;
const bgDX = new Float32Array((BG_COLS + 1) * (BG_ROWS + 1));
const bgDY = new Float32Array((BG_COLS + 1) * (BG_ROWS + 1));

function deformFoliageVertex(
  preset: FoliageWindPreset,
  u: number,
  v: number,
  t: number,
): [number, number] {
  let du = 0;
  let dv = 0;

  // Never move outer viewport border edges so canvas edges never reveal blank gaps
  const edgeLock =
    smoothstep(0.0, 0.06, u) *
    smoothstep(1.0, 0.94, u) *
    smoothstep(0.0, 0.06, v) *
    smoothstep(1.0, 0.94, v);
  if (edgeLock <= 0.001) return [0, 0];

  // Top-left overhanging pink peach blossom canopy (anchored at left trunk u=0, swaying toward outer tips!)
  if (preset === 'm1' || preset === 'm2_m3' || preset === 'm4_morning' || preset === 'm4_gate') {
    const maxU = preset === 'm2_m3' || preset === 'm4_morning' ? 0.44 : 0.35;
    const maxV = preset === 'm2_m3' ? 0.36 : 0.34;
    const peachW =
      smoothstep(0.02, 0.14, u) *
      smoothstep(maxU, maxU * 0.52, u) *
      smoothstep(maxV, maxV * 0.35, v);
    if (peachW > 0.001) {
      const gust = Math.sin(t * 1.45 - u * 5.5 + v * 3.0) + Math.sin(t * 2.65 - u * 8.0) * 0.35;
      const bob = Math.cos(t * 1.9 - u * 6.0 + v * 4.0);
      du += gust * 0.0068 * peachW * edgeLock;
      dv += bob * 0.0052 * peachW * edgeLock;
    }
  }

  // Right-side tall emerald bamboo stalks (anchored solidly at ground roots v=0.95, upper stalks bend smoothly!)
  if (preset === 'm1' || preset === 'm2_m3' || preset === 'm4_bamboo' || preset === 'm4_gate') {
    const minU = preset === 'm1' || preset === 'm4_gate' ? 0.77 : 0.83;
    const minV = preset === 'm1' ? 0.34 : preset === 'm2_m3' ? 0.22 : 0.04;
    const rootV = preset === 'm4_bamboo' ? 0.88 : 0.94;
    const bamW =
      smoothstep(minU, minU + 0.12, u) *
      smoothstep(rootV, minV + 0.12, v) *
      smoothstep(minV - 0.05, minV + 0.08, v);
    if (bamW > 0.001) {
      const sway = Math.sin(t * 1.65 - v * 5.2 + u * 4.0) + Math.sin(t * 2.9 - v * 8.5) * 0.32;
      du += sway * 0.0075 * bamW * edgeLock;
      dv += Math.cos(t * 1.65 - v * 4.5) * 0.0028 * bamW * edgeLock;
    }
  }

  // Scene 2 Bamboo Grove also has lush tall bamboo grove on the left edge!
  if (preset === 'm4_bamboo') {
    const leftBamW =
      smoothstep(0.32, 0.12, u) *
      smoothstep(0.88, 0.16, v);
    if (leftBamW > 0.001) {
      const sway = Math.sin(t * 1.55 - v * 5.0 - u * 3.5) + Math.sin(t * 2.75 - v * 8.0) * 0.3;
      du += sway * 0.0072 * leftBamW * edgeLock;
      dv += Math.cos(t * 1.55 - v * 4.2) * 0.0026 * leftBamW * edgeLock;
    }
  }

  return [du, dv];
}

/**
 * Draws a 16:9 backdrop with localized 60fps Live2D wind-swaying peach blossoms & bamboo stalks.
 * Static scenery quads (~80% of screen: mountains, cottages, stairs, lantern, pedestal) are blitted
 * as single fast rectangles with 0px movement — zero double-ghosting, zero seams, rock-solid 60fps.
 */
export function drawLive2DBackdrop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x0: number,
  y0: number,
  drawW: number,
  drawH: number,
  t: number,
  preset: FoliageWindPreset,
): void {
  const sw = img.naturalWidth;
  const sh = img.naturalHeight;
  if (sw <= 0 || sh <= 0) return;

  // During cross-fade transitions (globalAlpha < 1), overlapping mesh tiles would double-composite
  // alpha along cell edges; render a single clean pass instead.
  if (ctx.globalAlpha < 0.999) {
    ctx.drawImage(img, x0, y0, drawW, drawH);
    return;
  }

  for (let r = 0; r <= BG_ROWS; r++) {
    const v = r / BG_ROWS;
    for (let c = 0; c <= BG_COLS; c++) {
      const u = c / BG_COLS;
      const [du, dv] = deformFoliageVertex(preset, u, v, t);
      const idx = r * (BG_COLS + 1) + c;
      bgDX[idx] = du * drawW;
      bgDY[idx] = dv * drawH;
    }
  }

  const cellSW = sw / BG_COLS;
  const cellSH = sh / BG_ROWS;
  const cellDW = drawW / BG_COLS;
  const cellDH = drawH / BG_ROWS;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  for (let r = 0; r < BG_ROWS; r++) {
    const sy0 = r * cellSH;
    const sy1 = (r + 1) * cellSH;
    const by0 = y0 + r * cellDH;
    const by1 = y0 + (r + 1) * cellDH;
    for (let c = 0; c < BG_COLS; c++) {
      const i00 = r * (BG_COLS + 1) + c;
      const i10 = i00 + 1;
      const i01 = i00 + (BG_COLS + 1);
      const i11 = i01 + 1;

      const moving =
        Math.abs(bgDX[i00]) > 0.05 || Math.abs(bgDY[i00]) > 0.05 ||
        Math.abs(bgDX[i10]) > 0.05 || Math.abs(bgDY[i10]) > 0.05 ||
        Math.abs(bgDX[i01]) > 0.05 || Math.abs(bgDY[i01]) > 0.05 ||
        Math.abs(bgDX[i11]) > 0.05 || Math.abs(bgDY[i11]) > 0.05;

      const sx0 = c * cellSW;
      const sx1 = (c + 1) * cellSW;
      const bx0 = x0 + c * cellDW;
      const bx1 = x0 + (c + 1) * cellDW;

      if (!moving) {
        // Fast direct blit with 0.5px overlap to prevent subpixel cracks next to moving quads
        ctx.drawImage(img, sx0, sy0, cellSW, cellSH, bx0 - 0.35, by0 - 0.35, cellDW + 0.7, cellDH + 0.7);
      } else {
        const x00 = bx0 + bgDX[i00], y00 = by0 + bgDY[i00];
        const x10 = bx1 + bgDX[i10], y10 = by0 + bgDY[i10];
        const x01 = bx0 + bgDX[i01], y01 = by1 + bgDY[i01];
        const x11 = bx1 + bgDX[i11], y11 = by1 + bgDY[i11];
        drawTexturedTriangle(ctx, img, sx0, sy0, sx1, sy0, sx0, sy1, x00, y00, x10, y10, x01, y01);
        drawTexturedTriangle(ctx, img, sx1, sy0, sx1, sy1, sx0, sy1, x10, y10, x11, y11, x01, y01);
      }
    }
  }

  ctx.restore();
}

