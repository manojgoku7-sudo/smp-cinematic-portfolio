import { memo, useEffect, useRef } from "react";

interface MjLogoCometOverlayProps {
  motionPaused?: boolean;
  lowDataMode?: boolean;
}

/**
 * Geometric runs of the exact closed MJ letterform in the 256x256 monogram
 * coordinate space (excluding the outer circular halo ring). Each run is
 * strictly monotonic so a linear gradient from its start to end maps smoothly
 * to arc length with zero brightness steps and zero segment-cap beading.
 */
const MJ_GEOMETRIC_RUNS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  // 0: Top-left peak -> inner top V valley
  [
    [48.5, 14.0],
    [127.5, 79.5],
  ],
  // 1: Inner top V valley -> top-right peak
  [
    [127.5, 79.5],
    [206.0, 14.0],
  ],
  // 2: Outer right vertical spine
  [
    [206.0, 14.0],
    [206.0, 185.0],
  ],
  // 3: Outer J hook right curve -> bottom apex
  [
    [206.0, 185.0],
    [205.0, 192.0],
    [203.0, 200.0],
    [199.0, 210.0],
    [196.0, 215.0],
    [187.0, 225.0],
    [174.0, 235.0],
    [155.0, 242.0],
    [144.0, 243.0],
  ],
  // 4: Outer J hook bottom apex -> left shoulder
  [
    [144.0, 243.0],
    [133.0, 242.0],
    [114.0, 235.0],
    [100.0, 225.0],
    [92.0, 215.0],
    [88.0, 208.0],
    [85.0, 200.0],
    [83.0, 192.0],
    [82.0, 185.0],
    [82.0, 175.0],
  ],
  // 5: Left bevel of J arrowhead -> sharp J tip
  [
    [82.0, 175.0],
    [87.0, 168.0],
    [97.0, 160.0],
    [105.0, 155.0],
    [111.0, 152.0],
  ],
  // 6: Inner drop of J arrowhead -> inner U-bowl entry
  [
    [111.0, 152.0],
    [109.0, 160.0],
    [106.0, 175.0],
    [103.5, 185.0],
  ],
  // 7: Inner J U-bowl left half -> bottom center
  [
    [103.5, 185.0],
    [106.0, 192.0],
    [112.0, 200.0],
    [121.0, 205.0],
    [131.0, 208.5],
    [138.0, 209.5],
  ],
  // 8: Inner J U-bowl right half -> inner right stem base
  [
    [138.0, 209.5],
    [145.0, 208.5],
    [155.0, 204.5],
    [163.0, 199.0],
    [170.0, 192.0],
    [174.0, 185.0],
    [176.0, 175.0],
  ],
  // 9: Inner right vertical stem
  [
    [176.0, 175.0],
    [177.0, 81.0],
  ],
  // 10: Lower M chevron right arm
  [
    [177.0, 81.0],
    [128.0, 130.0],
  ],
  // 11: Lower M chevron left arm
  [
    [128.0, 130.0],
    [86.0, 87.0],
  ],
  // 12: Inner wall of left M leg
  [
    [86.0, 87.0],
    [85.0, 145.0],
  ],
  // 13: Sharp bottom bevel of left M leg
  [
    [85.0, 145.0],
    [49.0, 187.0],
  ],
  // 14: Outer left vertical spine back to top-left peak
  [
    [49.0, 187.0],
    [48.5, 14.0],
  ],
];

/**
 * Static SVG path string for the subtle MJ architectural hairline guide.
 * Rendered once by the browser compositor (0ms per animation frame).
 */
const MJ_GUIDE_PATH_D = (() => {
  const parts: string[] = [];
  for (let r = 0; r < MJ_GEOMETRIC_RUNS.length; r++) {
    const run = MJ_GEOMETRIC_RUNS[r];
    if (r === 0) {
      parts.push(`M${run[0][0]} ${run[0][1]}`);
    }
    for (let i = 1; i < run.length; i++) {
      parts.push(`L${run[i][0]} ${run[i][1]}`);
    }
  }
  parts.push("Z");
  return parts.join(" ");
})();

