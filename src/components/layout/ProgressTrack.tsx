import React from "react";

interface ProgressTrackProps {
  trackRef: React.RefObject<HTMLDivElement | null>;
  fillRef: React.RefObject<HTMLDivElement | null>;
}

export function ProgressTrack({ trackRef, fillRef }: ProgressTrackProps) {
  return (
    <div
      ref={trackRef}
      className="progress-track"
      id="progressTrack"
      aria-hidden="true"
    >
      <div ref={fillRef} className="progress-fill" id="progressFill" />
    </div>
  );
}
