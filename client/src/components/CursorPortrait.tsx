import { memo, useEffect, useRef, useState, useCallback } from "react";
import "./CursorPortrait.css";

const BASE = "/frames/";
const CENTER = `${BASE}center.webp`;
// Calibrated pose timestamps in seconds from charachter.mp4
// Directions clockwise: [up, upperRight, right, lowerRight, down, lowerLeft, left, upperLeft, up]
const POSES = [1.25, 2.0, 2.5, 3.0, 4.25, 4.75, 5.75, 6.75, 7.5];
const TWO_PI = Math.PI * 2;
const CANVAS_W = 896;
const CANVAS_H = 504;
const file = (index: number) => `${BASE}frame-${String(index).padStart(3, "0")}.webp`;

export const CursorPortrait = memo(function CursorPortrait({
  paused = false,
  lowData = false,
}: {
  paused?: boolean;
  lowData?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [greeting, setGreeting] = useState(false);
  const greetingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const framesRef = useRef<(HTMLImageElement | undefined)[]>(new Array(64));
  const decodedRef = useRef<boolean[]>(new Array(64).fill(false));
  const centerImgRef = useRef<HTMLImageElement | null>(null);
  const pausedRef = useRef(paused);
  const lowDataRef = useRef(lowData);
  const resetFnRef = useRef<(() => void) | null>(null);
  const loadMissingFramesRef = useRef<(() => void) | null>(null);

  const greet = useCallback(() => {
    if (greetingTimer.current) clearTimeout(greetingTimer.current);
    setGreeting(true);
    greetingTimer.current = setTimeout(() => setGreeting(false), 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (greetingTimer.current) clearTimeout(greetingTimer.current);
    };
  }, []);

  // Keep pause / lowData refs synced without tearing down cached portrait frames
  useEffect(() => {
    pausedRef.current = paused;
    lowDataRef.current = lowData;
    if (paused || lowData) {
      resetFnRef.current?.();
    } else {
      loadMissingFramesRef.current?.();
    }
  }, [paused, lowData]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const coarseOnly = matchMedia("(hover: none) and (pointer: coarse)");
    const finePointer = matchMedia("(pointer: fine)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const cores = nav.hardwareConcurrency ?? 8;
    const memory = nav.deviceMemory ?? 8;
    const saveData = Boolean(nav.connection?.saveData);
    const isTouchOnly = coarseOnly.matches && !finePointer.matches;
    const isConstrainedDesktop =
      !isTouchOnly && (cores <= 2 || memory <= 2 || saveData);

    // Load all 64 frames on desktop (32 frames on constrained desktops) for crisp, fluid tracking
    const frameStride = isConstrainedDesktop ? 2 : 1;
    const workerCount = isConstrainedDesktop ? 2 : 4;

    let disposed = false;
    let visible = true;
    let rafId = 0;
    let previousTime = 0;
    let currentAngle = 0;
    let targetAngle = 0;
    let active = false;
    let isNearCenter = true;
    let currentRenderedIndex = -2;

    let mouseX = -10000;
    let mouseY = -10000;
    let hasMouse = false;

    let docLeft = 0;
    let docTop = 0;
    let boxWidth = 0;
    let boxHeight = 0;
    let boundsDirty = true;

    let workersStarted = false;
    let queueCursor = 0;
    let idleHandle: number | null = null;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    const frames = framesRef.current;
    const decoded = decodedRef.current;

    const frameIndices: number[] = [];
    const seen = new Set<number>();
    for (const stridePass of [8, 4, 2, frameStride]) {
      if (stridePass < frameStride) continue;
      for (let idx = 0; idx < 64; idx += stridePass) {
        if (!seen.has(idx)) {
          seen.add(idx);
          frameIndices.push(idx);
        }
      }
    }

    const updateDocMetrics = () => {
      const rect = root.getBoundingClientRect();
      docLeft = rect.left + (window.scrollX || 0);
      docTop = rect.top + (window.scrollY || 0);
      boxWidth = rect.width;
      boxHeight = rect.height;
      boundsDirty = false;
    };
    updateDocMetrics();

    const renderSingleFrame = (img: HTMLImageElement, indexKey: number) => {
      if (disposed || !ctx || currentRenderedIndex === indexKey) return;
      currentRenderedIndex = indexKey;
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
    };

    const canTrackMouse = () =>
      !pausedRef.current && !lowDataRef.current && !reduced.matches;

    const isFrameReady = (idx: number): HTMLImageElement | null => {
      const img = frames[idx];
      if (img && decoded[idx] && img.complete && img.naturalWidth > 0) {
        return img;
      }
      return null;
    };

    const getBestLoadedFrame = (targetIdx: number): { index: number; img: HTMLImageElement } | null => {
      const direct = isFrameReady(targetIdx);
      if (direct) return { index: targetIdx, img: direct };
      for (let offset = 1; offset < 32; offset++) {
        const prev = (targetIdx - offset + 64) % 64;
        const prevImg = isFrameReady(prev);
        if (prevImg) return { index: prev, img: prevImg };
        const next = (targetIdx + offset) % 64;
        const nextImg = isFrameReady(next);
        if (nextImg) return { index: next, img: nextImg };
      }
      return null;
    };

    const loadSingleFrame = (i: number): Promise<void> =>
      new Promise((resolve) => {
        if (disposed) {
          resolve();
          return;
        }
        const existing = frames[i];
        if (existing && decoded[i] && existing.complete && existing.naturalWidth > 0) {
          resolve();
          return;
        }
        const img = existing ?? new Image();
        img.decoding = "async";
        frames[i] = img;

        const finish = () => {
          decoded[i] = true;
          if (!disposed && canTrackMouse() && hasMouse && !isNearCenter && !rafId) {
            previousTime = 0;
            rafId = requestAnimationFrame(draw);
          }
          resolve();
        };

        const handleLoad = () => {
          if (typeof img.decode === "function") {
            img.decode().then(finish).catch(finish);
          } else {
            finish();
          }
        };

        if (img.complete && img.naturalWidth > 0) {
          handleLoad();
          return;
        }
        img.onload = handleLoad;
        img.onerror = () => resolve();
        if (!img.src) img.src = file(i);
      });

    const loadWorker = async () => {
      while (queueCursor < frameIndices.length && !disposed) {
        const i = frameIndices[queueCursor++];
        if (!decoded[i]) {
          await loadSingleFrame(i);
        }
      }
    };

    const startLoadingMissingFrames = (force = false) => {
      if (workersStarted || lowDataRef.current || reduced.matches) return;
      if (!force && isTouchOnly) return;
      workersStarted = true;
      for (let w = 0; w < workerCount; w++) {
        void loadWorker();
      }
    };

    const scheduleBackgroundPreload = () => {
      if (workersStarted || isTouchOnly || lowDataRef.current || reduced.matches) return;
      if (typeof window.requestIdleCallback === "function") {
        idleHandle = window.requestIdleCallback(() => {
          idleHandle = null;
          startLoadingMissingFrames(false);
        }, { timeout: 1000 });
      } else {
        fallbackTimer = setTimeout(() => {
          fallbackTimer = null;
          startLoadingMissingFrames(false);
        }, 300);
      }
    };

    loadMissingFramesRef.current = () => startLoadingMissingFrames(false);

    if (!centerImgRef.current) {
      const img = new Image();
      img.decoding = "async";
      img.src = CENTER;
      centerImgRef.current = img;
    }
    const centerImg = centerImgRef.current;

    const handleCenterLoaded = () => {
      if (disposed) return;
      if (currentRenderedIndex === -2 && centerImg.complete && centerImg.naturalWidth > 0) {
        renderSingleFrame(centerImg, -1);
      }
      scheduleBackgroundPreload();
    };

    if (centerImg.complete && centerImg.naturalWidth > 0) {
      handleCenterLoaded();
    } else {
      centerImg.onload = handleCenterLoaded;
    }

    function draw(now: number) {
      rafId = 0;
      if (disposed || !visible || !canTrackMouse() || !root) return;

      const dt = previousTime > 0 ? Math.max(8, Math.min(48, now - previousTime)) : 16;
      previousTime = now;

      if (hasMouse) {
        if (boundsDirty) {
          updateDocMetrics();
        }
        const scrollY = window.scrollY || 0;
        const scrollX = window.scrollX || 0;
        const viewportTop = docTop - scrollY;
        const viewportBottom = viewportTop + boxHeight;

        if (viewportBottom < -50 || viewportTop > window.innerHeight + 50) {
          return;
        }

        const centerX = docLeft - scrollX + boxWidth / 2;
        const centerY = viewportTop + boxHeight * 0.42;

        const dx = mouseX - centerX;
        const dy = mouseY - centerY;
        const dist = Math.hypot(dx, dy);

        // Dead-zone near face center
        if (dist < boxWidth * 0.12) {
          isNearCenter = true;
        } else {
          isNearCenter = false;
          targetAngle = Math.atan2(dx, -dy);
          if (!active) {
            currentAngle = targetAngle;
            active = true;
          }
        }
      }

      if (isNearCenter) {
        if (centerImg.complete && centerImg.naturalWidth > 0) {
          renderSingleFrame(centerImg, -1);
        }
        return;
      }

      // Compute shortest angular difference
      const delta = Math.atan2(
        Math.sin(targetAngle - currentAngle),
        Math.cos(targetAngle - currentAngle)
      );

      // Critically damped exponential spring: responsive yet smooth
      const factor = 1 - Math.exp(-dt / 42);
      currentAngle += delta * factor;

      // Map normalized angle to poses and pick a single crisp frame (zero double-exposure ghosting)
      const norm = ((currentAngle % TWO_PI) + TWO_PI) % TWO_PI;
      const sectorExact = Math.min(7.9999, norm / (Math.PI / 4));
      const start = Math.floor(sectorExact) % 8;
      const blend = sectorExact - start;
      const next = start + 1;
      const time = POSES[start] + (POSES[next] - POSES[start]) * blend;
      const rawIndex = Math.max(0, Math.min(63, Math.round((time * 24 * 63) / 239)));
      const desiredIndex = Math.min(
        64 - frameStride,
        Math.max(0, Math.round(rawIndex / frameStride) * frameStride)
      );

      const match = getBestLoadedFrame(desiredIndex);
      if (match) {
        renderSingleFrame(match.img, match.index);
      }

      if (Math.abs(delta) > 0.001 || (match && match.index !== desiredIndex)) {
        rafId = requestAnimationFrame(draw);
      }
    }

    function scheduleDraw() {
      if (!canTrackMouse() || !visible || rafId) return;
      previousTime = 0;
      rafId = requestAnimationFrame(draw);
    }

    function onPointerMove(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      if (!workersStarted) {
        startLoadingMissingFrames(true);
      }
      mouseX = e.clientX;
      mouseY = e.clientY;
      hasMouse = true;
      scheduleDraw();
    }

    function onScroll() {
      if (hasMouse && visible && canTrackMouse()) {
        scheduleDraw();
      }
    }

    function onResize() {
      boundsDirty = true;
      if (hasMouse) {
        scheduleDraw();
      }
    }

    function reset() {
      hasMouse = false;
      isNearCenter = true;
      active = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (centerImg.complete && centerImg.naturalWidth > 0) {
        renderSingleFrame(centerImg, -1);
      }
    }

    resetFnRef.current = reset;

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        boundsDirty = true;
        root.dataset.offscreen = entry.isIntersecting ? "false" : "true";
        if (!visible) {
          reset();
        } else if (hasMouse) {
          scheduleDraw();
        }
      },
      { threshold: 0.05 }
    );

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            boundsDirty = true;
          })
        : null;

    observer.observe(root);
    resizeObserver?.observe(root);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("blur", reset);
    document.documentElement.addEventListener("mouseleave", reset);

    const onVisibilityChange = () => {
      if (document.hidden) reset();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      resetFnRef.current = null;
      loadMissingFramesRef.current = null;
      if (idleHandle !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
      }
      reset();
      observer.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("blur", reset);
      document.documentElement.removeEventListener("mouseleave", reset);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <div
      className={`cursor-portrait ${paused || lowData ? "is-aura-paused" : ""}`}
      ref={rootRef}
    >
      {/* Subtle cosmic halo, orbital rings, and floating stardust around portrait */}
      <div className="cursor-portrait-aura" aria-hidden="true">
        <span className="portrait-aura-glow" />
        <span className="portrait-orbit-ring is-ring-one">
          <i className="portrait-orbit-photon" />
        </span>
        <span className="portrait-orbit-ring is-ring-two">
          <i className="portrait-orbit-photon is-cyan" />
        </span>
        <span className="portrait-stardust is-mote-1" />
        <span className="portrait-stardust is-mote-2" />
        <span className="portrait-stardust is-mote-3" />
        <span className="portrait-stardust is-mote-4" />
        <span className="portrait-stardust is-mote-5" />
      </div>

      {/* Layer 2: Subtle 4-point star flares & shooting comet streaks */}
      <div className="cursor-portrait-constellation" aria-hidden="true">
        {/* 4-point celestial diamond flares */}
        <span className="portrait-star-flare is-flare-1" />
        <span className="portrait-star-flare is-flare-2" />
        <span className="portrait-star-flare is-flare-3" />

        {/* Subtle shooting comet streaks */}
        <span className="portrait-comet is-comet-1" />
        <span className="portrait-comet is-comet-2" />
      </div>

      <button
        type="button"
        className="cursor-portrait-trigger"
        aria-label="Say hello to Manoj"
        onClick={greet}
        onKeyDown={(event) => {
          if (event.key === "Escape") setGreeting(false);
        }}
      >
        <span className="cursor-portrait-blend">
          <canvas
            ref={canvasRef}
            className="cursor-portrait-image"
            width={CANVAS_W}
            height={CANVAS_H}
            aria-label="Manoj's animated portrait with smooth cursor and scroll gaze tracking"
          />
        </span>
      </button>
      <div className="cursor-portrait-greeting" role="status" aria-live="polite">
        {greeting && (
          <span>
            Hi, I’m Manoj <em className="portrait-wave-hand">👋</em>
          </span>
        )}
      </div>
    </div>
  );
});
