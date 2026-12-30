import React from "react";

interface StarIntroOverlayProps {
  overlayRef: React.RefObject<SVGSVGElement | null>;
  starGroupRef: React.RefObject<SVGGElement | null>;
  isDone: boolean;
}

export function StarIntroOverlay({
  overlayRef,
  starGroupRef,
  isDone,
}: StarIntroOverlayProps) {
  return (
    <svg
      ref={overlayRef}
      className={`pointer-events-none fixed inset-0 z-[65] size-full motion-reduce:hidden ${
        isDone ? "hidden" : "block"
      }`}
      id="starIntroOverlay"
      viewBox="-500 -500 1000 1000"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <mask
          id="starHoleMask"
          maskUnits="userSpaceOnUse"
          x="-4000"
          y="-4000"
          width="8000"
          height="8000"
        >
          <rect x="-4000" y="-4000" width="8000" height="8000" fill="#ffffff" />
          <g
            ref={starGroupRef}
            id="starShapeGroup"
            transform="translate(0 780) rotate(-28) scale(0.72)"
          >
            <path
              fill="#000000"
              d="M -8.56 -102.06 Q 0.00 -122.00 8.56 -102.06 L 24.36 -65.25 Q 32.92 -45.30 54.53 -43.33 L 94.42 -39.68 Q 116.03 -37.70 99.71 -23.40 L 69.58 3.00 Q 53.26 17.30 58.06 38.47 L 66.91 77.54 Q 71.71 98.70 53.07 87.60 L 18.64 67.10 Q 0.00 56.00 -18.64 67.10 L -53.07 87.60 Q -71.71 98.70 -66.91 77.54 L -58.06 38.47 Q -53.26 17.30 -69.58 3.00 L -99.71 -23.40 Q -116.03 -37.70 -94.42 -39.68 L -54.53 -43.33 Q -32.92 -45.30 -24.36 -65.25 Z"
            />
          </g>
        </mask>
      </defs>
      <rect
        x="-4000"
        y="-4000"
        width="8000"
        height="8000"
        fill="#F4EFE6"
        mask="url(#starHoleMask)"
      />
    </svg>
  );
}
