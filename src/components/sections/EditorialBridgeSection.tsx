"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  EDITORIAL_BRIDGE_CONTENT,
  type EditorialBridgeContent,
} from "@/config/portfolio";
import { FlipText } from "@/components/ui/flip-text";
import { TextRoll } from "@/components/ui/text-roll";

interface EditorialBridgeSectionProps {
  curtainRef: React.RefObject<HTMLDivElement | null>;
  isRevealed: boolean;
  content?: EditorialBridgeContent;
}

type SlideAnimation =
  | { kind: "text-roll" }
  | {
      kind: "flip-text";
      from: "first" | "last" | "center";
      origin: "center" | "bottom" | "top";
    };

const FLIP_FROMS: ReadonlyArray<"first" | "last" | "center"> = [
  "first",
  "last",
  "center",
];
const FLIP_ORIGINS: ReadonlyArray<"center" | "bottom" | "top"> = [
  "center",
  "bottom",
  "top",
];

function pickRandomAnimation(): SlideAnimation {
  if (Math.random() < 0.5) {
    return { kind: "text-roll" };
  }
  return {
    kind: "flip-text",
    from: FLIP_FROMS[Math.floor(Math.random() * FLIP_FROMS.length)],
    origin: FLIP_ORIGINS[Math.floor(Math.random() * FLIP_ORIGINS.length)],
  };
}

const DRAG_THRESHOLD_PX = 50;
const AUTO_SLIDE_MS = 3000;

