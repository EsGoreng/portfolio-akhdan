import React from "react";
import { CONTENT_SECTION_DATA, type ContentSectionData } from "@/config/portfolio";

interface ContentSectionProps {
  curtainLowerRef: React.RefObject<HTMLDivElement | null>;
  data?: ContentSectionData;
}

export function ContentSection({
  curtainLowerRef,
  data = CONTENT_SECTION_DATA,
}: ContentSectionProps) {
  return (
    <div
      ref={curtainLowerRef}
      className="relative z-[5] bg-plaster shadow-[0_-24px_64px_rgba(18,24,19,0.16)]"
      id="curtainSheetLower"
    >
      <section
        className="bg-plaster px-[clamp(20px,5vw,64px)] py-[clamp(56px,8vw,112px)]"
        id="content"
        aria-labelledby="inspectorTitle"
      >
        <div className="mx-auto grid max-w-[1120px] grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-start gap-[clamp(32px,5vw,72px)] max-lg:grid-cols-1">
          <div>
            <h2
              className="m-0 mb-3.5 font-sans text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.15] tracking-[-0.02em] text-ink-forest"
              id="inspectorTitle"
            >
              {data.heading}
            </h2>
            {data.paragraphs.map((text, idx) => (
              <p
                className="m-0 mb-8 max-w-[52ch] text-base text-ink-muted"
                key={idx}
              >
                {text}
              </p>
            ))}
          </div>

          <aside
            className="rounded-xl border border-line-soft bg-surface p-[clamp(22px,3vw,32px)]"
            aria-labelledby="specTitle"
          >
            <h3
              className="m-0 mb-[18px] flex items-center gap-2.5 font-sans text-xl font-medium text-ink-forest"
              id="specTitle"
            >
              <span
                className="inline-block h-[14px] w-[10px] translate-y-px rounded-t-[6px] rounded-b-[1px] border-[1.5px] border-current opacity-85"
                aria-hidden="true"
              />
              {data.specTitle}
            </h3>
            <dl className="m-0 grid gap-3.5">
              {data.specItems.map(([term, desc]) => (
                <div
                  className="flex items-baseline justify-between gap-4 border-b border-line-soft pb-3 text-[0.9375rem] last:border-b-0 last:pb-0"
                  key={term}
                >
                  <dt className="text-ink-muted">{term}</dt>
                  <dd className="m-0 text-right font-semibold text-ink-forest tabular-nums">
                    {desc}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>
    </div>
  );
}
