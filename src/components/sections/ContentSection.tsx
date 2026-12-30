import React from "react";
import {
  CONTENT_SECTION_DATA,
  type ContentSectionData,
} from "@/config/portfolio";
import { CinematicList } from "@/components/ui/cinematic-list";
import { SectionHeader } from "@/components/ui/section-header";

interface ContentSectionProps {
  data?: ContentSectionData;
}

export function ContentSection({
  data = CONTENT_SECTION_DATA,
}: ContentSectionProps) {
  return (
    <section
      className="bg-plaster px-[clamp(20px,3vw,48px)] pt-[clamp(56px,8vw,112px)] pb-[clamp(32px,4vw,64px)]"
      id="content"
      aria-labelledby="inspectorTitle"
    >
      <SectionHeader
        eyebrow={data.eyebrow}
        headingPrefix={data.headingPrefix}
        headingAccent={data.headingAccent}
        note={data.note}
        headingId="inspectorTitle"
        noteMaxWidthClass="max-w-[28ch]"
        className="mb-10"
      />

      <CinematicList
        items={data.items}
        showHeader={false}
        className="pt-0 pb-0"
      />
    </section>
  );
}
