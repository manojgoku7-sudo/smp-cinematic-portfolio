import { memo, useEffect, useRef } from "react";

interface CollectionFieldCanvasProps {
  motionPaused?: boolean;
  lowDataMode?: boolean;
}

const TWO_PI = Math.PI * 2;

/**
 * 3D Perspective Undulating Field Mesh for Section 03.5 ("More signals in the field.").
 * Optimized for ultra-low CPU/GPU overhead:
 * - Lazy IntersectionObserver startup (never runs offscreen during initial load)
 * - Cached horizon mist gradient with tight bounding-box fillRect
 * - Precomputed column/row coordinates, fade LUTs, and static rgb stroke palette (zero string GC)
 * - Skips cursor Gaussian Math.exp across all vertices when pointer is idle
 * - Scroll-invalidated cached section bounding rect (zero layout thrash on pointermove)
 * - Frame-rate cap (60fps desktop even on 120Hz+ panels, 30fps mobile)
 */
export const CollectionFieldCanvas = memo(function CollectionFieldCanvas({
  motionPaused = false,
  lowDataMode = false,
}: CollectionFieldCanvasProps) {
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
    let simTime = 2.4;
    let lastTimestamp = 0;

    // Smoothly damped normalized pointer state (0..1 across section)
    let targetPx = 0.62;
    let targetPy = 0.36;
    let targetStrength = 0;
    let pointerNx = 0.62;
    let pointerNy = 0.36;
    let pointerStrength = 0;

    // Cached section rect for zero-layout-thrash pointermove tracking
    let cachedRectLeft = 0;
    let cachedRectTop = 0;
    let cachedRectWidth = 0;
    let cachedRectHeight = 0;
    let rectDirty = true;

    // Zero-allocation reusable vertex buffers & static grid LUTs
    let cols = 34;
    let rows = 16;
    let highlightRowA = 7;
    let highlightRowB = 9;
    let projX = new Float32Array(0);
    let projY = new Float32Array(0);
    let elev = new Float32Array(0);
    let depthNorm = new Float32Array(0);

    let colU = new Float32Array(0);
    let colWx = new Float32Array(0);
    let colEdgeFade = new Float32Array(0);
    let colAlpha = new Float32Array(0);

    let rowV = new Float32Array(0);
    let rowWz = new Float32Array(0);
    let rowDepthFade = new Float32Array(0);
    let rowAlpha = new Float32Array(0);
    let rowLineWidth = new Float32Array(0);
    let rowColor: string[] = [];

    // Cached static mist gradient & bounds
    let mistGrad: CanvasGradient | null = null;
    let mistBoxX = 0;
    let mistBoxY = 0;
    let mistBoxSize = 0;

    const shouldAnimate = () =>
      !isDisposed &&
      isVisible &&
      !document.hidden &&
      !motionPausedRef.current &&
      !reduceMotionQuery.matches &&
      !isMidrange;

    const rebuildStaticCaches = () => {
      isMobile = width < 768;
      cols = isMobile ? 22 : 34;
      rows = isMobile ? 12 : 16;
      highlightRowA = Math.floor(rows * 0.44);
      highlightRowB = Math.floor(rows * 0.62);

      const total = (rows + 1) * (cols + 1);
      projX = new Float32Array(total);
      projY = new Float32Array(total);
      elev = new Float32Array(total);
      depthNorm = new Float32Array(total);

      const worldW = isMobile ? width * 1.35 : Math.min(width * 1.18, 1680);
      const worldD = isMobile ? 540 : 760;

      colU = new Float32Array(cols + 1);
      colWx = new Float32Array(cols + 1);
      colEdgeFade = new Float32Array(cols + 1);
      colAlpha = new Float32Array(cols + 1);

      for (let c = 0; c <= cols; c++) {
        const uNorm = c / cols;
        const u = uNorm - 0.5;
        const edgeFade = Math.sin(uNorm * Math.PI);
        colU[c] = u;
        colWx[c] = u * worldW;
        colEdgeFade[c] = edgeFade;
        colAlpha[c] = 0.032 + edgeFade * 0.068;
      }

      rowV = new Float32Array(rows + 1);
      rowWz = new Float32Array(rows + 1);
      rowDepthFade = new Float32Array(rows + 1);
      rowAlpha = new Float32Array(rows + 1);
      rowLineWidth = new Float32Array(rows + 1);
      rowColor = new Array<string>(rows + 1);

      for (let r = 0; r <= rows; r++) {
        const vNorm = r / rows;
        const v = vNorm - 0.5;
        const depthFade = Math.sin(vNorm * Math.PI);
        const frontBias = 0.35 + 0.65 * vNorm;
        rowV[r] = v;
        rowWz[r] = v * worldD;
        rowDepthFade[r] = depthFade;
        rowAlpha[r] = 0.045 + depthFade * frontBias * 0.19;
        rowLineWidth[r] = 0.65 + frontBias * 0.35;
        const red = Math.round(132 + frontBias * 92);
        const green = Math.round(92 + frontBias * 116);
        const blue = Math.round(244 + frontBias * 11);
        rowColor[r] = `rgb(${red},${green},${blue})`;
      }

      const originX = width * (isMobile ? 0.54 : 0.63);
      const originY = height * (isMobile ? 0.34 : 0.37);
      const mistCx = originX + width * 0.04;
      const mistCy = originY;
      const mistR = Math.min(width * 0.44, height * 0.42);

      const mist = ctx.createRadialGradient(
        originX + width * 0.06,
        originY - height * 0.02,
        mistR * 0.06,
        mistCx,
        mistCy,
        mistR
      );
      mist.addColorStop(0, "rgba(139, 92, 246, 0.11)");
      mist.addColorStop(0.42, "rgba(99, 102, 241, 0.045)");
      mist.addColorStop(0.78, "rgba(45, 212, 191, 0.015)");
      mist.addColorStop(1, "rgba(10, 9, 17, 0)");

      mistGrad = mist;
      mistBoxX = mistCx - mistR;
      mistBoxY = mistCy - mistR;
      mistBoxSize = mistR * 2;
    };

    const drawFrame = (t: number) => {
      if (width <= 1 || height <= 1 || !mistGrad) return;

      ctx.clearRect(0, 0, width, height);

      const hasPointer = pointerStrength > 0.004;

      // Subtle camera yaw/pitch reacting gently to cursor
      const yaw = -0.34 + (hasPointer ? (pointerNx - 0.5) * pointerStrength * 0.08 : 0);
      const pitch = 0.64 + (hasPointer ? (pointerNy - 0.5) * pointerStrength * 0.05 : 0);
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      const fov = isMobile ? 640 : 880;
      const worldD = isMobile ? 540 : 760;
      const depthInv = 1 / (worldD * 1.15);
      const heightAmp = isMobile ? 48 : 74;
      const zOffset = isMobile ? 460 : 580;

      const originX = width * (isMobile ? 0.54 : 0.63);
      const originY = height * (isMobile ? 0.34 : 0.37);

      // 1. Cached radial horizon mist filled only across its tight circular bounding box
      ctx.globalAlpha = 1;
      ctx.fillStyle = mistGrad;
      ctx.fillRect(mistBoxX, mistBoxY, mistBoxSize, mistBoxSize);

      // Cursor mapped to normalized grid space (-0.5..0.5)
      const cursorGridU = (pointerNx - 0.52) * 1.15;
      const cursorGridV = (pointerNy - 0.36) * 1.35;

      const t1 = t * 0.48;
      const t1v = t * 0.31;
      const t2 = t * 0.36;
      const t3 = t * 0.24;
      const stride = cols + 1;

      // Precompute projected 2D vertices, depth, and normalized elevation for all grid intersections
      for (let r = 0; r <= rows; r++) {
        const v = rowV[r];
        const wz = rowWz[r];
        const cosV = Math.cos(v * 3.8 + t1v);
        const vPhase1 = v * 1.4 - t1;
        const vPhase2 = -v * 3.1 - t2;
        const vPhase3 = v * 4.4 + t3;
        const wzSinY = wz * sinY;
        const wzCosY = wz * cosY;
        const dvSq7 = hasPointer ? (v - cursorGridV) * (v - cursorGridV) * 7 : 0;
        const rowOffset = r * stride;

        for (let c = 0; c <= cols; c++) {
          const u = colU[c];
          const wx = colWx[c];

          const w1 = Math.sin(u * 5.2 + vPhase1) * cosV;
          const w2 = Math.sin(u * 3.4 + vPhase2) * 0.52;
          const w3 = Math.cos(u * 7.8 + vPhase3) * 0.22;

          let hNorm = (w1 + w2 + w3) * 0.56;
          if (hasPointer) {
            const du = u - cursorGridU;
            hNorm += pointerStrength * Math.exp(-(du * du * 9 + dvSq7)) * 0.85;
          }

          const wy = -hNorm * heightAmp;

          // Rotate around Y (yaw) then X (pitch)
          const rx = wx * cosY - wzSinY;
          const rz1 = wx * sinY + wzCosY;

          const ry = wy * cosP - rz1 * sinP;
          const rz = wy * sinP + rz1 * cosP + zOffset;

          const denom = fov + rz;
          const scale = fov / (denom > 140 ? denom : 140);
          const idx = rowOffset + c;

          projX[idx] = originX + rx * scale;
          projY[idx] = originY + ry * scale;
          elev[idx] = hNorm;
          const dn = 1 - (rz - 180) * depthInv;
          depthNorm[idx] = dn < 0 ? 0 : dn > 1 ? 1 : dn;
        }
      }

      // Traveling specular wave across longitudinal highlight rows
      const sweepPhase = ((t * 0.14) % 1.45) - 0.22;
      const c0 = Math.max(0, Math.min(1, sweepPhase - 0.18));
      const c1 = Math.max(0, Math.min(1, sweepPhase));
      const c2 = Math.max(0, Math.min(1, sweepPhase + 0.18));

      // 2. Transverse depth lines (static strokeStyle + globalAlpha -> zero string allocations)
      ctx.strokeStyle = "rgb(167,139,250)";
      ctx.lineWidth = 0.65;
      for (let c = 0; c <= cols; c++) {
        if (colEdgeFade[c] < 0.04) continue;

        ctx.beginPath();
        for (let r = 0; r <= rows; r++) {
          const idx = r * stride + c;
          if (r === 0) ctx.moveTo(projX[idx], projY[idx]);
          else ctx.lineTo(projX[idx], projY[idx]);
        }

        ctx.globalAlpha = colAlpha[c];
        ctx.stroke();
      }

      // 3. Longitudinal undulating ribbons
      for (let r = 0; r <= rows; r++) {
        const rowOffset = r * stride;
        const isHighlightRow = r === highlightRowA || r === highlightRowB;

        ctx.beginPath();
        for (let c = 0; c <= cols; c++) {
          const idx = rowOffset + c;
          if (c === 0) ctx.moveTo(projX[idx], projY[idx]);
          else ctx.lineTo(projX[idx], projY[idx]);
        }

        if (isHighlightRow) {
          const endIdx = rowOffset + cols;
          const grad = ctx.createLinearGradient(
            projX[rowOffset],
            projY[rowOffset],
            projX[endIdx],
            projY[endIdx]
          );

          grad.addColorStop(0, "rgba(139, 92, 246, 0.04)");
          if (c0 > 0.01 && c0 < 0.99) grad.addColorStop(c0, "rgba(196, 181, 253, 0.24)");
          if (c1 > 0.01 && c1 < 0.99) grad.addColorStop(c1, "rgba(245, 243, 255, 0.72)");
          if (c2 > 0.01 && c2 < 0.99) grad.addColorStop(c2, "rgba(196, 181, 253, 0.22)");
          grad.addColorStop(1, "rgba(139, 92, 246, 0.04)");

          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.12;
        } else {
          ctx.globalAlpha = rowAlpha[r];
          ctx.strokeStyle = rowColor[r];
          ctx.lineWidth = rowLineWidth[r];
        }

        ctx.stroke();
      }

      // 4. Delicate luminous crest intersections ("signals in the field") — zero string GC
      for (let r = 2; r <= rows - 2; r += 2) {
        const vFade = rowDepthFade[r];
        const rowOffset = r * stride;
        for (let c = 3; c <= cols - 3; c += 3) {
          const idx = rowOffset + c;
          const h = elev[idx];
          if (h < 0.42) continue;

          const intensity =
            Math.min(1, (h - 0.42) * 1.35) *
            vFade *
            colEdgeFade[c] *
            (0.45 + 0.55 * depthNorm[idx]);
          if (intensity < 0.08) continue;

          const px = projX[idx];
          const py = projY[idx];
          const dotR = 1.2 + intensity * 1.1;

          ctx.fillStyle = "#c4b5fd";
          ctx.globalAlpha = intensity * 0.28;
          ctx.beginPath();
          ctx.arc(px, py, dotR * 3.2, 0, TWO_PI);
          ctx.fill();

          ctx.fillStyle = "#f5f3ff";
          ctx.globalAlpha = intensity * 0.82;
          ctx.beginPath();
          ctx.arc(px, py, dotR, 0, TWO_PI);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.round(rect.width));
      const nextHeight = Math.max(1, Math.round(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, nextWidth < 768 ? 1.25 : 1.5);
      rectDirty = true;

      if (nextWidth === width && nextHeight === height && nextDpr === dpr && mistGrad) {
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

      // Cap frame rate: ~60fps desktop (saves 2x+ on 120Hz/144Hz), ~30fps mobile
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

      if (targetStrength > 0 || pointerStrength > 0.002) {
        const lerp = 1 - Math.exp(-5.5 * dt);
        pointerNx += (targetPx - pointerNx) * lerp;
        pointerNy += (targetPy - pointerNy) * lerp;
        pointerStrength += (targetStrength - pointerStrength) * lerp;
        if (targetStrength === 0 && pointerStrength <= 0.002) {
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
        cachedRectTop = rect.top;
        cachedRectWidth = rect.width;
        cachedRectHeight = rect.height;
        rectDirty = false;
      }
      if (cachedRectWidth <= 0 || cachedRectHeight <= 0) return;
      targetPx = Math.max(0, Math.min(1, (e.clientX - cachedRectLeft) / cachedRectWidth));
      targetPy = Math.max(0, Math.min(1, (e.clientY - cachedRectTop) / cachedRectHeight));
      targetStrength = 1;
    };
    const onPointerLeave = () => {
      targetStrength = 0;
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
      className="collection-field-backdrop"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="collection-field-canvas" />
    </div>
  );
});
