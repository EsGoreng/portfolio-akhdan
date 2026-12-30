import React from "react";
import { HERO_CONTENT, type HeroContent } from "@/config/portfolio";

interface HeroSectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  isRevealed: boolean;
  content?: HeroContent;
}

export function HeroSection({
  sectionRef,
  contentRef,
  isRevealed,
  content = HERO_CONTENT,
}: HeroSectionProps) {
  return (
    <section
      ref={sectionRef}
      className="pointer-events-none relative z-[2] h-[200dvh] w-full overflow-hidden text-ink-forest max-lg:h-[115dvh]"
      id="hero"
      aria-label={content.ariaLabel}
    >
      <div
        ref={contentRef}
        className={`hero-content-glow absolute bottom-[calc(100dvh+52px)] left-[clamp(24px,11vw,180px)] z-[2] flex w-[clamp(250px,24vw,400px)] origin-left flex-col text-ink-forest max-lg:bottom-[calc(15dvh+42px)] max-lg:left-6 max-[680px]:bottom-[calc(15dvh+56px)] max-[680px]:left-5 max-[680px]:w-[min(280px,calc(100vw-40px))]${
          isRevealed ? " is-revealed" : ""
        }`}
        id="headerContent"
      >
        <h1
          className="m-0 font-sans text-[clamp(22px,1.7vw,32px)] font-medium leading-[1.22] tracking-[-0.015em] text-ink-forest"
          id="heroDesc"
        >
          {content.headlineLines.map((line, idx) => (
            <span className="line-mask" key={line}>
              <span className="line-inner" data-line-idx={idx}>
                {line}
              </span>
            </span>
          ))}
        </h1>
        <p
          className="m-0 mt-5 font-sans text-[clamp(13px,0.98vw,16px)] font-medium leading-[1.1] text-ink-muted"
          id="heroScrollCue"
        >
          <span className="line-mask">
            <span
              className="line-inner"
              data-line-idx={content.headlineLines.length}
            >
              {content.scrollCue}
            </span>
          </span>
        </p>
      </div>
    </section>
  );
}
