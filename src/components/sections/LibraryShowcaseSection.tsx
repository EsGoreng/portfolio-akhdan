import React from "react";
import {
  LIBRARY_SHOWCASE_CONTENT,
  type LibraryShowcaseContent,
} from "@/config/portfolio";

interface LibraryShowcaseSectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  textWrapperRef: React.RefObject<HTMLDivElement | null>;
  textBaseRef: React.RefObject<HTMLParagraphElement | null>;
  textRevealRef: React.RefObject<HTMLParagraphElement | null>;
  content?: LibraryShowcaseContent;
}

export function LibraryShowcaseSection({
  sectionRef,
  textWrapperRef,
  textBaseRef,
  textRevealRef,
  content = LIBRARY_SHOWCASE_CONTENT,
}: LibraryShowcaseSectionProps) {
  return (
    <section
      ref={sectionRef}
      className="webgl-section-block"
      id="libraryShowcase"
      aria-label={content.ariaLabel}
    >
      <div
        ref={textWrapperRef}
        className="webgl-section-block__text-wrapper"
        id="libraryTextWrapper"
      >
        <div className="webgl-section-block__inner">
          <p
            ref={textBaseRef}
            className="webgl-section-block__text webgl-section-block__text--base"
            id="libraryTextBase"
          >
            {content.lines.map((line) => (
              <span className="text__line" key={line}>
                {line}
              </span>
            ))}
          </p>
          <p
            ref={textRevealRef}
            className="webgl-section-block__text webgl-section-block__text--reveal"
            id="libraryTextReveal"
            aria-hidden="true"
          >
            {content.lines.map((line) => (
              <span className="text__line" key={line}>
                {line}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
