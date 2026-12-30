import React from "react";
import {
  EDITORIAL_BRIDGE_CONTENT,
  type EditorialBridgeContent,
} from "@/config/portfolio";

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
  return (
    <div
      ref={curtainRef}
      className="relative z-[5] bg-plaster shadow-[0_-24px_64px_rgba(18,24,19,0.16),0_24px_64px_rgba(18,24,19,0.14)]"
      id="curtainSheet"
    >
      <section
        className={`relative flex min-h-[105dvh] flex-col items-center justify-center border-b border-line-soft px-[clamp(20px,5vw,64px)] pt-[clamp(96px,12vw,156px)] pb-[clamp(64px,8vw,108px)] text-center${
          isRevealed ? " is-revealed" : ""
        }`}
        id="bridgeSection"
        aria-labelledby="bridgeTitle"
      >
        <span className="absolute top-[clamp(20px,3vw,36px)] left-[clamp(20px,4vw,48px)] text-sm font-medium tracking-[-0.01em] text-ink-muted">
          {content.locationLabel}
        </span>
        <h2
          className="m-0 max-w-[14ch] font-sans text-[clamp(2.6rem,8.2vw,6.8rem)] font-bold leading-[0.98] tracking-[-0.035em] text-ink-forest"
          id="bridgeTitle"
        >
          {content.titleLines.map((line, idx) => (
            <span className="line-mask" key={line}>
              <span className="line-inner" data-line-idx={idx}>
                {line}
              </span>
            </span>
          ))}
        </h2>
        <p className="m-0 mt-7 max-w-[48ch] text-[clamp(0.95rem,1.25vw,1.1rem)] text-ink-muted">
          {content.caption}
        </p>
      </section>
    </div>
  );
}
