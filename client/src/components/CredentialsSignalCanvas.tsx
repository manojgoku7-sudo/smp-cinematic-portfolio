import { memo, useEffect, useRef } from "react";

interface CredentialsSignalCanvasProps {
  motionPaused?: boolean;
  lowDataMode?: boolean;
}

const STRAND_COUNT_DESKTOP = 24;
const STRAND_COUNT_MOBILE = 14;
const TWO_PI = Math.PI * 2;

/**
 * Architectural Silk Signal Wavefield for Section 05 ("Signals of momentum.").
 * Optimized for ultra-low CPU/GPU overhead:
 * - Lazy IntersectionObserver startup (never runs offscreen during initial load)
 * - Cached gradients, static rgb palette strings + globalAlpha (zero per-frame string GC)
 * - Precomputed per-column Float32Array geometry & trig tables
 * - Scroll-invalidated cached section bounding rect (zero layout thrash on pointermove)
 * - Frame-rate cap (60fps desktop even on 120Hz+ panels, 30fps mobile)
 */
export const CredentialsSignalCanvas = memo(function CredentialsSignalCanvas({
  motionPaused = false,
  lowDataMode = false,
}: CredentialsSignalCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const motionPausedRef = useRef(motionPaused);
  const syncLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    motionPausedRef.current = motionPaused;
    syncLoopRef.current?.();
  }, [motionPaused]);

  useEffect(() => {
    if (lowDataMode) return;
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const isMidrange = document.documentElement.classList.contains("is-midrange-device");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isMobile = false;
    let rafId = 0;
    let isVisible = false;
    let hasPaintedInitial = false;
    let isDisposed = false;
    let simTime = 1.4;
    let lastTimestamp = 0;

    // Smoothly damped normalized pointer state (0..1 across section width)
    let targetPointerX = 0.5;
    let targetPointerStrength = 0;
    let pointerX = 0.5;
    let pointerStrength = 0;

    // Cached section rect for zero-layout-thrash pointermove tracking
    let cachedRectLeft = 0;
    let cachedRectWidth = 0;
    let rectDirty = true;

    // Cached static resources rebuilt only on resize
    let veilGrad: CanvasGradient | null = null;
    let strandCount = STRAND_COUNT_DESKTOP;
    let carrierIdxA = 11;
    let carrierIdxB = 12;
    let cols = 0;
    let colX = new Float32Array(0);
    let colNx = new Float32Array(0);
    let colEnvScale = new Float32Array(0);
    let colBaseline = new Float32Array(0);
    let colWave3 = new Float32Array(0);
    let colCursorGauss = new Float32Array(0);

    let strandU = new Float32Array(0);
    let strandFold = new Float32Array(0);
    let strandCenterWeight = new Float32Array(0);
    let strandBaseAlpha = new Float32Array(0);
    let strandLineWidth = new Float32Array(0);
    let strandColor: string[] = [];

    const shouldAnimate = () =>
      !isDisposed &&
      isVisible &&
      !document.hidden &&
      !motionPausedRef.current &&
      !reduceMotionQuery.matches &&
      !isMidrange;

    const rebuildStaticCaches = () => {
      isMobile = width < 768;
      strandCount = isMobile ? STRAND_COUNT_MOBILE : STRAND_COUNT_DESKTOP;
      carrierIdxB = Math.floor(strandCount / 2);
      carrierIdxA = carrierIdxB - 1;

      const stepX = isMobile ? 16 : 12;
      cols = Math.ceil(width / stepX) + 1;

      colX = new Float32Array(cols + 1);
      colNx = new Float32Array(cols + 1);
      colEnvScale = new Float32Array(cols + 1);
      colBaseline = new Float32Array(cols + 1);
      colWave3 = new Float32Array(cols + 1);
      colCursorGauss = new Float32Array(cols + 1);

      for (let c = 0; c <= cols; c++) {
        const x = c * stepX < width ? c * stepX : width;
        const nx = x / width;
        colX[c] = x;
        colNx[c] = nx;
        colEnvScale[c] = 0.42 + 0.58 * Math.sin(nx * Math.PI);
        colBaseline[c] = height * (0.56 - nx * 0.25);
      }

      strandU = new Float32Array(strandCount);
      strandFold = new Float32Array(strandCount);
      strandCenterWeight = new Float32Array(strandCount);
      strandBaseAlpha = new Float32Array(strandCount);
      strandLineWidth = new Float32Array(strandCount);
      strandColor = new Array<string>(strandCount);

      for (let s = 0; s < strandCount; s++) {
        const u = strandCount > 1 ? s / (strandCount - 1) : 0.5;
        const fold = (u - 0.5) * 2;
        const centerWeight = 1 - Math.abs(fold);
        strandU[s] = u;
        strandFold[s] = fold;
        strandCenterWeight[s] = centerWeight;
        strandBaseAlpha[s] = 0.055 + centerWeight * centerWeight * 0.21;
        strandLineWidth[s] = 0.65 + centerWeight * 0.42;
        const r = Math.round(126 + centerWeight * 98);
        const g = Math.round(78 + centerWeight * 124);
        const b = Math.round(244 + centerWeight * 11);
        strandColor[s] = `rgb(${r},${g},${b})`;
      }

      const grad = ctx.createLinearGradient(0, height * 0.14, 0, height * 0.92);
      grad.addColorStop(0, "rgba(167, 139, 250, 0.085)");
      grad.addColorStop(0.42, "rgba(124, 58, 237, 0.045)");
      grad.addColorStop(0.82, "rgba(76, 29, 149, 0.015)");
      grad.addColorStop(1, "rgba(13, 11, 21, 0)");
      veilGrad = grad;
    };

    const drawFrame = (t: number) => {
      if (width <= 1 || height <= 1 || !veilGrad) return;

      ctx.clearRect(0, 0, width, height);

      const hWave1 = height * 0.095;
      const hWave2 = height * 0.042;
      const hWave3 = height * 0.036;
      const hRibbon = height * (isMobile ? 0.125 : 0.155);
      const tW1 = t * 0.52;
      const tW2 = t * 0.31;
      const tW3 = t * 0.22;
      const tTwist = t * 0.38;
      const hasPointer = pointerStrength > 0.004;

      // Precompute column-shared wave3 & cursor Gaussian once per frame (24x fewer Math calls)
      for (let c = 0; c <= cols; c++) {
        const nx = colNx[c];
        colWave3[c] = Math.sin(nx * 1.55 - tW3) * hWave3;
        if (hasPointer) {
          const dx = nx - pointerX;
          colCursorGauss[c] = pointerStrength * Math.exp(-(dx * dx) / 0.024);
        } else {
          colCursorGauss[c] = 0;
        }
      }

      // 1. Soft atmospheric silk veil under the central ribbon spine
      ctx.globalAlpha = 1;
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const nx = colNx[c];
        const envVeil = 0.45 + 0.55 * ((colEnvScale[c] - 0.42) / 0.58);
        const spineWave =
          Math.sin(nx * 3.0 - tW1) * hWave1 +
          Math.cos(nx * 5.2 + tW2) * hWave2 +
          colWave3[c];
        const lift = hasPointer ? colCursorGauss[c] * -22 : 0;
        const y = colBaseline[c] + spineWave * envVeil + lift;

        if (c === 0) ctx.moveTo(colX[c], y);
        else ctx.lineTo(colX[c], y);
      }
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fillStyle = veilGrad;
      ctx.fill();

      // 2. Traveling highlight crest gradient (created once per frame, shared by both carrier strands)
      const crestPhase = ((t * 0.115) % 1.45) - 0.225;
      const carrierGrad = ctx.createLinearGradient(0, 0, width, 0);
      const c0 = Math.max(0, Math.min(1, crestPhase - 0.18));
      const c1 = Math.max(0, Math.min(1, crestPhase));
      const c2 = Math.max(0, Math.min(1, crestPhase + 0.18));

      carrierGrad.addColorStop(0, "rgba(139, 92, 246, 0.04)");
      if (c0 > 0.01 && c0 < 0.99) carrierGrad.addColorStop(c0, "rgba(167, 139, 250, 0.22)");
      if (c1 > 0.01 && c1 < 0.99) carrierGrad.addColorStop(c1, "rgba(245, 243, 255, 0.72)");
      if (c2 > 0.01 && c2 < 0.99) carrierGrad.addColorStop(c2, "rgba(167, 139, 250, 0.2)");
      carrierGrad.addColorStop(1, "rgba(139, 92, 246, 0.04)");

      // 3. Multi-strand 3D-folded silk ribbon
      for (let s = 0; s < strandCount; s++) {
        const u = strandU[s];
        const fold = strandFold[s];
        const centerWeight = strandCenterWeight[s];
        const isCarrier = s === carrierIdxA || s === carrierIdxB;

        const uTwistOffset = u * 0.42 - tTwist;
        const uW1Offset = u * 0.95 - tW1;
        const uW2Offset = tW2 - u * 1.45;
        const foldRibbon = fold * hRibbon;
        const cursorFactor = -24 * (0.35 + 0.65 * centerWeight) - fold * 13;

        ctx.beginPath();
        for (let c = 0; c <= cols; c++) {
          const nx = colNx[c];
          const ribbonTerm = Math.sin(nx * 4.35 + uTwistOffset) * foldRibbon;
          const primaryWave =
            Math.sin(nx * 3.0 + uW1Offset) * hWave1 +
            Math.cos(nx * 5.2 + uW2Offset) * hWave2 +
            colWave3[c];

          const y =
            colBaseline[c] +
            (primaryWave + ribbonTerm) * colEnvScale[c] +
            (hasPointer ? colCursorGauss[c] * cursorFactor : 0);

          if (c === 0) ctx.moveTo(colX[c], y);
          else ctx.lineTo(colX[c], y);
        }

        if (isCarrier) {
          ctx.globalAlpha = 1;
          ctx.strokeStyle = carrierGrad;
          ctx.lineWidth = 1.25;
        } else {
          ctx.globalAlpha = strandBaseAlpha[s] + (hasPointer ? pointerStrength * 0.04 * centerWeight : 0);
          ctx.strokeStyle = strandColor[s];
          ctx.lineWidth = strandLineWidth[s];
        }

        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.round(rect.width));
      const nextHeight = Math.max(1, Math.round(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, nextWidth < 768 ? 1.25 : 1.5);
      rectDirty = true;

      if (nextWidth === width && nextHeight === height && nextDpr === dpr && veilGrad) {
        return;
      }

      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      rebuildStaticCaches();
      if (isVisible || !hasPaintedInitial) {
        drawFrame(simTime);
        hasPaintedInitial = true;
      }
    };

    const tick = (now: number) => {
      if (!shouldAnimate()) {
        rafId = 0;
        lastTimestamp = 0;
        return;
      }

      // Cap frame rate: ~60fps on desktop (saves 2x+ on 120Hz/144Hz), ~30fps on mobile
      const minIntervalMs = isMobile ? 32 : 15.5;
      if (lastTimestamp > 0 && now - lastTimestamp < minIntervalMs) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dt =
        lastTimestamp > 0
          ? Math.min(0.05, Math.max(0.008, (now - lastTimestamp) / 1000))
          : 0.016;
      lastTimestamp = now;
      simTime = (simTime + dt) % (TWO_PI * 1000);

      // Smooth damped pointer interpolation (skip work when completely settled at rest)
      if (targetPointerStrength > 0 || pointerStrength > 0.002) {
        const lerp = 1 - Math.exp(-6.5 * dt);
        pointerX += (targetPointerX - pointerX) * lerp;
        pointerStrength += (targetPointerStrength - pointerStrength) * lerp;
        if (targetPointerStrength === 0 && pointerStrength <= 0.002) {
          pointerStrength = 0;
        }
      }

      drawFrame(simTime);
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (shouldAnimate()) {
        if (!rafId) {
          lastTimestamp = 0;
          rafId = window.requestAnimationFrame(tick);
        }
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        lastTimestamp = 0;
      }
    };
    syncLoopRef.current = syncLoop;

    const sectionEl = wrapper.closest("section");
    const onScroll = () => {
      rectDirty = true;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!sectionEl || !finePointerQuery.matches) return;
      if (rectDirty) {
        const rect = sectionEl.getBoundingClientRect();
        cachedRectLeft = rect.left;
        cachedRectWidth = rect.width;
        rectDirty = false;
      }
      if (cachedRectWidth <= 0) return;
      targetPointerX = Math.max(0, Math.min(1, (e.clientX - cachedRectLeft) / cachedRectWidth));
      targetPointerStrength = 1;
    };
    const onPointerLeave = () => {
      targetPointerStrength = 0;
    };

    if (sectionEl && finePointerQuery.matches) {
      sectionEl.addEventListener("pointermove", onPointerMove, { passive: true });
      sectionEl.addEventListener("pointerleave", onPointerLeave, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrapper);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          const nextVisible = entry.isIntersecting;
          if (nextVisible !== isVisible) {
            isVisible = nextVisible;
            if (isVisible && width > 1 && !hasPaintedInitial) {
              drawFrame(simTime);
              hasPaintedInitial = true;
            }
            syncLoop();
          }
        }
      },
      { rootMargin: "140px 0px", threshold: 0.01 }
    );
    intersectionObserver.observe(wrapper);

    const onVisibilityChange = () => syncLoop();
    const onReduceMotionChange = () => {
      if (width > 1) drawFrame(simTime);
      syncLoop();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    reduceMotionQuery.addEventListener?.("change", onReduceMotionChange);

    resize();

    return () => {
      isDisposed = true;
      syncLoopRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reduceMotionQuery.removeEventListener?.("change", onReduceMotionChange);
      window.removeEventListener("scroll", onScroll);
      if (sectionEl) {
        sectionEl.removeEventListener("pointermove", onPointerMove);
        sectionEl.removeEventListener("pointerleave", onPointerLeave);
      }
    };
  }, [lowDataMode]);

  if (lowDataMode) return null;

  return (
    <div
      ref={wrapperRef}
      className="credentials-signal-backdrop"
      aria-hidden="true"
    >
      <div className="credentials-studio-grid" />
      <canvas ref={canvasRef} className="credentials-signal-canvas" />
    </div>
  );
});
