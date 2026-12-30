import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type TransitionMode = "auto" | "drag-release";

interface UseEndlessCarouselOptions<T> {
  items: readonly T[];
  isActive: boolean;
  autoSlideMs?: number;
  dragThresholdPx?: number;
  flickVelocityPxPerMs?: number;
  flickMinDistancePx?: number;
}

const DEFAULT_AUTO_SLIDE_MS = 3000;
const DEFAULT_DRAG_THRESHOLD_PX = 50;
const DEFAULT_FLICK_VELOCITY = 0.35;
const DEFAULT_FLICK_MIN_DIST = 20;

const TRANSITION_CLASSES: Record<TransitionMode, string> = {
  auto: "transition-transform duration-[900ms] ease-[cubic-bezier(0.45,0,0.2,1)]",
  "drag-release":
    "transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
};

/**
 * Manage an endless, draggable, auto-advancing horizontal carousel.
 * Clones boundary slides so stepping past either end glides without rewinding.
 * Pauses auto-advance when offscreen, when the tab is hidden, or while dragging.
 */
export function useEndlessCarousel<T>({
  items,
  isActive,
  autoSlideMs = DEFAULT_AUTO_SLIDE_MS,
  dragThresholdPx = DEFAULT_DRAG_THRESHOLD_PX,
  flickVelocityPxPerMs = DEFAULT_FLICK_VELOCITY,
  flickMinDistancePx = DEFAULT_FLICK_MIN_DIST,
}: UseEndlessCarouselOptions<T>) {
  const total = items.length;

  const extendedItems = useMemo(
    () => (total > 0 ? [items[total - 1], ...items, items[0]] : []),
    [items, total]
  );

  // trackIndex: 1..total are real slides; 0 is last-clone; total + 1 is first-clone
  const [trackIndex, setTrackIndex] = useState(1);
  const [isInstantJump, setIsInstantJump] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [skipTextAnim, setSkipTextAnim] = useState(false);
  const [transitionMode, setTransitionMode] = useState<TransitionMode>("auto");
  const [animKey, setAnimKey] = useState(0);
  const [isInView, setIsInView] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(true);

  const containerRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const isDraggingRef = useRef(false);
  const startXRef = useRef<number | null>(null);
  const startTimeRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const dragBaseIndexRef = useRef(1);
  const pendingDragXRef = useRef(0);
  const dragRafIdRef = useRef<number | null>(null);
  const autoTimerRef = useRef<number | null>(null);

  const activeIndex =
    total > 0 ? (((trackIndex - 1) % total) + total) % total : 0;

  // Normalize clone index back to its real twin after a boundary transition or grab.
  const getNormalizedIndex = useCallback(
    (idx: number) => {
      if (idx <= 0) return total;
      if (idx >= total + 1) return 1;
      return idx;
    },
    [total]
  );

  const teleportTo = useCallback((idx: number) => {
    setIsInstantJump(true);
    setSkipTextAnim(true);
    setTrackIndex(idx);
  }, []);

  const clearAutoTimer = useCallback(() => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const stepBy = useCallback(
    (delta: 1 | -1, mode: TransitionMode = "auto") => {
      if (total <= 1) return;
      setIsInstantJump(false);
      setIsTransitioning(true);
      setSkipTextAnim(false);
      setTransitionMode(mode);
      setAnimKey((k) => k + 1);
      setTrackIndex((prev) => getNormalizedIndex(prev) + delta);
    },
    [getNormalizedIndex, total]
  );

  const goToIndex = useCallback(
    (targetRealIndex: number) => {
      if (targetRealIndex === activeIndex || total <= 1) return;
      setIsInstantJump(false);
      setIsTransitioning(true);
      setSkipTextAnim(false);
      setTransitionMode("auto");
      setAnimKey((k) => k + 1);
      setTrackIndex(targetRealIndex + 1);
    },
    [activeIndex, total]
  );

  const scheduleAutoSlide = useCallback(() => {
    clearAutoTimer();
    if (
      !isActive ||
      !isInView ||
      !isPageVisible ||
      isDraggingRef.current ||
      total <= 1
    ) {
      return;
    }
    autoTimerRef.current = window.setTimeout(() => {
      stepBy(1, "auto");
    }, autoSlideMs);
  }, [autoSlideMs, clearAutoTimer, isActive, isInView, isPageVisible, stepBy, total]);

  // Pause auto-slide when offscreen.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setIsInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pause auto-slide when browser tab is hidden.
  useEffect(() => {
    const onVisibility = () => setIsPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Re-enable transitions one frame after an instant clone teleport.
  useEffect(() => {
    if (!isInstantJump) return;
    const rafId = requestAnimationFrame(() => setIsInstantJump(false));
    return () => cancelAnimationFrame(rafId);
  }, [isInstantJump]);

  // Schedule/reset auto-slide whenever dependencies or active slide change.
  useEffect(() => {
    scheduleAutoSlide();
    return clearAutoTimer;
  }, [clearAutoTimer, scheduleAutoSlide, trackIndex]);

  // Clean up any pending rAF or timer on unmount.
  useEffect(() => {
    return () => {
      if (dragRafIdRef.current !== null) {
        cancelAnimationFrame(dragRafIdRef.current);
      }
      clearAutoTimer();
    };
  }, [clearAutoTimer]);

  const handleTransitionEnd = useCallback(
    (e: React.TransitionEvent<HTMLDivElement>) => {
      if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
      setIsTransitioning(false);
      if (trackRef.current) {
        trackRef.current.style.willChange = "auto";
      }
      const normalized = getNormalizedIndex(trackIndex);
      if (normalized !== trackIndex) {
        teleportTo(normalized);
      }
    },
    [getNormalizedIndex, teleportTo, trackIndex]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 || total <= 1) return;

      const normalized = getNormalizedIndex(trackIndex);
      if (normalized !== trackIndex) {
        teleportTo(normalized);
      }

      clearAutoTimer();
      isDraggingRef.current = true;
      dragBaseIndexRef.current = normalized;
      startXRef.current = e.clientX;
      startTimeRef.current = performance.now();
      pointerIdRef.current = e.pointerId;
      pendingDragXRef.current = 0;

      if (viewportRef.current) viewportRef.current.dataset.dragging = "true";
      if (trackRef.current) {
        trackRef.current.style.transition = "none";
        trackRef.current.style.willChange = "transform";
      }
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [clearAutoTimer, getNormalizedIndex, teleportTo, total, trackIndex]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (startXRef.current === null || !trackRef.current) return;
      pendingDragXRef.current = e.clientX - startXRef.current;

      if (dragRafIdRef.current !== null) return;
      dragRafIdRef.current = requestAnimationFrame(() => {
        dragRafIdRef.current = null;
        if (!trackRef.current || !isDraggingRef.current) return;
        trackRef.current.style.transform = `translate3d(calc(${-dragBaseIndexRef.current * 100}% + ${pendingDragXRef.current}px), 0, 0)`;
      });
    },
    []
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (startXRef.current === null) return;
      const dx = e.clientX - startXRef.current;
      const elapsed = Math.max(1, performance.now() - startTimeRef.current);
      const velocity = Math.abs(dx) / elapsed;

      if (dragRafIdRef.current !== null) {
        cancelAnimationFrame(dragRafIdRef.current);
        dragRafIdRef.current = null;
      }

      if (pointerIdRef.current !== null) {
        try {
          e.currentTarget.releasePointerCapture(pointerIdRef.current);
        } catch {
          // Ignore if pointer capture was already released
        }
      }

      startXRef.current = null;
      pointerIdRef.current = null;
      isDraggingRef.current = false;

      if (viewportRef.current) viewportRef.current.dataset.dragging = "false";
      if (trackRef.current) trackRef.current.style.transition = "";

      const isFlick =
        velocity >= flickVelocityPxPerMs && Math.abs(dx) >= flickMinDistancePx;

      if (dx <= -dragThresholdPx || (isFlick && dx < 0)) {
        stepBy(1, "drag-release");
      } else if (dx >= dragThresholdPx || (isFlick && dx > 0)) {
        stepBy(-1, "drag-release");
      } else {
        const targetIdx = dragBaseIndexRef.current;
        if (Math.abs(dx) > 0.5) {
          setIsTransitioning(true);
          setTransitionMode("drag-release");
          requestAnimationFrame(() => {
            if (trackRef.current) {
              trackRef.current.style.transform = `translate3d(${-targetIdx * 100}%, 0, 0)`;
            }
          });
        } else if (trackRef.current) {
          trackRef.current.style.willChange = "auto";
        }
        scheduleAutoSlide();
      }
    },
    [
      dragThresholdPx,
      flickMinDistancePx,
      flickVelocityPxPerMs,
      scheduleAutoSlide,
      stepBy,
    ]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepBy(1, "auto");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepBy(-1, "auto");
      }
    },
    [stepBy]
  );

  const trackTransitionClass = isInstantJump
    ? "transition-none"
    : TRANSITION_CLASSES[transitionMode];

  return {
    containerRef,
    viewportRef,
    trackRef,
    extendedItems,
    trackIndex,
    activeIndex,
    animKey,
    skipTextAnim,
    isTransitioning,
    trackTransitionClass,
    goToIndex,
    handleTransitionEnd,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp: finishDrag,
    handlePointerCancel: finishDrag,
    handleKeyDown,
  };
}
