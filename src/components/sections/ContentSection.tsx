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
      className="curtain-sheet curtain-sheet--lower"
      id="curtainSheetLower"
    >
      <section
        className="inspector-section"
        id="content"
        aria-labelledby="inspectorTitle"
      >
        <div className="inspector-inner">
          <div>
            <h2 className="section-heading" id="inspectorTitle">
              {data.heading}
            </h2>
            {data.paragraphs.map((text, idx) => (
              <p className="section-lead" key={idx}>
                {text}
              </p>
            ))}
          </div>

          <aside className="spec-panel" aria-labelledby="specTitle">
            <h3 className="spec-panel-title" id="specTitle">
              <span className="brand-arch" aria-hidden="true" />
              {data.specTitle}
            </h3>
            <dl className="spec-list">
              {data.specItems.map(([term, desc]) => (
                <div className="spec-row" key={term}>
                  <dt>{term}</dt>
                  <dd>{desc}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>
    </div>
  );
}