const LAP_DURATION_SEC = 2.55;
const TAIL_ARC_FRACTION = 0.22;
const WAKE_ARC_FRACTION = 0.64;
const PROFILE_LUT_SIZE = 256;
const COLOR_LUT_SIZE = 256;
/**
 * The canvas extends 8% beyond the logo box on each side (total 1.16x) so the
 * bright peak flare halo at the top M tips (y = 14) never clips at the edge.
 */
const BLEED_FRAC = 0.08;
const CANVAS_SCALE = 1 + BLEED_FRAC * 2; // 1.16
/**
 * Cap the physical canvas backing store so even Retina displays composite
 * effortlessly at locked 60/120fps without multi-megapixel texture churn.
 */
const MAX_BACKING_PX = 640;

interface CompiledRun {
  xs: Float32Array; // normalized 0..1 within the 256x256 logo square
  ys: Float32Array; // normalized 0..1 within the 256x256 logo square
  cumS: Float32Array; // normalized cumulative arc length along full loop
  startS: number;
  endS: number;
}

interface SharpPeak {
  s: number;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  weight: number;
}

interface CompiledContour {
  runs: CompiledRun[];
  sharpPeaks: SharpPeak[];
  peakLut: Float32Array; // 0..1 sharp-corner flare intensity
  speedLut: Float32Array; // ultra-fluid velocity profile (zero corner hitching)
}

function circularDist(a: number, b: number): number {
  const d = Math.abs(a - b);
  return Math.min(d, 1 - d);
}

function compileContour(): CompiledContour {
  let totalLen = 0;
  const runSegLens: number[][] = [];
  for (let r = 0; r < MJ_GEOMETRIC_RUNS.length; r++) {
    const pts = MJ_GEOMETRIC_RUNS[r];
    const lens: number[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      lens.push(len);
      totalLen += len;
    }
    runSegLens.push(lens);
  }

  const runs: CompiledRun[] = [];
  let accum = 0;
  for (let r = 0; r < MJ_GEOMETRIC_RUNS.length; r++) {
    const pts = MJ_GEOMETRIC_RUNS[r];
    const lens = runSegLens[r];
    const m = pts.length;
    const xs = new Float32Array(m);
    const ys = new Float32Array(m);
    const cumS = new Float32Array(m);

    const startS = accum / totalLen;
    for (let i = 0; i < m; i++) {
      xs[i] = pts[i][0] / 256;
      ys[i] = pts[i][1] / 256;
      cumS[i] = accum / totalLen;
      if (i < m - 1) accum += lens[i];
    }
    const endS = accum / totalLen;
    runs.push({ xs, ys, cumS, startS, endS });
  }
  const lastRun = runs[runs.length - 1];
  lastRun.endS = 1;
  lastRun.cumS[lastRun.cumS.length - 1] = 1;

  // Detect sharp geometric peaks for smooth luminous star flares & phosphor embers
  const sharpPeaks: SharpPeak[] = [];
  const runCount = runs.length;
  for (let r = 0; r < runCount; r++) {
    const prev = runs[(r - 1 + runCount) % runCount];
    const curr = runs[r];

    const pm = prev.xs.length;
    const inDx = prev.xs[pm - 1] - prev.xs[pm - 2];
    const inDy = prev.ys[pm - 1] - prev.ys[pm - 2];
    const inLen = Math.hypot(inDx, inDy) || 1;

    const outDx = curr.xs[1] - curr.xs[0];
    const outDy = curr.ys[1] - curr.ys[0];
    const outLen = Math.hypot(outDx, outDy) || 1;

    const dot = Math.max(-1, Math.min(1, (inDx * outDx + inDy * outDy) / (inLen * outLen)));
    const turnAngle = Math.acos(dot);
    if (turnAngle > 0.62) {
      const weight = Math.min(1, (turnAngle - 0.55) / 1.45);
      sharpPeaks.push({ s: curr.startS, x: curr.xs[0], y: curr.ys[0], weight });
    }
  }

  const peakLut = new Float32Array(PROFILE_LUT_SIZE);
  const rawSpeed = new Float32Array(PROFILE_LUT_SIZE);
  const peakSigma = 0.04;

  for (let i = 0; i < PROFILE_LUT_SIZE; i++) {
    const s = i / PROFILE_LUT_SIZE;
    let peakVal = 0;
    for (let p = 0; p < sharpPeaks.length; p++) {
      const d = circularDist(s, sharpPeaks[p].s);
      if (d < peakSigma * 3.5) {
        const g = Math.exp(-(d * d) / (2 * peakSigma * peakSigma)) * sharpPeaks[p].weight;
        if (g > peakVal) peakVal = g;
      }
    }
    peakLut[i] = peakVal;
    // Ultra-silky glide: nearly constant velocity with a subtle ±3% breath so
    // the star never feels stuck or hesitant around any corner.
    rawSpeed[i] = 1.03 - 0.06 * peakVal;
  }

  let invSum = 0;
  for (let i = 0; i < PROFILE_LUT_SIZE; i++) {
    invSum += 1 / rawSpeed[i];
  }
  const timeScale = invSum / PROFILE_LUT_SIZE;
  const speedLut = new Float32Array(PROFILE_LUT_SIZE);
  for (let i = 0; i < PROFILE_LUT_SIZE; i++) {
    speedLut[i] = rawSpeed[i] * timeScale;
  }

  return { runs, sharpPeaks, peakLut, speedLut };
}

