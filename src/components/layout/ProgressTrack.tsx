import React from "react";

interface ProgressTrackProps {
  trackRef: React.RefObject<HTMLDivElement | null>;
  fillRef: React.RefObject<HTMLDivElement | null>;
}

export function ProgressTrack({ trackRef, fillRef }: ProgressTrackProps) {
  return (
    <div
      ref={trackRef}
      className="fixed inset-x-0 bottom-0 z-[25] h-[3px] bg-line-soft transition-opacity duration-250 ease-in-out data-[hidden=true]:pointer-events-none data-[hidden=true]:opacity-0"
      id="progressTrack"
      aria-hidden="true"
    >
      <div
        ref={fillRef}
        className="size-full origin-left scale-x-0 bg-accent-walnut"
        id="progressFill"
      />
    </div>
  );
}
