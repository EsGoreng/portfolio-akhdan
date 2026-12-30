"use client";

import React, { useMemo } from "react";
import {
  EDITORIAL_BRIDGE_CONTENT,
  type EditorialBridgeContent,
} from "@/config/portfolio";
import { FlipText } from "@/components/ui/flip-text";
import { useEndlessCarousel } from "@/hooks/useEndlessCarousel";

interface EditorialBridgeSectionProps {
  curtainRef: React.RefObject<HTMLDivElement | null>;
  isRevealed: boolean;
  content?: EditorialBridgeContent;
}

export function EditorialBridgeSection({
  curtainRef,
  isRevealed,
  content = EDITORIAL_BRIDGE_CONTENT,
}: EditorialBridgeSectionProps) {
  const slideMeta = useMemo(
    () =>
      content.slides.map((slide) => ({
        slide,
        key: slide.titleLines.join("-"),
        label: slide.titleLines.join(" "),
      })),
    [content.slides]
  );

  const {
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
    handlePointerUp,
    handlePointerCancel,
    handleKeyDown,
  } = useEndlessCarousel({
    items: slideMeta,
    isActive: isRevealed,
  });

  return (
    <div
      ref={curtainRef}
      className="relative z-[5] bg-plaster shadow-[0_-24px_64px_rgba(18,24,19,0.16),0_24px_64px_rgba(18,24,19,0.14)]"
      id="curtainSheet"
    >
      <section
        ref={containerRef}
        className={`relative flex min-h-[105dvh] flex-col items-center justify-center overflow-hidden border-b border-line-soft pt-[clamp(96px,12vw,156px)] pb-[clamp(64px,8vw,108px)] text-center${
          isRevealed ? " is-revealed" : ""
        }`}
        id="bridgeSection"
        aria-labelledby="bridgeTitle"
      >
        <span className="absolute top-[clamp(20px,3vw,36px)] left-[clamp(20px,4vw,48px)] text-sm font-medium tracking-[-0.01em] text-ink-muted">
          {content.locationLabel}
        </span>

        <div
          ref={viewportRef}
          data-dragging="false"
          className="w-full cursor-grab touch-pan-y select-none overflow-hidden data-[dragging=true]:cursor-grabbing"
          role="region"
          aria-roledescription="carousel"
          aria-label="Peran dan keahlian"
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onKeyDown={handleKeyDown}
        >
          <div
            ref={trackRef}
            className={`flex w-full ${isTransitioning ? "will-change-transform " : ""}${trackTransitionClass}`}
            style={{
              transform: `translate3d(${-trackIndex * 100}%, 0, 0)`,
            }}
            onTransitionEnd={handleTransitionEnd}
          >
            {extendedItems.map((meta, extIdx) => {
              const { slide, key } = meta;
              const isFirstRealSlide = extIdx === 1;
              const HeadingTag = isFirstRealSlide ? "h2" : "p";
              const isCurrent = extIdx === trackIndex;
              const shouldAnimate = isCurrent && !skipTextAnim;

              return (
                <div
                  key={`${extIdx}-${key}`}
                  className="flex w-full shrink-0 flex-col items-center justify-center px-[clamp(20px,5vw,64px)]"
                  aria-hidden={!isCurrent}
                >
                  <HeadingTag
                    className="m-0 max-w-[14ch] font-sans text-[clamp(2.6rem,8.2vw,6.8rem)] font-bold leading-[0.98] tracking-[-0.035em] text-ink-forest [font-kerning:none]"
                    id={isFirstRealSlide ? "bridgeTitle" : undefined}
                  >
                    {slide.titleLines.map((line, lineIdx) =>
                      shouldAnimate ? (
                        <FlipText
                          key={`flip-${animKey}-${lineIdx}`}
                          as="span"
                          className="block"
                          from="center"
                          origin="bottom"
                          perspective={2400}
                          play={isRevealed}
                          delay={lineIdx * 80}
                          stagger={22}
                          duration={550}
                        >
                          {line}
                        </FlipText>
                      ) : (
                        <span className="block" key={line}>
                          {line}
                        </span>
                      )
                    )}
                  </HeadingTag>
                  <p className="m-0 mt-7 max-w-[48ch] text-[clamp(0.95rem,1.25vw,1.1rem)] text-ink-muted">
                    {slide.caption}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div
          className="mt-10 flex items-center gap-2.5"
          role="tablist"
          aria-label="Pilih peran"
        >
          {slideMeta.map((meta, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={meta.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={meta.label}
                onClick={() => goToIndex(idx)}
                className={`h-2 rounded-full transition-[width,background-color] duration-300 ${
                  isActive
                    ? "w-7 bg-ink-forest"
                    : "w-2 bg-ink-forest/25 hover:bg-ink-forest/50"
                }`}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
}