/**
 * Pre-bake 256 RGBA stop strings per tail beam once at module load.
 * Eliminates all per-frame Math.pow() and string allocation GC pauses.
 */
function buildColorLut(
  maxAlpha: number,
  power: number,
  cTail: readonly [number, number, number],
  cMid: readonly [number, number, number],
  cHead: readonly [number, number, number]
): string[] {
  const lut = new Array<string>(COLOR_LUT_SIZE);
  for (let i = 0; i < COLOR_LUT_SIZE; i++) {
    const u = i / (COLOR_LUT_SIZE - 1);
    let r: number;
    let g: number;
    let b: number;
    if (u < 0.5) {
      const t = u * 2;
      r = Math.round(cTail[0] + (cMid[0] - cTail[0]) * t);
      g = Math.round(cTail[1] + (cMid[1] - cTail[1]) * t);
      b = Math.round(cTail[2] + (cMid[2] - cTail[2]) * t);
    } else {
      const t = (u - 0.5) * 2;
      r = Math.round(cMid[0] + (cHead[0] - cMid[0]) * t);
      g = Math.round(cMid[1] + (cHead[1] - cMid[1]) * t);
      b = Math.round(cMid[2] + (cHead[2] - cMid[2]) * t);
    }
    const alpha = Math.round(maxAlpha * Math.pow(u, power) * 1000) / 1000;
    lut[i] = `rgba(${r},${g},${b},${alpha})`;
  }
  return lut;
}

const CONTOUR = compileContour();

// Pure electric-violet & crisp-white pre-baked gradient stop palettes
const PHOSPHOR_WAKE_HALO_LUT = buildColorLut(
  0.22,
  1.6,
  [91, 33, 182],
  [124, 58, 237],
  [167, 139, 250]
);
const PHOSPHOR_WAKE_TRACE_LUT = buildColorLut(
  0.54,
  1.45,
  [124, 58, 237],
  [167, 139, 250],
  [221, 214, 254]
);
const HALO_TAIL_LUT = buildColorLut(
  0.34,
  2.0,
  [124, 58, 237],
  [139, 92, 246],
  [196, 181, 253]
);
const MID_TAIL_LUT = buildColorLut(
  0.64,
  2.2,
  [139, 92, 246],
  [186, 160, 255],
  [237, 228, 255]
);
const CORE_TAIL_LUT = buildColorLut(
  0.98,
  2.45,
  [196, 181, 253],
  [244, 238, 255],
  [255, 255, 255]
);

