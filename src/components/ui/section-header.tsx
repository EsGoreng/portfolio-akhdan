import React from "react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  eyebrow?: string;
  headingPrefix?: string;
  headingAccent: string;
  note: string;
  headingId: string;
  noteMaxWidthClass?: string;
  className?: string;
}

export function SectionHeader({
  eyebrow,
  headingPrefix,
  headingAccent,
  note,
  headingId,
  noteMaxWidthClass = "max-w-[26ch]",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-6 border-b border-ink-forest pb-8",
        className
      )}
    >
      <div>
        {eyebrow ? (
          <p className="m-0 mb-3 text-xs font-medium tracking-[0.14em] text-ink-muted uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h2
          id={headingId}
          className="m-0 font-sans text-[clamp(2.1rem,4.4vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-ink-forest"
        >
          {headingPrefix ? `${headingPrefix} ` : null}
          <span className="font-normal italic text-ink-forest/90">
            {headingAccent}
          </span>
        </h2>
      </div>

      <p
        className={cn(
          "m-0 text-sm leading-snug text-ink-muted md:text-right",
          noteMaxWidthClass
        )}
      >
        {note}
      </p>
    </div>
  );
}
