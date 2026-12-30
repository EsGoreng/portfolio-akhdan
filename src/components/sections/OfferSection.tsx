"use client";

import React, { useState } from "react";
import {
  Cpu,
  Database,
  Mail,
  Minus,
  Palette,
  Plus,
  Workflow,
} from "lucide-react";
import {
  OFFER_SECTION_CONTENT,
  type NeedItem,
  type OfferSectionContent,
} from "@/config/portfolio";
import { SectionHeader } from "@/components/ui/section-header";
import { cn } from "@/lib/utils";
import { OfferWorkflowDemo } from "./offer/OfferWorkflowDemo";

interface OfferSectionProps {
  content?: OfferSectionContent;
}

const NEED_ICONS: Record<NeedItem["icon"], React.ComponentType<{ className?: string }>> = {
  workflow: Workflow,
  cpu: Cpu,
  palette: Palette,
  database: Database,
};

/**
 * Interactive "Built Around Your Needs" section offering solutions tailored to visitor goals.
 * Matches the site's horizontal margins (px-[clamp(20px,3vw,48px)]) and plaster/forest palette.
 */
export function OfferSection({
  content = OFFER_SECTION_CONTENT,
}: OfferSectionProps) {
  const [activeId, setActiveId] = useState(content.items[0]?.id ?? "");
  const [replayKey, setReplayKey] = useState(0);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const activeItem =
    content.items.find((item) => item.id === activeId) ?? content.items[0];

  const handleSelect = (id: string) => {
    setActiveId(id);
    setReplayKey((k) => k + 1);
    setIsDetailsOpen(false);
  };

  if (!activeItem) return null;

  return (
    <section
      className="relative bg-plaster px-[clamp(20px,3vw,48px)] pt-[clamp(48px,6vw,96px)] pb-[clamp(56px,7vw,112px)] text-ink-forest"
      id="needs"
      aria-labelledby="needsTitle"
    >
      {/* Top Header */}
      <SectionHeader
        eyebrow={content.eyebrow}
        headingPrefix={content.headingPrefix}
        headingAccent={content.headingAccent}
        note={content.rightNote}
        headingId="needsTitle"
      />

      {/* Main 2-Column Interactive Grid */}
      <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-14">
        {/* Left: Needs Selector */}
        <div>
          <p className="m-0 mb-4 text-xs font-medium text-ink-muted">
            {content.promptLabel}
          </p>
          <div
            className="flex flex-col"
            role="tablist"
            aria-label={content.promptLabel}
          >
            {content.items.map((item) => {
              const Icon = NEED_ICONS[item.icon];
              const isSelected = item.id === activeItem.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-cursor="select"
                  onClick={() => handleSelect(item.id)}
                  className={cn(
                    "group flex w-full items-center justify-between gap-4 border-b border-line-soft py-5 text-left transition-colors duration-200",
                    isSelected
                      ? "text-ink-forest"
                      : "text-ink-muted hover:text-ink-forest"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <Icon className="h-5 w-5 shrink-0 opacity-80" />
                    <div className="flex flex-col gap-0.5">
                      <span
                        className={cn(
                          "text-[1.0625rem] leading-tight",
                          isSelected ? "font-semibold" : "font-medium"
                        )}
                      >
                        {item.title}
                      </span>
                      <span className="text-[0.8125rem] text-ink-muted">
                        {item.subtitle}
                      </span>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "h-1.5 w-1.5 shrink-0 rounded-full bg-ink-forest transition-opacity duration-200",
                      isSelected ? "opacity-100" : "opacity-0"
                    )}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Need Panel */}
        <div role="tabpanel" aria-label={activeItem.title}>
          <div
            key={`header-${activeItem.id}`}
            className="motion-safe:animate-[needs-fade_420ms_cubic-bezier(0.22,1,0.36,1)_both]"
          >
            <h3 className="m-0 font-sans text-[clamp(1.6rem,2.4vw,2.15rem)] font-medium leading-tight tracking-[-0.02em] text-ink-forest">
              {activeItem.headline}
            </h3>
            <p className="m-0 mt-2 max-w-[54ch] text-[0.9375rem] text-ink-muted">
              {activeItem.description}
            </p>
          </div>

          {/* Illustrative Demo Box */}
          <OfferWorkflowDemo
            item={activeItem}
            replayKey={replayKey}
            demoLabel={content.demoLabel}
            replayLabel={content.replayLabel}
            onReplay={() => setReplayKey((k) => k + 1)}
          />

          {/* Tools Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted">
            <span className="font-medium text-ink-forest">
              {activeItem.title}
            </span>
            {activeItem.tools.map((tool) => (
              <span
                key={tool}
                className="inline-flex items-center gap-1.5 font-medium"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-accent-walnut"
                  aria-hidden="true"
                />
                {tool}
              </span>
            ))}
          </div>

          {/* Primary CTA */}
          <div className="mt-6">
            <a
              href={activeItem.ctaHref}
              data-cursor="email"
              className="inline-flex items-center gap-3 border-b border-ink-forest pb-1.5 text-[0.9375rem] font-medium text-ink-forest no-underline transition-opacity duration-200 hover:opacity-65"
            >
              {activeItem.ctaLabel}
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          {/* Expandable Details */}
          <div className="mt-5">
            <button
              type="button"
              aria-expanded={isDetailsOpen}
              data-cursor={isDetailsOpen ? "less" : "more"}
              onClick={() => setIsDetailsOpen((v) => !v)}
              className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted transition-colors duration-200 hover:text-ink-forest"
            >
              {isDetailsOpen
                ? content.lessDetailsLabel
                : content.moreDetailsLabel}
              {isDetailsOpen ? (
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <div
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isDetailsOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              )}
              aria-hidden={!isDetailsOpen}
            >
              <ul className="m-0 flex list-disc flex-col gap-2 overflow-hidden pl-5 text-sm text-ink-muted">
                {activeItem.details.map((detail, idx) => (
                  <li key={detail} className={idx === 0 ? "pt-3" : undefined}>
                    {detail}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA Strip */}
      <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line-soft pt-6 text-sm">
        <span className="text-ink-muted">{content.footerPrompt}</span>
        <a
          href={content.footerCtaHref}
          data-cursor="email"
          className="inline-flex items-center gap-2.5 font-medium text-ink-forest underline underline-offset-4 transition-opacity duration-200 hover:opacity-65"
        >
          {content.footerCtaLabel}
          <Mail className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
