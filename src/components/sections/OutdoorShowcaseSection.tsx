import React from "react";
import {
  OUTDOOR_SHOWCASE_CONTENT,
  type OutdoorShowcaseContent,
} from "@/config/portfolio";

interface OutdoorShowcaseSectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  textWrapperRef: React.RefObject<HTMLDivElement | null>;
  textBaseRef: React.RefObject<HTMLParagraphElement | null>;
  textRevealRef: React.RefObject<HTMLParagraphElement | null>;
  content?: OutdoorShowcaseContent;
}

export function OutdoorShowcaseSection({
  sectionRef,
  textWrapperRef,
  textBaseRef,
  textRevealRef,
  content = OUTDOOR_SHOWCASE_CONTENT,
}: OutdoorShowcaseSectionProps) {
  const sharedTextClass =
    "m-0 w-full font-sans text-[clamp(40px,7.6vw,178px)] font-semibold leading-[0.88] tracking-[-0.03em] text-on-photo uppercase [text-shadow:0_4px_28px_rgba(14,24,17,0.24)]";

  return (
    <section
      ref={sectionRef}
      className="pointer-events-none relative isolate z-[2] grid h-[200dvh] w-full grid-rows-1 max-lg:h-[150dvh]"
      id="outdoorShowcase"
      aria-label={content.ariaLabel}
    >
      <div
        ref={textWrapperRef}
        className="relative z-[1] col-span-full row-start-1 grid h-fit grid-cols-12 items-center gap-x-[1.3888888889vw] self-center px-[clamp(20px,3vw,48px)] max-lg:grid-cols-8 max-lg:gap-x-2"
        id="outdoorTextWrapper"
      >
        <div className="relative col-[2/13] w-full max-w-[62.8472222222vw] max-lg:col-[1/9] max-lg:max-w-[min(90vw,560px)] max-lg:justify-self-center max-lg:text-center">
          <p
            ref={textBaseRef}
            className={`${sharedTextClass} relative z-0`}
            id="outdoorTextBase"
          >
            {content.lines.map((line) => (
              <span className="text__line block" key={line}>
                {line}
              </span>
            ))}
          </p>
          <p
            ref={textRevealRef}
            className={`${sharedTextClass} pointer-events-none absolute top-0 left-0 z-[1]`}
            id="outdoorTextReveal"
            aria-hidden="true"
          >
            {content.lines.map((line) => (
              <span className="text__line block" key={line}>
                {line}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