function lookupColor(lut: string[], u: number): string {
  const idx = Math.max(0, Math.min(COLOR_LUT_SIZE - 1, (u * (COLOR_LUT_SIZE - 1) + 0.5) | 0));
  return lut[idx];
}

function sampleLut(lut: Float32Array, s: number): number {
  const wrapped = ((s % 1) + 1) % 1;
  const exact = wrapped * PROFILE_LUT_SIZE;
  const i0 = Math.floor(exact) % PROFILE_LUT_SIZE;
  const i1 = (i0 + 1) % PROFILE_LUT_SIZE;
  const f = exact - Math.floor(exact);
  return lut[i0] + (lut[i1] - lut[i0]) * f;
}

function sampleRunPoint(
  run: CompiledRun,
  s: number,
  logoSize: number,
  pad: number,
  out: [number, number]
): void {
  const m = run.cumS.length;
  if (s <= run.cumS[0]) {
    out[0] = pad + run.xs[0] * logoSize;
    out[1] = pad + run.ys[0] * logoSize;
    return;
  }
  if (s >= run.cumS[m - 1]) {
    out[0] = pad + run.xs[m - 1] * logoSize;
    out[1] = pad + run.ys[m - 1] * logoSize;
    return;
  }
  for (let i = 0; i < m - 1; i++) {
    const s0 = run.cumS[i];
    const s1 = run.cumS[i + 1];
    if (s <= s1) {
      const t = s1 > s0 ? (s - s0) / (s1 - s0) : 0;
      out[0] = pad + (run.xs[i] + (run.xs[i + 1] - run.xs[i]) * t) * logoSize;
      out[1] = pad + (run.ys[i] + (run.ys[i + 1] - run.ys[i]) * t) * logoSize;
      return;
    }
  }
  out[0] = pad + run.xs[m - 1] * logoSize;
  out[1] = pad + run.ys[m - 1] * logoSize;
}

function sampleContourPoint(
  s: number,
  logoSize: number,
  pad: number,
  out: [number, number]
): void {
  const wrapped = ((s % 1) + 1) % 1;
  const runs = CONTOUR.runs;
  for (let r = 0; r < runs.length; r++) {
    if (wrapped <= runs[r].endS || r === runs.length - 1) {
      sampleRunPoint(runs[r], wrapped, logoSize, pad, out);
      return;
    }
  }
}

/**
 * Pure electric-violet radial bloom sprite cached once offscreen.
 */
function createElectricVioletHaloSprite(size: number): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext("2d");
  if (!sctx) return sprite;

  const half = size * 0.5;
  const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
  grad.addColorStop(0.14, "rgba(243, 234, 255, 0.86)");
  grad.addColorStop(0.32, "rgba(196, 165, 255, 0.44)");
  grad.addColorStop(0.58, "rgba(139, 92, 246, 0.16)");
  grad.addColorStop(0.84, "rgba(124, 58, 237, 0.04)");
  grad.addColorStop(1.0, "rgba(124, 58, 237, 0.0)");

  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, size, size);
  return sprite;
}

/**
 * Pre-rendered crisp 4-point electric-violet & pure-white celestial star sprite.
 * Drawing via GPU-filtered drawImage eliminates per-frame path tessellation and
 * provides silky sub-pixel anti-aliasing with zero razor-edge pixel shimmering.
 */
