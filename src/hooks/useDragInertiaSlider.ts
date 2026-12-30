import { useCallback, useEffect, useRef } from "react";

interface CardMetrics {
  center: number;
}

/**
 * Manage a grab-to-drag horizontal slider with frame-rate-independent rAF lerp,
 * inertia projection, magnetic snapping, horizontal trackpad swipe, and inner media parallax.
 */
export function useDragInertiaSlider(itemCount: number) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mediaRefs = useRef<Array<HTMLElement | null>>([]);
  const lastShiftsRef = useRef<number[]>([]);

  const metricsRef = useRef<{
    viewportWidth: number;
    maxOffset: number;
    cards: CardMetrics[];
    snapPoints: number[];
  }>({ viewportWidth: 1, maxOffset: 0, cards: [], snapPoints: [0] });

  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startTargetRef = useRef(0);
  const startSnapIndexRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const velocityRef = useRef(0); // px/ms
  const currentOffsetRef = useRef(0);
  const targetOffsetRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const resizeRafIdRef = useRef<number | null>(null);
  const wheelSnapTimerRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);

  const clampOffset = useCallback((value: number) => {
    return Math.max(-metricsRef.current.maxOffset, Math.min(0, value));
  }, []);

  const findNearestSnapIndex = useCallback((value: number) => {
    const { snapPoints } = metricsRef.current;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < snapPoints.length; i++) {
      const dist = Math.abs(value - snapPoints[i]);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  }, []);

  const applyTransforms = useCallback((offset: number) => {
    const track = trackRef.current;
    if (track) {
      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
    }

    const { viewportWidth, cards } = metricsRef.current;
    const vpCenter = viewportWidth * 0.5;
    const vpHalf = Math.max(1, vpCenter);

    for (let i = 0; i < cards.length; i++) {
      const mediaEl = mediaRefs.current[i];
      if (!mediaEl) continue;
      const cardCenter = cards[i].center + offset;
      const norm = Math.max(
        -1.5,
        Math.min(1.5, (cardCenter - vpCenter) / vpHalf)
      );
      const shiftX = Math.round(norm * -600) / 100;
      if (lastShiftsRef.current[i] === shiftX) continue;
      lastShiftsRef.current[i] = shiftX;
      mediaEl.style.transform = `translate3d(${shiftX}%, 0, 0) scale(1.18)`;
    }
  }, []);

  const measureMetrics = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    cardRefs.current.length = itemCount;
    mediaRefs.current.length = itemCount;

    const viewportWidth = viewport.clientWidth;
    const maxOffset = Math.max(0, track.scrollWidth - viewportWidth);
    const padLeft = parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
    const cards: CardMetrics[] = cardRefs.current.map((cardEl) =>
      cardEl ? { center: cardEl.offsetLeft + cardEl.offsetWidth * 0.5 } : { center: 0 }
    );

    const rawSnaps = cardRefs.current.map((cardEl, i) => {
      if (!cardEl) return 0;
      if (i === cardRefs.current.length - 1) return -maxOffset;
      return Math.max(-maxOffset, Math.min(0, -(cardEl.offsetLeft - padLeft)));
    });
    const snapPoints = rawSnaps.length > 0 ? rawSnaps : [0];

    metricsRef.current = { viewportWidth, maxOffset, cards, snapPoints };

    const clampedTarget = Math.max(-maxOffset, Math.min(0, targetOffsetRef.current));
    const clampedCurrent = Math.max(-maxOffset, Math.min(0, currentOffsetRef.current));
    targetOffsetRef.current = clampedTarget;
    currentOffsetRef.current = clampedCurrent;
    applyTransforms(clampedCurrent);
  }, [applyTransforms, itemCount]);

  const setWillChange = useCallback((value: "transform" | "auto") => {
    if (trackRef.current) {
      trackRef.current.style.willChange = value;
    }
    for (let i = 0; i < mediaRefs.current.length; i++) {
      const el = mediaRefs.current[i];
      if (el) el.style.willChange = value;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;
    lastFrameTimeRef.current = performance.now();
    setWillChange("transform");

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTimeRef.current) / 1000));
      lastFrameTimeRef.current = now;

      const stiffness = isDraggingRef.current ? 18 : 7.5;
      const alpha = 1 - Math.exp(-dt * stiffness);
      const diff = targetOffsetRef.current - currentOffsetRef.current;

      if (Math.abs(diff) < 0.15 && !isDraggingRef.current) {
        currentOffsetRef.current = targetOffsetRef.current;
        applyTransforms(currentOffsetRef.current);
        rafIdRef.current = null;
        setWillChange("auto");
        return;
      }

      currentOffsetRef.current += diff * alpha;
      applyTransforms(currentOffsetRef.current);
      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [applyTransforms, setWillChange]);

  useEffect(() => {
    const viewport = viewportRef.current;
    measureMetrics();

    const scheduleMeasure = () => {
      if (resizeRafIdRef.current !== null) return;
      resizeRafIdRef.current = requestAnimationFrame(() => {
        resizeRafIdRef.current = null;
        measureMetrics();
      });
    };

    window.addEventListener("resize", scheduleMeasure);
    let observer: ResizeObserver | null = null;
    if (viewport && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(scheduleMeasure);
      observer.observe(viewport);
    }

    const handleNativeWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 1) {
        return;
      }
      e.preventDefault();
      targetOffsetRef.current = clampOffset(targetOffsetRef.current - e.deltaX);
      startLoop();

      if (wheelSnapTimerRef.current !== null) {
        window.clearTimeout(wheelSnapTimerRef.current);
      }
      wheelSnapTimerRef.current = window.setTimeout(() => {
        wheelSnapTimerRef.current = null;
        const snapIdx = findNearestSnapIndex(targetOffsetRef.current);
        targetOffsetRef.current =
          metricsRef.current.snapPoints[snapIdx] ?? targetOffsetRef.current;
        startLoop();
      }, 140);
    };

    viewport?.addEventListener("wheel", handleNativeWheel, { passive: false });

    return () => {
      window.removeEventListener("resize", scheduleMeasure);
      observer?.disconnect();
      viewport?.removeEventListener("wheel", handleNativeWheel);
      if (resizeRafIdRef.current !== null) {
        cancelAnimationFrame(resizeRafIdRef.current);
        resizeRafIdRef.current = null;
      }
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (wheelSnapTimerRef.current !== null) {
        window.clearTimeout(wheelSnapTimerRef.current);
        wheelSnapTimerRef.current = null;
      }
    };
  }, [clampOffset, findNearestSnapIndex, measureMetrics, startLoop]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 || !viewportRef.current) return;
      if (wheelSnapTimerRef.current !== null) {
        window.clearTimeout(wheelSnapTimerRef.current);
        wheelSnapTimerRef.current = null;
      }
      isDraggingRef.current = true;
      startXRef.current = e.clientX;
      startTargetRef.current = currentOffsetRef.current;
      startSnapIndexRef.current = findNearestSnapIndex(currentOffsetRef.current);
      targetOffsetRef.current = currentOffsetRef.current;
      lastXRef.current = e.clientX;
      lastTimeRef.current = performance.now();
      velocityRef.current = 0;
      pointerIdRef.current = e.pointerId;

      viewportRef.current.dataset.dragging = "true";
      e.currentTarget.setPointerCapture(e.pointerId);
      startLoop();
    },
    [findNearestSnapIndex, startLoop]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDraggingRef.current) return;
      const now = performance.now();
      const dt = now - lastTimeRef.current;
      if (dt > 0) {
        const instantVelocity = (e.clientX - lastXRef.current) / dt;
        velocityRef.current = velocityRef.current * 0.65 + instantVelocity * 0.35;
        lastXRef.current = e.clientX;
        lastTimeRef.current = now;
      }

      const dx = e.clientX - startXRef.current;
      const raw = startTargetRef.current + dx;
      const maxOffset = metricsRef.current.maxOffset;

      if (raw > 0) {
        targetOffsetRef.current = raw * 0.25;
      } else if (raw < -maxOffset) {
        targetOffsetRef.current = -maxOffset + (raw + maxOffset) * 0.25;
      } else {
        targetOffsetRef.current = raw;
      }
      startLoop();
    },
    [startLoop]
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;

      if (pointerIdRef.current !== null) {
        try {
          e.currentTarget.releasePointerCapture(pointerIdRef.current);
        } catch {
          // Ignore if pointer capture was already released
        }
        pointerIdRef.current = null;
      }

      if (viewportRef.current) viewportRef.current.dataset.dragging = "false";

      const idleMs = performance.now() - lastTimeRef.current;
      const activeVelocity = idleMs < 80 ? velocityRef.current : 0;
      const clampedVelocity = Math.max(-2.4, Math.min(2.4, activeVelocity));
      const projected = clampOffset(
        targetOffsetRef.current + clampedVelocity * 280
      );

      const { snapPoints } = metricsRef.current;
      let targetSnapIdx = findNearestSnapIndex(projected);

      if (
        targetSnapIdx === startSnapIndexRef.current &&
        Math.abs(clampedVelocity) > 0.35
      ) {
        const dir = clampedVelocity < 0 ? 1 : -1;
        targetSnapIdx = Math.max(
          0,
          Math.min(snapPoints.length - 1, startSnapIndexRef.current + dir)
        );
      }

      targetOffsetRef.current = snapPoints[targetSnapIdx] ?? projected;
      startLoop();
    },
    [clampOffset, findNearestSnapIndex, startLoop]
  );

  return {
    viewportRef,
    trackRef,
    cardRefs,
    mediaRefs,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp: finishDrag,
    handlePointerCancel: finishDrag,
  };
}
