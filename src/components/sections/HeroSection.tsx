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
      className="header-block"
      id="hero"
      aria-label={content.ariaLabel}
    >
      <div
        ref={contentRef}
        className={`header-block__content${isRevealed ? " is-revealed" : ""}`}
        id="headerContent"
      >
        <h1 className="header-description" id="heroDesc">
          {content.headlineLines.map((line, idx) => (
            <span className="line-mask" key={line}>
              <span className="line-inner" data-line-idx={idx}>
                {line}
              </span>
            </span>
          ))}
        </h1>
        <p className="header-scroll-indication" id="heroScrollCue">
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
