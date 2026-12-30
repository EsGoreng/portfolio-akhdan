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
  middleTop: number;
  middleBottom: number;
  outTop: number;
  outBottom: number;
  lowerTop: number;
}

/**
 * Orchestrate scroll-linked choreography for the portfolio stage:
 * hero depth parallax, header theme state, 3D scene activation (workspace, library, outdoor),
 * showcase char reveals, bridge reveal latch, and bottom progress track — using cached layout
 * metrics to avoid per-frame forced layout reflows.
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
  const curtainMiddleRef = useRef<HTMLDivElement | null>(null);
  const curtainLowerRef = useRef<HTMLDivElement | null>(null);

  const layoutRef = useRef<CachedLayoutMetrics>({
    heroHeight: 1,
    vh: 1,
    isCompact: false,
    upperTop: 0,
    upperBottom: 0,
    libTop: 0,
    libBottom: 0,
    middleTop: 0,
    middleBottom: 0,
    outTop: 0,
    outBottom: 0,
    lowerTop: 0,
  });

  const {
    sectionRef: librarySectionRef,
    textWrapperRef: libraryTextWrapperRef,
    textBaseRef: libraryTextBaseRef,
    textRevealRef: libraryTextRevealRef,
    sectionRectRef: librarySectionRectRef,
    initChars: initLibraryChars,
    measureRects: measureLibraryCharRects,
    updateReveal: updateLibraryReveal,
  } = useCharReveal();

  const {
    sectionRef: outdoorSectionRef,
    textWrapperRef: outdoorTextWrapperRef,
    textBaseRef: outdoorTextBaseRef,
    textRevealRef: outdoorTextRevealRef,
    sectionRectRef: outdoorSectionRectRef,
    initChars: initOutdoorChars,
    measureRects: measureOutdoorCharRects,
    updateReveal: updateOutdoorReveal,
  } = useCharReveal();

  const measureLayout = useCallback(() => {
    measureLibraryCharRects();
    measureOutdoorCharRects();

    const sy = window.scrollY;
    const vh = Math.max(1, window.innerHeight);
    const isCompact = window.innerWidth <= 1024;
    const heroHeight = Math.max(1, heroSectionRef.current?.offsetHeight ?? 1);

    const upper = curtainSheetRef.current?.getBoundingClientRect();
    const lib = librarySectionRef.current?.getBoundingClientRect();
    const middle = curtainMiddleRef.current?.getBoundingClientRect();
    const out = outdoorSectionRef.current?.getBoundingClientRect();
    const lower = curtainLowerRef.current?.getBoundingClientRect();

    layoutRef.current = {
      heroHeight,
      vh,
      isCompact,
      upperTop: upper ? upper.top + sy : 0,
      upperBottom: upper ? upper.bottom + sy : 0,
      libTop: lib ? lib.top + sy : 0,
      libBottom: lib ? lib.bottom + sy : 0,
      middleTop: middle ? middle.top + sy : 0,
      middleBottom: middle ? middle.bottom + sy : 0,
      outTop: out ? out.top + sy : 0,
      outBottom: out ? out.bottom + sy : 0,
      lowerTop: lower ? lower.top + sy : 0,
    };
  }, [
    librarySectionRef,
    measureLibraryCharRects,
    measureOutdoorCharRects,
    outdoorSectionRef,
  ]);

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
        middleTop: absMiddleTop,
        middleBottom: absMiddleBottom,
        outTop: absOutTop,
        outBottom: absOutBottom,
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
      const middleTop = absMiddleTop - scrollY;
      const middleBottom = absMiddleBottom - scrollY;
      const outTop = absOutTop - scrollY;
      const outBottom = absOutBottom - scrollY;
      const lowerTop = absLowerTop - scrollY;

      const headerMid = 36;
      const overUpperCurtain = upperTop <= headerMid && upperBottom > headerMid;
      const overMiddleCurtain =
        middleTop <= headerMid && middleBottom > headerMid;
      const overLowerCurtain = lowerTop <= headerMid;
      const nextScrolledPast =
        overUpperCurtain || overMiddleCurtain || overLowerCurtain;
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

      const outStart = outdoorSectionRectRef.current.top - vh;
      const outEnd =
        outdoorSectionRectRef.current.top + outdoorSectionRectRef.current.height;
      const outProg = Math.max(
        0,
        Math.min(1, (scrollY - outStart) / Math.max(1, outEnd - outStart))
      );
      state.outdoorScrollProgress = outProg;

      const heroVisible = upperTop > -16;
      const libVisible = libTop < vh + 16 && libBottom > -16;
      const outVisible = outTop < vh + 16 && outBottom > -16;

      if (outVisible && (!libVisible || outTop < vh * 0.5)) {
        state.activeStageScene = "outdoor";
        state.stageRenderActive = true;
      } else if (libVisible) {
        state.activeStageScene = "library";
        state.stageRenderActive = true;
      } else if (heroVisible) {
        state.activeStageScene = "workspace";
        state.stageRenderActive = true;
      } else {
        state.activeStageScene = "none";
        state.stageRenderActive = false;
      }

      updateLibraryReveal(scrollY, state.prefersReducedMotion);
      updateOutdoorReveal(scrollY, state.prefersReducedMotion);

      if (!bridgeRevealedRef.current && upperTop < vh * 0.72) {
        bridgeRevealedRef.current = true;
        setIsBridgeRevealed(true);
      }

      if (progressTrack && progressFill) {
        if (state.activeStageScene === "outdoor") {
          progressTrack.dataset.hidden = "false";
          progressFill.style.transform = `scaleX(${outProg.toFixed(4)})`;
        } else if (state.activeStageScene === "library") {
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
    [
      librarySectionRectRef,
      outdoorSectionRectRef,
      sharedStateRef,
      updateLibraryReveal,
      updateOutdoorReveal,
    ]
  );

  // Keep cached layout metrics fresh if any curtain height changes dynamically.
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const targets = [
      curtainSheetRef.current,
      curtainMiddleRef.current,
      curtainLowerRef.current,
    ].filter((el): el is HTMLDivElement => el !== null);
    if (!targets.length) return;
    const observer = new ResizeObserver(() => {
      measureLayout();
    });
    targets.forEach((el) => observer.observe(el));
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
      initLibraryChars(prefersReduced);
      initOutdoorChars(prefersReduced);
    },
    [initLibraryChars, initOutdoorChars, sharedStateRef]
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
    curtainMiddleRef,
    curtainLowerRef,
    librarySectionRef,
    libraryTextWrapperRef,
    libraryTextBaseRef,
    libraryTextRevealRef,
    outdoorSectionRef,
    outdoorTextWrapperRef,
    outdoorTextBaseRef,
    outdoorTextRevealRef,
  };
}
