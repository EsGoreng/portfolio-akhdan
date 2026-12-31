"use client";

import React, { useCallback, useRef, useState } from "react";
import { LOADING_CONFIG, SITE_CHROME } from "@/config/site";
import type { EditorialBridgeContent } from "@/config/portfolio";
import { useIntroTimeline } from "@/hooks/useIntroTimeline";
import { usePortfolioScroll } from "@/hooks/usePortfolioScroll";
import type { StageSharedState } from "@/types/stage3d";
import { ErrorBanner } from "@/components/layout/ErrorBanner";
import { LoadingScreen } from "@/components/layout/LoadingScreen";
import { ProgressTrack } from "@/components/layout/ProgressTrack";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { StarIntroOverlay } from "@/components/layout/StarIntroOverlay";
import { CursorBubble } from "@/components/ui/cursor-bubble";
import { HeroSection } from "@/components/sections/HeroSection";
import { LibraryShowcaseSection } from "@/components/sections/LibraryShowcaseSection";
import { OutdoorShowcaseSection } from "@/components/sections/OutdoorShowcaseSection";
import { RoleSection } from "@/components/sections/RoleSection";
import { Stage3D } from "./Stage3D";

interface PortfolioExperienceProps {
  brandName?: string;
  roleContent?: EditorialBridgeContent;
  aboutSlot: React.ReactNode;
  selectedProjectsSlot: React.ReactNode;
  contentSlot: React.ReactNode;
  lowerCurtainSlot: React.ReactNode;
  contactSlot: React.ReactNode;
  footerSlot: React.ReactNode;
}

export function PortfolioExperience({
  brandName,
  roleContent,
  aboutSlot,
  selectedProjectsSlot,
  contentSlot,
  lowerCurtainSlot,
  contactSlot,
  footerSlot,
}: PortfolioExperienceProps) {
  const [loadingProgress, setLoadingProgress] = useState<number>(
    LOADING_CONFIG.initialProgress
  );
  const [loadingLabel, setLoadingLabel] = useState<string>(
    LOADING_CONFIG.initialLabel
  );
  const [isLoadingHidden, setIsLoadingHidden] = useState(false);
  const [isIntroDone, setIsIntroDone] = useState(false);
  const [isErrorVisible, setIsErrorVisible] = useState(false);
  const [isHeroRevealed, setIsHeroRevealed] = useState(false);

  const sharedStateRef = useRef<StageSharedState>({
    parallaxEnabled: true,
    parallaxScale: 1.0,
    particlesEnabled: true,
    cloudsEnabled: true,
    beamsEnabled: true,
    scrollProgress: 0,
    libraryScrollProgress: 0,
    outdoorScrollProgress: 0,
    activeStageScene: "workspace",
    stageRenderActive: true,
    introOffsetZ: 2.4,
    introFovOffset: 14.0,
    prefersReducedMotion: false,
  });

  const {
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
  } = usePortfolioScroll(sharedStateRef);

  const handleIntroComplete = useCallback(() => setIsIntroDone(true), []);
  const handleHeroReveal = useCallback(() => setIsHeroRevealed(true), []);

  const { overlayRef, starGroupRef, playIntro } = useIntroTimeline({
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

      <SiteHeader
        brandName={brandName}
        isScrolledPast={isScrolledPast}
        onNavigate={scrollTo}
      />

      <Stage3D
        sharedStateRef={sharedStateRef}
        onProgress={handleProgress}
        onWorkspaceReady={handleWorkspaceReady}
        onLoadError={handleLoadError}
        onTickRaf={tickRaf}
      />

      <StarIntroOverlay
        overlayRef={overlayRef}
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

      <CursorBubble />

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
          <RoleSection isRevealed={isBridgeRevealed} content={roleContent} />
          {aboutSlot}
        </div>
        <LibraryShowcaseSection
          sectionRef={librarySectionRef}
          textWrapperRef={libraryTextWrapperRef}
          textBaseRef={libraryTextBaseRef}
          textRevealRef={libraryTextRevealRef}
        />
        <div
          ref={curtainMiddleRef}
          className="relative z-[5] bg-plaster shadow-[0_-24px_64px_rgba(18,24,19,0.16),0_24px_64px_rgba(18,24,19,0.14)]"
          id="curtainSheetMiddle"
        >
          {selectedProjectsSlot}
          {contentSlot}
        </div>
        <OutdoorShowcaseSection
          sectionRef={outdoorSectionRef}
          textWrapperRef={outdoorTextWrapperRef}
          textBaseRef={outdoorTextBaseRef}
          textRevealRef={outdoorTextRevealRef}
        />
        <div
          ref={curtainLowerRef}
          className="relative z-[5] bg-plaster shadow-[0_-24px_64px_rgba(18,24,19,0.16)]"
          id="curtainSheetLower"
        >
          {lowerCurtainSlot}
          {contactSlot}
        </div>
      </main>

      {footerSlot}
    </>
  );
}
