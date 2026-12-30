"use client";

import React, { useCallback, useRef, useState } from "react";
import { LOADING_CONFIG, SITE_CHROME } from "@/config/site";
import { useCharReveal } from "@/hooks/useCharReveal";
import { useIntroTimeline } from "@/hooks/useIntroTimeline";
import { useLenisScroll } from "@/hooks/useLenisScroll";
import type { StageSharedState } from "@/types/stage3d";
import { ErrorBanner } from "@/components/layout/ErrorBanner";
import { LoadingScreen } from "@/components/layout/LoadingScreen";
import { ProgressTrack } from "@/components/layout/ProgressTrack";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { StarIntroOverlay } from "@/components/layout/StarIntroOverlay";
import { ContentSection } from "@/components/sections/ContentSection";
import { EditorialBridgeSection } from "@/components/sections/EditorialBridgeSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { LibraryShowcaseSection } from "@/components/sections/LibraryShowcaseSection";
import { SelectedProjectsSection } from "@/components/sections/SelectedProjectsSection";
import { Stage3D } from "./Stage3D";

export function PortfolioExperience() {
  const [loadingProgress, setLoadingProgress] = useState<number>(
    LOADING_CONFIG.initialProgress
  );
  const [loadingLabel, setLoadingLabel] = useState<string>(
    LOADING_CONFIG.initialLabel
  );
  const [isLoadingHidden, setIsLoadingHidden] = useState(false);
  const [isIntroDone, setIsIntroDone] = useState(false);
  const [isErrorVisible, setIsErrorVisible] = useState(false);
  const [isScrolledPast, setIsScrolledPast] = useState(false);
  const [isHeroRevealed, setIsHeroRevealed] = useState(false);
  const [isBridgeRevealed, setIsBridgeRevealed] = useState(false);

  const sharedStateRef = useRef<StageSharedState>({
    parallaxEnabled: true,
    parallaxScale: 1.0,
    particlesEnabled: true,
    cloudsEnabled: true,
    beamsEnabled: true,
    scrollProgress: 0,
    libraryScrollProgress: 0,
    activeStageScene: "workspace",
    stageRenderActive: true,
    introOffsetZ: 2.4,
    introFovOffset: 14.0,
    prefersReducedMotion: false,
  });

  const progressTrackRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroContentRef = useRef<HTMLDivElement | null>(null);
  const curtainSheetRef = useRef<HTMLDivElement | null>(null);
  const curtainLowerRef = useRef<HTMLDivElement | null>(null);

  const {
    sectionRef: librarySectionRef,
    textWrapperRef: libraryTextWrapperRef,
    textBaseRef: libraryTextBaseRef,
    textRevealRef: libraryTextRevealRef,
    sectionRectRef: librarySectionRectRef,
    initChars,
    measureRects,
    updateReveal,
  } = useCharReveal();

  const updateScrollEffects = useCallback(
    (scrollY: number) => {
      const heroBlock = heroSectionRef.current;
      const headerContent = heroContentRef.current;
      const curtainSheet = curtainSheetRef.current;
      const libraryShowcase = librarySectionRef.current;
      const curtainSheetLower = curtainLowerRef.current;
      const progressTrack = progressTrackRef.current;
      const progressFill = progressFillRef.current;

      if (
        !heroBlock ||
        !headerContent ||
        !curtainSheet ||
        !libraryShowcase ||
        !curtainSheetLower
      ) {
        return;
      }

      const state = sharedStateRef.current;
      const heroH = Math.max(1, heroBlock.offsetHeight);
      const isCompact = window.innerWidth <= 1024;
      const p = Math.max(0, Math.min(1, scrollY / heroH));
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

      const vh = Math.max(1, window.innerHeight);
      const upperRect = curtainSheet.getBoundingClientRect();
      const libRect = libraryShowcase.getBoundingClientRect();
      const lowerRect = curtainSheetLower.getBoundingClientRect();

      const headerMid = 36;
      const overUpperCurtain =
        upperRect.top <= headerMid && upperRect.bottom > headerMid;
      const overLowerCurtain = lowerRect.top <= headerMid;
      setIsScrolledPast(overUpperCurtain || overLowerCurtain);

      const libStart = librarySectionRectRef.current.top - vh;
      const libEnd =
        librarySectionRectRef.current.top + librarySectionRectRef.current.height;
      const libProg = Math.max(
        0,
        Math.min(1, (scrollY - libStart) / Math.max(1, libEnd - libStart))
      );
      state.libraryScrollProgress = libProg;

      const heroVisible = upperRect.top > -16;
      const libVisible = libRect.top < vh + 16 && libRect.bottom > -16;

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

      if (upperRect.top < vh * 0.72) {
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
    [librarySectionRectRef, librarySectionRef, updateReveal]
  );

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
    [initChars]
  );

  const { tickRaf, scrollTo } = useLenisScroll({
    onInit: handleScrollInit,
    onScroll: updateScrollEffects,
    onResize: measureRects,
  });

  const handleIntroComplete = useCallback(() => setIsIntroDone(true), []);
  const handleHeroReveal = useCallback(() => setIsHeroRevealed(true), []);

  const { starOverlayRef, starGroupRef, playIntro } = useIntroTimeline({
    sharedStateRef,
    onIntroComplete: handleIntroComplete,
    onHeroReveal: handleHeroReveal,
  });

  const handleProgress = useCallback((pct: number, label: string) => {
    setLoadingProgress(pct);
    setLoadingLabel(label);
  }, []);

  const handleWorkspaceReady = useCallback(() => {
    setIsLoadingHidden(true);
    playIntro();
  }, [playIntro]);

  const handleLoadError = useCallback(() => {
    setIsLoadingHidden(true);
    setIsIntroDone(true);
    setIsErrorVisible(true);
  }, []);

  return (
    <>
      <a
        className="absolute -top-16 left-4 z-[100] rounded-md bg-ink-forest px-4 py-2.5 font-medium text-on-photo no-underline focus:top-4"
        href="#content"
      >
        {SITE_CHROME.skipLink}
      </a>

      <SiteHeader isScrolledPast={isScrolledPast} onNavigate={scrollTo} />

      <Stage3D
        sharedStateRef={sharedStateRef}
        onProgress={handleProgress}
        onWorkspaceReady={handleWorkspaceReady}
        onLoadError={handleLoadError}
        onTickRaf={tickRaf}
      />

      <StarIntroOverlay
        overlayRef={starOverlayRef}
        starGroupRef={starGroupRef}
        isDone={isIntroDone}
      />

      <ProgressTrack trackRef={progressTrackRef} fillRef={progressFillRef} />

      <LoadingScreen
        isHidden={isLoadingHidden}
        progress={loadingProgress}
        label={loadingLabel}
      />

      <ErrorBanner isVisible={isErrorVisible} />

      <main>
        <HeroSection
          sectionRef={heroSectionRef}
          contentRef={heroContentRef}
          isRevealed={isHeroRevealed}
        />
        <div
          ref={curtainSheetRef}
          className="relative z-[5] bg-plaster shadow-[0_-24px_64px_rgba(18,24,19,0.16),0_24px_64px_rgba(18,24,19,0.14)]"
          id="curtainSheet"
        >
          <EditorialBridgeSection isRevealed={isBridgeRevealed} />
          <SelectedProjectsSection />
        </div>
        <LibraryShowcaseSection
          sectionRef={librarySectionRef}
          textWrapperRef={libraryTextWrapperRef}
          textBaseRef={libraryTextBaseRef}
          textRevealRef={libraryTextRevealRef}
        />
        <ContentSection curtainLowerRef={curtainLowerRef} />
      </main>

      <SiteFooter />
    </>
  );
}
