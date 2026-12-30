"use client";

import React, { memo } from "react";
import type { SelectedProjectItem } from "@/config/portfolio";
import { useDragInertiaSlider } from "@/hooks/useDragInertiaSlider";

interface ProjectMediaSliderProps {
  project: SelectedProjectItem;
}

export const ProjectMediaSlider = memo(function ProjectMediaSlider({
  project,
}: ProjectMediaSliderProps) {
  const {
    viewportRef,
    trackRef,
    cardRefs,
    mediaRefs,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
  } = useDragInertiaSlider(project.medias.length);

  return (
    <div
      ref={viewportRef}
      data-dragging="false"
      data-cursor="drag"
      className="w-full cursor-grab touch-pan-y select-none overflow-hidden data-[dragging=true]:cursor-grabbing"
      role="region"
      aria-roledescription="slider"
      aria-label={`Media preview for ${project.name}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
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