export function EditorialBridgeSection({
  curtainRef,
  isRevealed,
  content = EDITORIAL_BRIDGE_CONTENT,
}: EditorialBridgeSectionProps) {
  const slides = content.slides;
  const totalSlides = slides.length;

  // Clone last slide at index 0 and first slide at index totalSlides + 1
  // so dragging or stepping past either end glides seamlessly without rewinding.
  const extendedSlides = useMemo(
    () => [slides[totalSlides - 1], ...slides, slides[0]],
    [slides, totalSlides]
  );

  // trackIndex: 1..totalSlides are real slides; 0 is last-clone; totalSlides + 1 is first-clone
  const [trackIndex, setTrackIndex] = useState(1);
  const [isInstantJump, setIsInstantJump] = useState(false);
  const [skipTextAnim, setSkipTextAnim] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const [slideAnim, setSlideAnim] = useState<SlideAnimation>({
    kind: "flip-text",
    from: "center",
    origin: "center",
  });
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const pointerStartXRef = useRef<number | null>(null);
  const pointerIdRef = useRef<number | null>(null);

  const activeRealIndex =
    (((trackIndex - 1) % totalSlides) + totalSlides) % totalSlides;

  // Re-enable CSS transition on the frame after an instant boundary teleport
  useEffect(() => {
    if (!isInstantJump) return;
    const rafId = requestAnimationFrame(() => {
      setIsInstantJump(false);
    });
    return () => cancelAnimationFrame(rafId);
  }, [isInstantJump]);

  const stepBy = useCallback(
    (delta: 1 | -1) => {
      setIsInstantJump(false);
      setSkipTextAnim(false);
      setSlideAnim(pickRandomAnimation());
      setAnimKey((k) => k + 1);
      setTrackIndex((prev) => {
        // Normalize if user triggers another step while still on a clone
        let base = prev;
        if (base <= 0) base = totalSlides;
        else if (base >= totalSlides + 1) base = 1;
        return base + delta;
      });
    },
    [totalSlides]
  );

  // Auto-advance every 3 seconds when visible and not actively dragging
  useEffect(() => {
    if (!isRevealed || isDragging || totalSlides <= 1) return;
    const timerId = window.setTimeout(() => {
      stepBy(1);
    }, AUTO_SLIDE_MS);
    return () => window.clearTimeout(timerId);
  }, [isRevealed, isDragging, trackIndex, totalSlides, stepBy]);

  const goToRealIndex = useCallback(
    (targetRealIndex: number) => {
      const targetTrack = targetRealIndex + 1;
      if (targetRealIndex === activeRealIndex) return;
      setIsInstantJump(false);
      setSkipTextAnim(false);
      setSlideAnim(pickRandomAnimation());
      setAnimKey((k) => k + 1);
      setTrackIndex(targetTrack);
    },
    [activeRealIndex]
  );

  const handleTrackTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
    if (trackIndex === 0) {
      setIsInstantJump(true);
      setSkipTextAnim(true);
      setTrackIndex(totalSlides);
    } else if (trackIndex === totalSlides + 1) {
      setIsInstantJump(true);
      setSkipTextAnim(true);
      setTrackIndex(1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;

    // If pointer grabs while resting on a clone, normalize silently before dragging
    if (trackIndex === 0) {
      setIsInstantJump(true);
      setSkipTextAnim(true);
      setTrackIndex(totalSlides);
    } else if (trackIndex === totalSlides + 1) {
      setIsInstantJump(true);
      setSkipTextAnim(true);
      setTrackIndex(1);
    }

    pointerStartXRef.current = e.clientX;
    pointerIdRef.current = e.pointerId;
    setIsDragging(true);
    setDragOffset(0);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartXRef.current === null) return;
    setDragOffset(e.clientX - pointerStartXRef.current);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartXRef.current === null) return;
    const dx = e.clientX - pointerStartXRef.current;

    if (pointerIdRef.current !== null) {
      try {
        e.currentTarget.releasePointerCapture(pointerIdRef.current);
      } catch {
        // Ignore if pointer capture was already released
      }
    }

    pointerStartXRef.current = null;
    pointerIdRef.current = null;
    setIsDragging(false);
    setDragOffset(0);

    if (dx <= -DRAG_THRESHOLD_PX) {
      stepBy(1);
    } else if (dx >= DRAG_THRESHOLD_PX) {
      stepBy(-1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1);
    }
  };

  return (
    <div
      ref={curtainRef}
      className="relative z-[5] bg-plaster shadow-[0_-24px_64px_rgba(18,24,19,0.16),0_24px_64px_rgba(18,24,19,0.14)]"
      id="curtainSheet"
    >
      <section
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
          className={`w-full touch-pan-y select-none overflow-hidden ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          role="region"
          aria-roledescription="carousel"
          aria-label="Peran dan keahlian"
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onKeyDown={handleKeyDown}
        >
          <div
            className={`flex w-full will-change-transform ${
              isDragging || isInstantJump
                ? "transition-none"
                : "transition-transform duration-[900ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
            }`}
            style={{
              transform: `translate3d(calc(${-trackIndex * 100}% + ${dragOffset}px), 0, 0)`,
            }}
            onTransitionEnd={handleTrackTransitionEnd}
          >
            {extendedSlides.map((slide, extIdx) => {
              const isFirstRealSlide = extIdx === 1;
              const HeadingTag = isFirstRealSlide ? "h2" : "p";
              const isCurrentTrackItem = extIdx === trackIndex;
              const shouldAnimate = isCurrentTrackItem && !skipTextAnim;

              return (
                <div
                  key={`${extIdx}-${slide.titleLines.join("-")}`}
                  className={`flex w-full shrink-0 flex-col items-center justify-center px-[clamp(20px,5vw,64px)] ${
                    isInstantJump
                      ? "transition-none"
                      : "transition-opacity duration-[900ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
                  } ${
                    isCurrentTrackItem || isDragging
                      ? "opacity-100"
                      : "opacity-35"
                  }`}
                  aria-hidden={!isCurrentTrackItem}
                >
                  <HeadingTag
                    className="m-0 max-w-[14ch] font-sans text-[clamp(2.6rem,8.2vw,6.8rem)] font-bold leading-[0.98] tracking-[-0.035em] text-ink-forest [font-kerning:none]"
                    id={isFirstRealSlide ? "bridgeTitle" : undefined}
                  >
                    {slide.titleLines.map((line, lineIdx) => {
                      if (!shouldAnimate) {
                        return (
                          <span className="block" key={line}>
                            {line}
                          </span>
                        );
                      }

                      if (slideAnim.kind === "text-roll") {
                        return (
                          <TextRoll
                            key={`roll-${animKey}-${lineIdx}`}
                            className="block"
                            duration={0.42}
                            transition={{ ease: [0.22, 1, 0.36, 1] }}
                            getEnterDelay={(i) => lineIdx * 0.06 + i * 0.024}
                            getExitDelay={(i) =>
                              lineIdx * 0.06 + i * 0.024 + 0.12
                            }
                          >
                            {line}
                          </TextRoll>
                        );
                      }

                      return (
                        <FlipText
                          key={`flip-${animKey}-${lineIdx}`}
                          as="span"
                          className="block"
                          from={slideAnim.from}
                          origin={slideAnim.origin}
                          play={isRevealed}
                          delay={lineIdx * 80}
                          stagger={24}
                          duration={650}
                        >
                          {line}
                        </FlipText>
                      );
                    })}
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
          {slides.map((slide, idx) => {
            const isActive = idx === activeRealIndex;
            return (
              <button
                key={slide.titleLines.join("-")}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={slide.titleLines.join(" ")}
                onClick={() => goToRealIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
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