function createStarCoreSprite(size: number): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext("2d");
  if (!sctx) return sprite;

  const half = size * 0.5;
  const primaryLen = half * 0.68;
  const primaryThick = half * 0.068;
  const diagLen = half * 0.34;
  const diagThick = half * 0.036;

  sctx.translate(half, half);

  // Soft white-violet center bloom
  const innerGrad = sctx.createRadialGradient(0, 0, 0, 0, 0, half * 0.46);
  innerGrad.addColorStop(0.0, "rgba(255, 255, 255, 0.96)");
  innerGrad.addColorStop(0.28, "rgba(235, 224, 255, 0.52)");
  innerGrad.addColorStop(0.65, "rgba(167, 139, 250, 0.14)");
  innerGrad.addColorStop(1.0, "rgba(139, 92, 246, 0.0)");
  sctx.fillStyle = innerGrad;
  sctx.fillRect(-half, -half, size, size);

  // Electric-violet outer diamond flare
  sctx.globalAlpha = 0.84;
  sctx.fillStyle = "rgb(184, 152, 255)";
  sctx.beginPath();
  sctx.moveTo(0, -primaryLen * 1.32);
  sctx.lineTo(primaryThick * 1.45, 0);
  sctx.lineTo(0, primaryLen * 1.32);
  sctx.lineTo(-primaryThick * 1.45, 0);
  sctx.closePath();
  sctx.moveTo(-primaryLen * 1.32, 0);
  sctx.lineTo(0, primaryThick * 1.45);
  sctx.lineTo(primaryLen * 1.32, 0);
  sctx.lineTo(0, -primaryThick * 1.45);
  sctx.closePath();
  sctx.fill();

  // 45-degree secondary crystal rays
  sctx.globalAlpha = 0.78;
  sctx.fillStyle = "rgb(235, 224, 255)";
  const d = diagLen * 0.7071;
  const dt = diagThick * 0.7071;
  sctx.beginPath();
  sctx.moveTo(-d, -d);
  sctx.lineTo(dt, -dt);
  sctx.lineTo(d, d);
  sctx.lineTo(-dt, dt);
  sctx.closePath();
  sctx.moveTo(d, -d);
  sctx.lineTo(dt, dt);
  sctx.lineTo(-d, d);
  sctx.lineTo(-dt, -dt);
  sctx.closePath();
  sctx.fill();

  // Pure crisp-white inner 4-point star
  sctx.globalAlpha = 1;
  sctx.fillStyle = "rgb(255, 255, 255)";
  sctx.beginPath();
  sctx.moveTo(0, -primaryLen);
  sctx.lineTo(primaryThick, 0);
  sctx.lineTo(0, primaryLen);
  sctx.lineTo(-primaryThick, 0);
  sctx.closePath();
  sctx.moveTo(-primaryLen, 0);
  sctx.lineTo(0, primaryThick);
  sctx.lineTo(primaryLen, 0);
  sctx.lineTo(0, -primaryThick);
  sctx.closePath();
  sctx.fill();

  // Pure white pinpoint core
  sctx.beginPath();
  sctx.arc(0, 0, half * 0.088, 0, Math.PI * 2);
  sctx.fill();

  return sprite;
}

