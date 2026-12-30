import { useCallback, useEffect, useRef, useState } from "react";
import { useCharReveal } from "@/hooks/useCharReveal";
import { useLenisScroll } from "@/hooks/useLenisScroll";
import type { StageSharedState } from "@/types/stage3d";

interface CachedLayoutMetrics {
  heroHeight: number;
  vh: number;
  isCompact: boolean;
  upperTop: number;
  upperBottom: number;
  libTop: number;
  libBottom: number;
  lowerTop: number;
}

/**
 * Orchestrate scroll-linked choreography for the portfolio stage:
 * hero depth parallax, header theme state, 3D scene activation, library char reveal,
 * bridge reveal latch, and bottom progress track — using cached layout metrics to avoid
 * per-frame forced layout reflows.
 */
export function usePortfolioScroll(
  sharedStateRef: React.MutableRefObject<StageSharedState>
) {
  const [isScrolledPast, setIsScrolledPast] = useState(false);
  const [isBridgeRevealed, setIsBridgeRevealed] = useState(false);

  const scrolledPastRef = useRef(false);
  const bridgeRevealedRef = useRef(false);

  const progressTrackRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroContentRef = useRef<HTMLDivElement | null>(null);
  const curtainSheetRef = useRef<HTMLDivElement | null>(null);
  const curtainLowerRef = useRef<HTMLDivElement | null>(null);

  const layoutRef = useRef<CachedLayoutMetrics>({
    heroHeight: 1,
    vh: 1,
    isCompact: false,
    upperTop: 0,
    upperBottom: 0,
    libTop: 0,
    libBottom: 0,
    lowerTop: 0,
  });

  const {
    sectionRef: librarySectionRef,
    textWrapperRef: libraryTextWrapperRef,
    textBaseRef: libraryTextBaseRef,
    textRevealRef: libraryTextRevealRef,
    sectionRectRef: librarySectionRectRef,
    initChars,
    measureRects: measureCharRects,
    updateReveal,
  } = useCharReveal();

  const measureLayout = useCallback(() => {
    measureCharRects();

    const sy = window.scrollY;
    const vh = Math.max(1, window.innerHeight);
    const isCompact = window.innerWidth <= 1024;
    const heroHeight = Math.max(1, heroSectionRef.current?.offsetHeight ?? 1);

    const upper = curtainSheetRef.current?.getBoundingClientRect();
    const lib = librarySectionRef.current?.getBoundingClientRect();
    const lower = curtainLowerRef.current?.getBoundingClientRect();

    layoutRef.current = {
      heroHeight,
      vh,
      isCompact,
      upperTop: upper ? upper.top + sy : 0,
      upperBottom: upper ? upper.bottom + sy : 0,
      libTop: lib ? lib.top + sy : 0,
      libBottom: lib ? lib.bottom + sy : 0,
      lowerTop: lower ? lower.top + sy : 0,
    };
  }, [librarySectionRef, measureCharRects]);

  const updateScrollEffects = useCallback(
    (scrollY: number) => {
      const headerContent = heroContentRef.current;
      const progressTrack = progressTrackRef.current;
      const progressFill = progressFillRef.current;

      if (!headerContent) return;

      const state = sharedStateRef.current;
      const {
        heroHeight,
        vh,
        isCompact,
        upperTop: absUpperTop,
        upperBottom: absUpperBottom,
        libTop: absLibTop,
        libBottom: absLibBottom,
        lowerTop: absLowerTop,
      } = layoutRef.current;

      const p = Math.max(0, Math.min(1, scrollY / heroHeight));
      state.scrollProgress = p;

      if (!isCompact && !state.prefersReducedMotion) {
        if (p <= 0) {
          headerContent.style.transform = "";
          headerContent.style.opacity = "1";
          headerContent.style.filter = "";
        } else {
          const counterY = scrollY * 0.88;
          const depthScale = Math.max(0.78, 1 - p * 0.42);
          const fadeRaw = Math.max(0, Math.min(1, (p - 0.06) / (0.42 - 0.06)));
          const fadeSmooth = fadeRaw * fadeRaw * (3 - 2 * fadeRaw);
          headerContent.style.transform = `translate3d(0, ${counterY.toFixed(1)}px, 0) scale(${depthScale.toFixed(4)})`;
          headerContent.style.opacity = String((1 - fadeSmooth).toFixed(3));
        }
      } else {
        headerContent.style.transform = "";
        headerContent.style.opacity = "1";
      }

      const upperTop = absUpperTop - scrollY;
      const upperBottom = absUpperBottom - scrollY;
      const libTop = absLibTop - scrollY;
      const libBottom = absLibBottom - scrollY;
      const lowerTop = absLowerTop - scrollY;

      const headerMid = 36;
      const overUpperCurtain = upperTop <= headerMid && upperBottom > headerMid;
      const overLowerCurtain = lowerTop <= headerMid;
      const nextScrolledPast = overUpperCurtain || overLowerCurtain;
      if (nextScrolledPast !== scrolledPastRef.current) {
        scrolledPastRef.current = nextScrolledPast;
        setIsScrolledPast(nextScrolledPast);
      }

      const libStart = librarySectionRectRef.current.top - vh;
      const libEnd =
        librarySectionRectRef.current.top + librarySectionRectRef.current.height;
      const libProg = Math.max(
        0,
        Math.min(1, (scrollY - libStart) / Math.max(1, libEnd - libStart))
      );
      state.libraryScrollProgress = libProg;

      const heroVisible = upperTop > -16;
      const libVisible = libTop < vh + 16 && libBottom > -16;

      if (libVisible) {
        state.activeStageScene = "library";
        state.stageRenderActive = true;
      } else if (heroVisible) {
        state.activeStageScene = "workspace";
        state.stageRenderActive = true;
      } else {
        state.activeStageScene = "none";
        state.stageRenderActive = false;
      }

      updateReveal(scrollY, state.prefersReducedMotion);

      if (!bridgeRevealedRef.current && upperTop < vh * 0.72) {
        bridgeRevealedRef.current = true;
        setIsBridgeRevealed(true);
      }

      if (progressTrack && progressFill) {
        if (state.activeStageScene === "library") {
          progressTrack.dataset.hidden = "false";
          progressFill.style.transform = `scaleX(${libProg.toFixed(4)})`;
        } else if (state.activeStageScene === "workspace") {
          progressTrack.dataset.hidden = "false";
          progressFill.style.transform = `scaleX(${p.toFixed(4)})`;
        } else {
          progressTrack.dataset.hidden = "true";
        }
      }
    },
    [librarySectionRectRef, sharedStateRef, updateReveal]
  );

  // Keep cached layout metrics fresh if upper curtain height changes dynamically.
  useEffect(() => {
    const upper = curtainSheetRef.current;
    if (!upper || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      measureLayout();
    });
    observer.observe(upper);
    return () => observer.disconnect();
  }, [measureLayout]);

  const handleScrollInit = useCallback(
    (prefersReduced: boolean) => {
      const state = sharedStateRef.current;
      state.prefersReducedMotion = prefersReduced;
      state.parallaxEnabled = !prefersReduced;
      state.parallaxScale = prefersReduced ? 0 : 1.0;
      state.particlesEnabled = !prefersReduced;
      state.cloudsEnabled = !prefersReduced;
      state.introOffsetZ = prefersReduced ? 0 : 2.4;
      state.introFovOffset = prefersReduced ? 0 : 14.0;
      initChars(prefersReduced);
    },
    [initChars, sharedStateRef]
  );

  const { tickRaf, scrollTo } = useLenisScroll({
    onInit: handleScrollInit,
    onScroll: updateScrollEffects,
    onResize: measureLayout,
  });

  return {
    isScrolledPast,
    isBridgeRevealed,
    tickRaf,
    scrollTo,
    progressTrackRef,
    progressFillRef,
    heroSectionRef,
    heroContentRef,
    curtainSheetRef,
    curtainLowerRef,
    librarySectionRef,
    libraryTextWrapperRef,
    libraryTextBaseRef,
    libraryTextRevealRef,
  };
}
