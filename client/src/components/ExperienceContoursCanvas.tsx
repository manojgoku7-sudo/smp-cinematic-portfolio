import { memo, useEffect, useRef } from "react";

interface ExperienceContoursCanvasProps {
  motionPaused?: boolean;
  lowDataMode?: boolean;
}

const CONTOUR_COUNT_DESKTOP = 22;
const CONTOUR_COUNT_MOBILE = 13;
const TWO_PI = Math.PI * 2;

/**
 * Sculptural 3D Topographic Contour Field for Section 04 ("Learning in the work.").
 * Optimized for ultra-low CPU/GPU overhead:
 * - Lazy IntersectionObserver startup (never runs offscreen during initial load)
 * - Precomputed segment trig LUTs (cosTheta, sinTheta, 2θ, 3θ, 5θ) & per-ring palette strings
 * - Cached peak radial gradient with tight bounding-box fillRect (cuts GPU fill-rate)
 * - Scroll-invalidated cached section bounding rect (zero layout thrash on pointermove)
 * - Frame-rate cap (60fps desktop even on 120Hz+ panels, 30fps mobile)
 */
export const ExperienceContoursCanvas = memo(function ExperienceContoursCanvas({
  motionPaused = false,
  lowDataMode = false,
}: ExperienceContoursCanvasProps) {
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
    let simTime = 2.1;
    let lastTimestamp = 0;

    // Smoothly damped normalized pointer state (-1..1 relative to section center)
    let targetTiltX = 0;
    let targetTiltY = 0;
    let targetStrength = 0;
    let tiltX = 0;
    let tiltY = 0;
    let pointerStrength = 0;

    // Cached section rect for zero-layout-thrash pointermove tracking
    let cachedRectLeft = 0;
    let cachedRectTop = 0;
    let cachedRectWidth = 0;
    let cachedRectHeight = 0;
    let rectDirty = true;

    // Cached geometry & LUTs rebuilt only on resize
    let ringCount = CONTOUR_COUNT_DESKTOP;
    let segments = 112;
    let carrierIdxA = 12;
    let carrierIdxB = 17;
    let cosTheta = new Float32Array(0);
    let sinTheta = new Float32Array(0);
    let theta2 = new Float32Array(0);
    let theta3 = new Float32Array(0);
    let theta5 = new Float32Array(0);

    let ringU = new Float32Array(0);
    let ringRadiusScale = new Float32Array(0);
    let ringSummitWeight = new Float32Array(0);
    let ringBaseAlpha = new Float32Array(0);
    let ringLineWidth = new Float32Array(0);
    let ringColor: string[] = [];

    // Cached radial glow (only rebuilt when tilt shifts noticeably or on resize)
    let cachedGlow: CanvasGradient | null = null;
    let cachedGlowX = 0;
    let cachedGlowY = 0;
    let cachedGlowR = 0;
    let lastGlowTiltX = 999;
    let lastGlowTiltY = 999;

    const shouldAnimate = () =>
      !isDisposed &&
      isVisible &&
      !document.hidden &&
      !motionPausedRef.current &&
      !reduceMotionQuery.matches &&
      !isMidrange;

    const rebuildStaticCaches = () => {
      isMobile = width < 768;
      ringCount = isMobile ? CONTOUR_COUNT_MOBILE : CONTOUR_COUNT_DESKTOP;
      segments = isMobile ? 76 : 112;
      carrierIdxA = Math.floor(ringCount * 0.58);
      carrierIdxB = Math.floor(ringCount * 0.78);

      cosTheta = new Float32Array(segments + 1);
      sinTheta = new Float32Array(segments + 1);
      theta2 = new Float32Array(segments + 1);
      theta3 = new Float32Array(segments + 1);
      theta5 = new Float32Array(segments + 1);

      for (let s = 0; s <= segments; s++) {
        const theta = (s / segments) * TWO_PI;
        cosTheta[s] = Math.cos(theta);
        sinTheta[s] = Math.sin(theta);
        theta2[s] = theta * 2;
        theta3[s] = theta * 3;
        theta5[s] = theta * 5;
      }

      ringU = new Float32Array(ringCount);
      ringRadiusScale = new Float32Array(ringCount);
      ringSummitWeight = new Float32Array(ringCount);
      ringBaseAlpha = new Float32Array(ringCount);
      ringLineWidth = new Float32Array(ringCount);
      ringColor = new Array<string>(ringCount);

      for (let i = 0; i < ringCount; i++) {
        const u = ringCount > 1 ? i / (ringCount - 1) : 1;
        const summitWeight = Math.pow(u, 1.35);
        ringU[i] = u;
        ringRadiusScale[i] = 1 - u * 0.84;
        ringSummitWeight[i] = summitWeight;
        ringBaseAlpha[i] = 0.055 + summitWeight * 0.22;
        ringLineWidth[i] = 0.65 + summitWeight * 0.4;
        const r = Math.round(122 + summitWeight * 108);
        const g = Math.round(80 + summitWeight * 130);
        const b = Math.round(244 + summitWeight * 11);
        ringColor[i] = `rgb(${r},${g},${b})`;
      }

      cachedGlow = null;
      lastGlowTiltX = 999;
      lastGlowTiltY = 999;
    };

    const drawFrame = (t: number) => {
      if (width <= 1 || height <= 1) return;

      ctx.clearRect(0, 0, width, height);

      // Anchor lower in the right stage so it frames the heading and flows behind the timeline & radar
      const baseCx = width * (isMobile ? 0.72 : 0.74) + tiltX * 18;
      const baseCy = height * (isMobile ? 0.56 : 0.58) + tiltY * 14;
      const maxRx = Math.min(width * (isMobile ? 0.56 : 0.43), 620);
      const maxRy = maxRx * (isMobile ? 0.52 : 0.44);

      // Gentle architectural tilt angle (~ -14 deg) + subtle pointer tilt
      const planeAngle = -0.22 + tiltX * 0.045;
      const cosA = Math.cos(planeAngle);
      const sinA = Math.sin(planeAngle);

      // 1. Cached volumetric elevation glow with tight bounding-box fillRect (zero seam, low fill-rate)
      const glowRadius = Math.min(maxRx * 0.72, baseCy * 0.85);
      if (
        !cachedGlow ||
        Math.abs(tiltX - lastGlowTiltX) > 0.004 ||
        Math.abs(tiltY - lastGlowTiltY) > 0.004
      ) {
        const peakGlow = ctx.createRadialGradient(
          baseCx,
          baseCy - maxRy * 0.08,
          glowRadius * 0.04,
          baseCx,
          baseCy,
          glowRadius
        );
        peakGlow.addColorStop(0, "rgba(167, 139, 250, 0.11)");
        peakGlow.addColorStop(0.4, "rgba(124, 58, 237, 0.045)");
        peakGlow.addColorStop(0.76, "rgba(76, 29, 149, 0.012)");
        peakGlow.addColorStop(1, "rgba(13, 11, 21, 0)");
        cachedGlow = peakGlow;
        cachedGlowX = baseCx;
        cachedGlowY = baseCy;
        cachedGlowR = glowRadius;
        lastGlowTiltX = tiltX;
        lastGlowTiltY = tiltY;
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = cachedGlow;
      ctx.fillRect(
        cachedGlowX - cachedGlowR,
        cachedGlowY - cachedGlowR,
        cachedGlowR * 2,
        cachedGlowR * 2
      );

      // Rotating specular highlight angle along the contour ridges
      const highlightAngle = t * 0.34;
      const hx = Math.cos(highlightAngle);
      const hy = Math.sin(highlightAngle);

      const elevScale = isMobile ? 42 : 74;
      const driftXScale = isMobile ? 12 : 24;
      const driftYScale = isMobile ? 6 : 11;
      const zWaveBase = isMobile ? 5 : 9;
      const tElev = t * 0.55;
      const tDriftX = t * 0.28;
      const tDriftY = t * 0.24;
      const tM2 = t * 0.36;
      const tM3 = t * 0.27;
      const tM5 = t * 0.21;
      const tZ = t * 0.48;
      const hasPointer = pointerStrength > 0.004;

      // 2. Render concentric 3D-elevated topographic contour rings (outer base -> inner summit)
      for (let i = 0; i < ringCount; i++) {
        const u = ringU[i];
        const radiusScale = ringRadiusScale[i];

        const elevationY =
          -u * u * elevScale -
          Math.sin(tElev - u * 2.1) * (3.5 + u * 5.5) -
          (hasPointer ? pointerStrength * u * 10 : 0);
        const driftX =
          Math.sin(u * 2.2 - tDriftX) * driftXScale * u + tiltX * u * 14;
        const driftY =
          Math.cos(u * 1.9 + tDriftY) * driftYScale * u + tiltY * u * 10;

        const rx = maxRx * radiusScale;
        const ry = maxRy * radiusScale * (0.94 + u * 0.12);
        const cx = baseCx + driftX;
        const cy = baseCy + driftY + elevationY;

        const a2 = 0.145 - u * 0.04;
        const a3 = 0.075 - u * 0.02;
        const a5 = 0.026 * (1 - u * 0.45);
        const o2 = u * 1.65 - tM2;
        const o3 = tM3 - u * 1.95;
        const o5 = u * 2.6 - tM5;
        const oz = u * 2.8 - tZ;
        const zAmp = zWaveBase * (0.35 + u * 0.65);

        ctx.beginPath();
        for (let s = 0; s <= segments; s++) {
          const morph =
            1 +
            Math.sin(theta2[s] + o2) * a2 +
            Math.cos(theta3[s] + o3) * a3 +
            Math.sin(theta5[s] + o5) * a5;

          const lx = cosTheta[s] * rx * morph;
          const ly = sinTheta[s] * ry * morph;
          const zWave = Math.sin(theta2[s] + oz) * zAmp;

          const px = cx + (lx * cosA - ly * sinA);
          const py = cy + (lx * sinA + ly * cosA) + zWave;

          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();

        if (i === carrierIdxA || i === carrierIdxB) {
          const ridgeGrad = ctx.createLinearGradient(
            cx - hx * rx,
            cy - hy * ry,
            cx + hx * rx,
            cy + hy * ry
          );
          ridgeGrad.addColorStop(0, "rgba(139, 92, 246, 0.08)");
          ridgeGrad.addColorStop(0.55, "rgba(196, 181, 253, 0.26)");
          ridgeGrad.addColorStop(0.84, "rgba(245, 243, 255, 0.68)");
          ridgeGrad.addColorStop(1, "rgba(167, 139, 250, 0.2)");

          ctx.globalAlpha = 1;
          ctx.strokeStyle = ridgeGrad;
          ctx.lineWidth = 1.15;
        } else {
          ctx.globalAlpha =
            ringBaseAlpha[i] +
            (hasPointer ? pointerStrength * 0.035 * ringSummitWeight[i] : 0);
          ctx.strokeStyle = ringColor[i];
          ctx.lineWidth = ringLineWidth[i];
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

      if (nextWidth === width && nextHeight === height && nextDpr === dpr && cosTheta.length > 0) {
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

      if (
        targetStrength > 0 ||
        pointerStrength > 0.002 ||
        Math.abs(tiltX) > 0.002 ||
        Math.abs(tiltY) > 0.002
      ) {
        const lerp = 1 - Math.exp(-5.5 * dt);
        tiltX += (targetTiltX - tiltX) * lerp;
        tiltY += (targetTiltY - tiltY) * lerp;
        pointerStrength += (targetStrength - pointerStrength) * lerp;
        if (targetStrength === 0 && pointerStrength <= 0.002) {
          pointerStrength = 0;
          tiltX = 0;
          tiltY = 0;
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
      targetTiltX = ((e.clientX - cachedRectLeft) / cachedRectWidth - 0.5) * 2;
      targetTiltY = Math.max(
        -1,
        Math.min(1, ((e.clientY - cachedRectTop) / Math.min(cachedRectHeight, 760) - 0.5) * 2)
      );
      targetStrength = 1;
    };
    const onPointerLeave = () => {
      targetTiltX = 0;
      targetTiltY = 0;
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
      className="experience-contours-backdrop"
      aria-hidden="true"
    >
      <div className="experience-dot-matrix" />
      <canvas ref={canvasRef} className="experience-contours-canvas" />
    </div>
  );
});