export const MjLogoCometOverlay = memo(function MjLogoCometOverlay({
  motionPaused = false,
  lowDataMode = false,
}: MjLogoCometOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || lowDataMode) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const staticRender = motionPaused || prefersReducedMotion;

    const haloSprite = createElectricVioletHaloSprite(128);
    const starSprite = createStarCoreSprite(192);

    let width = 0;
    let height = 0;
    let logoSize = 0;
    let pad = 0;
    let scaleRatio = 1;
    let isVisible = false;
    let rafId: number | null = null;
    let lastTimestamp = 0;
    let progress = 0.08;
    let smoothedFlare = 0;
    const peakPhosphor = new Float32Array(CONTOUR.sharpPeaks.length);

    // Previous frame dirty rectangle (avoids full-canvas clear every frame)
    let hasDirtyRect = false;
    let dirtyX = 0;
    let dirtyY = 0;
    let dirtyW = 0;
    let dirtyH = 0;

    // Reusable scratch tuples (zero per-frame allocations)
    const ptStart: [number, number] = [0, 0];
    const ptEnd: [number, number] = [0, 0];
    const ptHead: [number, number] = [0, 0];

    let frameMinX = 0;
    let frameMinY = 0;
    let frameMaxX = 0;
    let frameMaxY = 0;

    const expandBounds = (x: number, y: number) => {
      if (x < frameMinX) frameMinX = x;
      if (y < frameMinY) frameMinY = y;
      if (x > frameMaxX) frameMaxX = x;
      if (y > frameMaxY) frameMaxY = y;
    };

    const traceRunSlice = (run: CompiledRun, sA: number, sB: number, trackBounds: boolean) => {
      sampleRunPoint(run, sA, logoSize, pad, ptStart);
      sampleRunPoint(run, sB, logoSize, pad, ptEnd);

      ctx.beginPath();
      ctx.moveTo(ptStart[0], ptStart[1]);
      if (trackBounds) expandBounds(ptStart[0], ptStart[1]);

      const m = run.cumS.length;
      for (let i = 1; i < m - 1; i++) {
        const si = run.cumS[i];
        if (si > sA && si < sB) {
          const px = pad + run.xs[i] * logoSize;
          const py = pad + run.ys[i] * logoSize;
          ctx.lineTo(px, py);
          if (trackBounds) expandBounds(px, py);
        }
      }
      ctx.lineTo(ptEnd[0], ptEnd[1]);
      if (trackBounds) expandBounds(ptEnd[0], ptEnd[1]);
    };

    const drawSeamlessTailLayer = (
      tailStart: number,
      headDist: number,
      lineWidth: number,
      lut: string[],
      trackBounds: boolean
    ) => {
      const runs = CONTOUR.runs;
      const tailSpan = headDist - tailStart;
      if (tailSpan <= 0) return;

      ctx.lineWidth = lineWidth;
      ctx.lineCap = "butt";
      ctx.lineJoin = "round";

      const startCycle = Math.floor(tailStart);
      const endCycle = Math.floor(headDist);

      for (let cycle = startCycle; cycle <= endCycle; cycle++) {
        for (let r = 0; r < runs.length; r++) {
          const run = runs[r];
          const runAbsStart = cycle + run.startS;
          const runAbsEnd = cycle + run.endS;

          const sliceAbsA = Math.max(tailStart, runAbsStart);
          const sliceAbsB = Math.min(headDist, runAbsEnd);
          if (sliceAbsB <= sliceAbsA + 1e-6) continue;

          const localA = sliceAbsA - cycle;
          const localB = sliceAbsB - cycle;
          traceRunSlice(run, localA, localB, trackBounds);

          const dx = ptEnd[0] - ptStart[0];
          const dy = ptEnd[1] - ptStart[1];
          if (dx * dx + dy * dy < 0.04) continue;

          const uA = Math.max(0, Math.min(1, (sliceAbsA - tailStart) / tailSpan));
          const uB = Math.max(0, Math.min(1, (sliceAbsB - tailStart) / tailSpan));
          const uMid = (uA + uB) * 0.5;

          const grad = ctx.createLinearGradient(ptStart[0], ptStart[1], ptEnd[0], ptEnd[1]);
          grad.addColorStop(0, lookupColor(lut, uA));
          grad.addColorStop(0.5, lookupColor(lut, uMid));
          grad.addColorStop(1, lookupColor(lut, uB));

          ctx.strokeStyle = grad;
          ctx.stroke();
        }
      }
    };

    const renderFrame = (timeSec: number) => {
      if (width <= 0 || height <= 0) return;

      // Clear only the previous frame's active bounding box
      if (hasDirtyRect) {
        ctx.clearRect(dirtyX, dirtyY, dirtyW, dirtyH);
      } else {
        ctx.clearRect(0, 0, width, height);
      }

      frameMinX = width;
      frameMinY = height;
      frameMaxX = 0;
      frameMaxY = 0;

      const scale = Math.max(0.65, logoSize / 540);
      sampleContourPoint(progress, logoSize, pad, ptHead);

      // Additive internal compositing makes electric violet & white glow
      // vibrantly without requiring CSS mix-blend-mode readback on the canvas.
      ctx.globalCompositeOperation = "lighter";

      // 1. Oscilloscope-style Phosphor Edge Wake + seamless hot comet tail
      if (!staticRender) {
        const headDist = progress;
        const wakeStart = headDist - WAKE_ARC_FRACTION;
        const tailStart = headDist - TAIL_ARC_FRACTION;

        // Lingering electric-violet phosphor persistence along recently traced edges
        drawSeamlessTailLayer(wakeStart, headDist, 5.2 * scale, PHOSPHOR_WAKE_HALO_LUT, true);
        drawSeamlessTailLayer(wakeStart, headDist, 1.55 * scale, PHOSPHOR_WAKE_TRACE_LUT, false);

        // Blazing hot comet tail cooling seamlessly into the phosphor wake
        drawSeamlessTailLayer(tailStart, headDist, 8.2 * scale, HALO_TAIL_LUT, false);
        drawSeamlessTailLayer(
          tailStart + TAIL_ARC_FRACTION * 0.08,
          headDist,
          4.0 * scale,
          MID_TAIL_LUT,
          false
        );
        drawSeamlessTailLayer(
          tailStart + TAIL_ARC_FRACTION * 0.2,
          headDist,
          2.0 * scale,
          CORE_TAIL_LUT,
          false
        );

        // Lingering pinpoint phosphor embers at recently struck sharp peaks
        const peaks = CONTOUR.sharpPeaks;
        for (let p = 0; p < peaks.length; p++) {
          const charge = peakPhosphor[p];
          if (charge <= 0.025) continue;
          const px = pad + peaks[p].x * logoSize;
          const py = pad + peaks[p].y * logoSize;
          const emberSize = scale * (14 + charge * 11);
          const halfEmber = emberSize * 0.5;
          ctx.globalAlpha = Math.min(0.62, charge * 0.58);
          ctx.drawImage(haloSprite, px - halfEmber, py - halfEmber, emberSize, emberSize);
          expandBounds(px - halfEmber, py - halfEmber);
          expandBounds(px + halfEmber, py + halfEmber);
        }
      }

      // 2. Pure white & electric-violet star head via GPU bilinear sprites (2 drawImage calls)
      const pulse = staticRender ? 0.5 : 0.5 + 0.5 * Math.sin(timeSec * 3.6);
      const flare = staticRender ? 0.25 : smoothedFlare;

      const outerHalo = scale * 72 * (1 + flare * 0.36) * (0.96 + pulse * 0.07);
      const starSize = scale * 64 * (1 + flare * 0.44) * (0.96 + pulse * 0.08);
      const maxSpriteHalf = Math.max(outerHalo, starSize) * 0.5;

      ctx.globalAlpha = Math.min(1, 0.88 + flare * 0.12);
      ctx.drawImage(
        haloSprite,
        ptHead[0] - outerHalo * 0.5,
        ptHead[1] - outerHalo * 0.5,
        outerHalo,
        outerHalo
      );

      ctx.globalAlpha = 1;
      ctx.drawImage(
        starSprite,
        ptHead[0] - starSize * 0.5,
        ptHead[1] - starSize * 0.5,
        starSize,
        starSize
      );

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      expandBounds(ptHead[0] - maxSpriteHalf, ptHead[1] - maxSpriteHalf);
      expandBounds(ptHead[0] + maxSpriteHalf, ptHead[1] + maxSpriteHalf);

      const margin = Math.ceil(12 * scale) + 6;
      const x0 = Math.max(0, Math.floor(frameMinX - margin));
      const y0 = Math.max(0, Math.floor(frameMinY - margin));
      const x1 = Math.min(width, Math.ceil(frameMaxX + margin));
      const y1 = Math.min(height, Math.ceil(frameMaxY + margin));
      dirtyX = x0;
      dirtyY = y0;
      dirtyW = Math.max(0, x1 - x0);
      dirtyH = Math.max(0, y1 - y0);
      hasDirtyRect = dirtyW > 0 && dirtyH > 0;
    };

    const resize = () => {
      const nextW = Math.round(canvas.clientWidth);
      const nextH = Math.round(canvas.clientHeight);
      if (nextW <= 0 || nextH <= 0) return;
      if (nextW === width && nextH === height) return;

      width = nextW;
      height = nextH;
      logoSize = width / CANVAS_SCALE;
      pad = logoSize * BLEED_FRAC;

      const desiredDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const maxDim = Math.max(width, height);
      scaleRatio = Math.min(desiredDpr, MAX_BACKING_PX / maxDim);

      canvas.width = Math.max(1, Math.round(width * scaleRatio));
      canvas.height = Math.max(1, Math.round(height * scaleRatio));
      ctx.setTransform(scaleRatio, 0, 0, scaleRatio, 0, 0);
      hasDirtyRect = false;
      renderFrame(0);
    };

    // Unthrottled native VSync on ALL viewport widths (desktop, tablet, mobile, preview panes)
    const tick = (now: number) => {
      if (!isVisible || staticRender) {
        rafId = null;
        return;
      }

      const rawDt = lastTimestamp ? (now - lastTimestamp) * 0.001 : 0.01667;
      // Smoothly bound dt to prevent large visual jumps after tab switches or scroll pauses
      const dt = Math.min(0.034, Math.max(0.001, rawDt));
      lastTimestamp = now;

      const prevProgress = progress;
      const speedMult = sampleLut(CONTOUR.speedLut, progress);
      const step = (dt * speedMult) / LAP_DURATION_SEC;
      progress = (progress + step) % 1;

      // Charge sharp peak phosphor embers when traversed and decay smoothly
      const peakDecay = Math.exp(-dt * 1.85);
      const peaks = CONTOUR.sharpPeaks;
      for (let p = 0; p < peaks.length; p++) {
        let charge = peakPhosphor[p] * peakDecay;
        const ps = peaks[p].s;
        const crossed =
          prevProgress <= progress
            ? ps >= prevProgress && ps <= progress
            : ps >= prevProgress || ps <= progress;
        if (crossed) {
          charge = Math.max(charge, peaks[p].weight);
        }
        peakPhosphor[p] = charge > 0.01 ? charge : 0;
      }

      const targetFlare = sampleLut(CONTOUR.peakLut, progress);
      const rate = targetFlare > smoothedFlare ? 11.0 : 5.5;
      smoothedFlare += (targetFlare - smoothedFlare) * (1 - Math.exp(-dt * rate));

      renderFrame(now * 0.001);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (staticRender || !isVisible || rafId !== null) return;
      lastTimestamp = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isVisible && !staticRender) {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const nextVisible = Boolean(entries[0]?.isIntersecting);
        if (nextVisible === isVisible) return;
        isVisible = nextVisible;
        if (isVisible) {
          if (staticRender) {
            renderFrame(0);
          } else {
            startLoop();
          }
        } else {
          stopLoop();
        }
      },
      { rootMargin: "160px 0px" }
    );

    const observeTarget = canvas.closest("section") ?? canvas;
    intersectionObserver.observe(observeTarget);

    return () => {
      stopLoop();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, [motionPaused, lowDataMode]);

  if (lowDataMode) return null;

  return (
    <>
      <svg
        className="project-seal-guide"
        viewBox="0 0 256 256"
        fill="none"
        aria-hidden="true"
      >
        <path
          d={MJ_GUIDE_PATH_D}
          stroke="rgba(186, 168, 255, 0.22)"
          strokeWidth="0.72"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      <canvas
        ref={canvasRef}
        className="project-seal-comet"
        aria-hidden="true"
      />
    </>
  );
});
