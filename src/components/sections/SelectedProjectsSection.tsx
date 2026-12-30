"use client";

import React, { memo, useCallback, useEffect, useRef } from "react";
import {
  SELECTED_PROJECTS_CONTENT,
  type SelectedProjectItem,
  type SelectedProjectsContent,
} from "@/config/portfolio";

interface SelectedProjectsSectionProps {
  content?: SelectedProjectsContent;
}

interface ProjectMediaSliderProps {
  project: SelectedProjectItem;
}

interface CardMetrics {
  center: number;
}

/**
 * Horizontal grab-to-drag media strip inspired by leoparpeix.com .projectBlock__slider.
 * Uses a single frame-rate-independent rAF lerp loop with inertia projection and
 * cached card metrics so dragging and parallax run smoothly without layout thrashing.
 */
const ProjectMediaSlider = memo(function ProjectMediaSlider({
  project,
}: ProjectMediaSliderProps) {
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

  // Apply transform to track and parallax shift to inner media using cached layout metrics only.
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
      const shiftX = Math.round(norm * -600) / 100; // 2 decimal precision
      if (lastShiftsRef.current[i] === shiftX) continue;
      lastShiftsRef.current[i] = shiftX;
      mediaEl.style.transform = `translate3d(${shiftX}%, 0, 0) scale(1.18)`;
    }
  }, []);

  const measureMetrics = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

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
  }, [applyTransforms]);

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

      // Higher stiffness while actively dragging for crisp tracking; softer ease-out when gliding.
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

  // Initial measurement, rAF-throttled resize/ResizeObserver, and non-passive wheel listener.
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
      // Allow natural trackpad horizontal swipe without hijacking vertical page scroll.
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

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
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
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const now = performance.now();
    const dt = now - lastTimeRef.current;
    if (dt > 0) {
      const instantVelocity = (e.clientX - lastXRef.current) / dt;
      // Exponentially smooth velocity to avoid jittery release throws.
      velocityRef.current = velocityRef.current * 0.65 + instantVelocity * 0.35;
      lastXRef.current = e.clientX;
      lastTimeRef.current = now;
    }

    const dx = e.clientX - startXRef.current;
    const raw = startTargetRef.current + dx;
    const maxOffset = metricsRef.current.maxOffset;

    // Soft rubber-band resistance past either boundary.
    if (raw > 0) {
      targetOffsetRef.current = raw * 0.25;
    } else if (raw < -maxOffset) {
      targetOffsetRef.current = -maxOffset + (raw + maxOffset) * 0.25;
    } else {
      targetOffsetRef.current = raw;
    }
    startLoop();
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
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

    // Project inertia glide and magnetically snap to the nearest project item.
    const idleMs = performance.now() - lastTimeRef.current;
    const activeVelocity = idleMs < 80 ? velocityRef.current : 0;
    const clampedVelocity = Math.max(-2.4, Math.min(2.4, activeVelocity));
    const projected = clampOffset(
      targetOffsetRef.current + clampedVelocity * 280
    );

    const { snapPoints } = metricsRef.current;
    let targetSnapIdx = findNearestSnapIndex(projected);

    // Ensure crisp flicks pull cleanly to the adjacent item even on short drags.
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
  };

  return (
    <div
      ref={viewportRef}
      data-dragging="false"
      className="w-full cursor-grab touch-pan-y select-none overflow-hidden data-[dragging=true]:cursor-grabbing"
      role="region"
      aria-roledescription="slider"
      aria-label={`Media preview for ${project.name}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
    >
      <div
        ref={trackRef}
        className="flex w-fit gap-4 px-[clamp(20px,3vw,48px)] max-lg:gap-3"
      >
        {project.medias.map((media, idx) => (
          <div
            key={media.label}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className="relative h-[41.9vw] max-h-[640px] w-[72.6vw] max-w-[1120px] shrink-0 overflow-hidden rounded-[6px] max-md:h-[190px] max-md:w-[300px]"
            style={
              media.imageUrl
                ? undefined
                : { background: media.placeholderBg, color: media.placeholderInk }
            }
          >
            {media.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={(el) => {
                  mediaRefs.current[idx] = el;
                }}
                src={media.imageUrl}
                alt={media.label}
                width={1200}
                height={700}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="pointer-events-none block size-full object-cover"
                style={{ transform: "translate3d(0%, 0, 0) scale(1.18)" }}
              />
            ) : (
              <div
                ref={(el) => {
                  mediaRefs.current[idx] = el;
                }}
                className="flex size-full flex-col justify-between p-[clamp(20px,3.2vw,44px)]"
                style={{ transform: "translate3d(0%, 0, 0) scale(1.18)" }}
              >
                <span className="text-[clamp(11px,0.9vw,14px)] font-medium tracking-[0.02em] uppercase opacity-75">
                  {media.label}
                </span>
                <div>
                  <p className="m-0 font-sans text-[clamp(20px,2.8vw,44px)] font-semibold leading-[1.08] tracking-[-0.025em]">
                    {project.name}
                  </p>
                  {media.caption ? (
                    <p className="m-0 mt-2 max-w-[44ch] text-[clamp(12px,1.05vw,16px)] opacity-80">
                      {media.caption}
                    </p>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
});

/**
 * Editorial Selected Projects section modeled after leoparpeix.com.
 * Features a 12-column title row, draggable horizontal media sliders, and a 2-row metadata grid.
 */
export const SelectedProjectsSection = memo(function SelectedProjectsSection({
  content = SELECTED_PROJECTS_CONTENT,
}: SelectedProjectsSectionProps) {
  return (
    <section
      className="relative bg-plaster pt-[clamp(64px,7vw,108px)] pb-[clamp(48px,6vw,96px)] text-ink-forest"
      id="selectedProjects"
      aria-labelledby="selectedProjectsTitle"
    >
      {/* Section Heading: aligned to col 2/12 on desktop, col 1/9 on compact */}
      <div className="mb-[clamp(24px,2.2vw,36px)] grid grid-cols-12 gap-x-[1.3888888889vw] px-[clamp(20px,3vw,48px)] max-lg:grid-cols-8 max-lg:gap-x-2">
        <h2
          id="selectedProjectsTitle"
          className="col-[2/12] m-0 font-sans text-[clamp(20px,2.36vw,38px)] font-medium leading-[1.1] tracking-[-0.02em] text-ink-forest max-lg:col-[1/9]"
        >
          {content.title}
        </h2>
      </div>

      {/* Project Blocks */}
      <div className="flex flex-col">
        {content.items.map((project, idx) => {
          const isLast = idx === content.items.length - 1;
          return (
            <article
              key={project.number}
              className={`relative [contain-intrinsic-size:auto_760px] [content-visibility:auto] ${
                isLast ? "pb-0" : "pb-[clamp(56px,8.5vw,148px)]"
              }`}
            >
              <ProjectMediaSlider project={project} />

              {/* Metadata Grid */}
              <div className="mt-5 px-[clamp(20px,3vw,48px)] font-sans text-[clamp(14px,0.97vw,16px)] leading-[1.25] text-ink-forest">
                {/* Top Row */}
                <div className="grid grid-cols-12 items-start gap-x-[1.3888888889vw] max-lg:grid-cols-8 max-lg:gap-x-2 max-lg:gap-y-4">
                  {/* Index + Project Name + Type */}
                  <div className="col-[1/4] flex items-baseline gap-1.5 max-lg:col-[1/9]">
                    <span className="mr-6 shrink-0 tabular-nums max-md:mr-3">
                      {project.number}
                    </span>
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="font-medium">{project.name}</span>
                      <span className="opacity-35">{project.type}</span>
                    </div>
                  </div>

                  {/* Recognitions (desktop) */}
                  <div className="col-[4/6] flex flex-col max-lg:hidden">
                    {project.recognitions?.map((rec) => (
                      <span key={rec}>{rec}</span>
                    ))}
                  </div>

                  {/* Date / Year (desktop) */}
                  <div className="col-[7/9] tabular-nums max-lg:hidden">
                    {project.year}
                  </div>

                  {/* Link (mobile only) */}
                  <div className="hidden max-lg:col-[1/5] max-lg:flex max-lg:self-end">
                    {project.projectLink ? (
                      <a
                        href={project.projectLink.url}
                        className="font-medium underline underline-offset-[3px] transition-opacity duration-200 hover:opacity-65"
                      >
                        {project.projectLink.text}
                      </a>
                    ) : null}
                  </div>

                  {/* Team & Agency */}
                  <div className="col-[10/13] flex flex-col max-lg:col-[5/9] max-lg:self-end max-lg:text-right">
                    <span>{project.teamText}</span>
                    {project.agency ? (
                      project.agency.url ? (
                        <a
                          href={project.agency.url}
                          target="_blank"
                          rel="noreferrer"
                          className="w-fit opacity-60 transition-opacity duration-200 hover:opacity-100 max-lg:ml-auto"
                        >
                          {project.agency.name}
                        </a>
                      ) : (
                        <span className="opacity-60">{project.agency.name}</span>
                      )
                    ) : null}
                  </div>
                </div>

                {/* Bottom Row (desktop) */}
                <div className="mt-8 grid grid-cols-12 items-end gap-x-[1.3888888889vw] max-lg:hidden">
                  <div className="col-[1/10] flex items-baseline gap-1.5">
                    <span
                      className="invisible mr-6 shrink-0 tabular-nums"
                      aria-hidden="true"
                    >
                      {project.number}
                    </span>
                    {project.projectLink ? (
                      <a
                        href={project.projectLink.url}
                        className="font-medium underline underline-offset-[3px] transition-opacity duration-200 hover:opacity-65"
                      >
                        {project.projectLink.text}
                      </a>
                    ) : null}
                  </div>

                  <div className="col-[10/13] flex flex-col">
                    <span className="mb-1 opacity-35">{project.rolesLabel}</span>
                    {project.roles.map((role) => (
                      <span key={role}>{role}</span>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
});
