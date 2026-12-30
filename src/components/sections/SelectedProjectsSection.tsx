import React, { memo } from "react";
import {
  SELECTED_PROJECTS_CONTENT,
  type SelectedProjectsContent,
} from "@/config/portfolio";
import { SectionHeader } from "@/components/ui/section-header";
import { ProjectMediaSlider } from "./selected-projects/ProjectMediaSlider";
import { ProjectMetadata } from "./selected-projects/ProjectMetadata";

interface SelectedProjectsSectionProps {
  content?: SelectedProjectsContent;
}

/**
 * Editorial Selected Projects section featuring a reusable header,
 * draggable horizontal media sliders, and a 2-row metadata grid.
 */
export const SelectedProjectsSection = memo(function SelectedProjectsSection({
  content = SELECTED_PROJECTS_CONTENT,
}: SelectedProjectsSectionProps) {
  return (
    <section
      className="relative bg-plaster pt-[clamp(64px,7vw,108px)] pb-[clamp(48px,6vw,96px)] text-ink-forest"
      id="selectedProjects"
      aria-labelledby="selectedProjectsTitle"
    >
      <div className="mb-10 px-[clamp(20px,3vw,48px)]">
        <SectionHeader
          eyebrow={content.eyebrow}
          headingPrefix={content.headingPrefix}
          headingAccent={content.headingAccent}
          note={content.note}
          headingId="selectedProjectsTitle"
        />
      </div>

      <div className="flex flex-col">
        {content.items.map((project, idx) => {
          const isLast = idx === content.items.length - 1;
          return (
            <article
              key={project.number}
              className={`relative [contain-intrinsic-size:auto_760px] [content-visibility:auto] ${
                isLast ? "pb-0" : "pb-[clamp(56px,8.5vw,148px)]"
              }`}
            >
              <ProjectMediaSlider project={project} />
              <ProjectMetadata project={project} />
            </article>
          );
        })}
      </div>
    </section>
  );
});
