import React from "react";
import { Download } from "lucide-react";
import {
  ABOUT_SECTION_CONTENT,
  type AboutSectionContent,
} from "@/config/portfolio";
import { SectionHeader } from "@/components/ui/section-header";

interface AboutSectionProps {
  content?: AboutSectionContent;
}

/**
 * Editorial About section introducing Akhdan Fadhil's multidisciplinary
 * background, education, CV download action, and key highlights.
 */
export function AboutSection({
  content = ABOUT_SECTION_CONTENT,
}: AboutSectionProps) {
  return (
    <section
      className="relative bg-plaster px-[clamp(20px,3vw,48px)] pt-[clamp(64px,7vw,108px)] pb-[clamp(56px,7vw,104px)] text-ink-forest"
      id="about"
      aria-labelledby="aboutTitle"
    >
      <SectionHeader
        headingPrefix={content.headingPrefix}
        headingAccent={content.headingAccent}
        note={content.note}
        headingId="aboutTitle"
        noteMaxWidthClass="max-w-[28ch]"
        className="mb-12"
      />

      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-16">
        <div className="flex flex-col gap-6">
          <p className="m-0 font-sans text-[clamp(1.35rem,2.2vw,1.95rem)] font-normal leading-[1.35] tracking-[-0.02em] text-ink-forest">
            {content.lead}
          </p>

          <div className="flex flex-col gap-4 pt-2">
            {content.paragraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="m-0 max-w-[60ch] text-[clamp(0.95rem,1.05vw,1.05rem)] leading-[1.7] text-ink-muted"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div className="pt-2">
            <div className="flex flex-wrap gap-2">
              {content.disciplines.map((discipline) => (
                <span
                  key={discipline}
                  className="rounded-full border border-line-soft px-3.5 py-1.5 text-xs font-medium text-ink-forest"
                >
                  {discipline}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <a
              href={content.cvDownload.href}
              download={content.cvDownload.fileName}
              data-cursor="download"
              className="inline-flex items-center gap-2.5 rounded-full bg-ink-forest px-5 py-2.5 text-xs font-medium tracking-[0.06em] text-on-photo uppercase no-underline transition-opacity duration-200 hover:opacity-85"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {content.cvDownload.label}
            </a>
          </div>
        </div>

        <div className="flex flex-col">
          <p className="m-0 mb-3 text-xs font-medium tracking-[0.12em] text-ink-muted uppercase">
            {content.educationTitle}
          </p>
          <div className="flex flex-col border-b border-line-soft">
            {content.education.map((edu) => (
              <div
                key={`${edu.institution}-${edu.period}`}
                className="flex flex-col gap-1.5 border-t border-line-soft py-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="m-0 text-sm font-medium text-ink-forest">
                    {edu.degree}
                  </h3>
                  <span className="text-xs font-medium text-ink-muted">
                    {edu.period}
                  </span>
                </div>
                <p className="m-0 text-xs font-medium text-ink-muted">
                  {edu.institution}
                </p>
                {edu.note ? (
                  <p className="m-0 pt-1 text-xs leading-relaxed text-ink-muted">
                    {edu.note}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
