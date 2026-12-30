import React from "react";
import type { NeedItem } from "@/config/portfolio";

interface OfferWorkflowDemoProps {
  item: NeedItem;
  replayKey: number;
  demoLabel: string;
  replayLabel: string;
  onReplay: () => void;
}

export function OfferWorkflowDemo({
  item,
  replayKey,
  demoLabel,
  replayLabel,
  onReplay,
}: OfferWorkflowDemoProps) {
  return (
    <div className="mt-6 border border-line-soft bg-surface p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs font-medium text-ink-muted">{demoLabel}</span>
        <button
          type="button"
          data-cursor="replay"
          onClick={onReplay}
          className="text-xs font-medium text-ink-forest underline underline-offset-4 transition-opacity duration-200 hover:opacity-65"
        >
          {replayLabel}
        </button>
      </div>

      {/* Workflow Flow Diagram */}
      <div
        key={`${item.id}-${replayKey}`}
        className="mt-8 mb-4 grid grid-cols-1 items-center gap-6 sm:grid-cols-[auto_28px_minmax(0,1fr)]"
      >
        {/* Input Box */}
        <div className="w-fit min-w-[136px] border border-line-soft bg-plaster px-4 py-3 text-xs font-medium text-ink-forest motion-safe:animate-[needs-fade_420ms_cubic-bezier(0.22,1,0.36,1)_both]">
          {item.demoInput}
          <div className="mt-2 h-0.5 w-10 bg-line-soft" />
          <div className="mt-1.5 h-0.5 w-14 bg-line-soft" />
        </div>

        {/* Branching Connector Line (desktop) */}
        <div
          className="relative hidden h-40 w-full sm:block"
          aria-hidden="true"
        >
          <span className="absolute top-1/2 left-0 h-px w-1/2 origin-left -translate-y-1/2 bg-ink-forest/30 motion-safe:animate-[needs-draw-x_240ms_cubic-bezier(0.22,1,0.36,1)_120ms_both]" />
          <span className="absolute top-4 bottom-4 left-1/2 w-px origin-center bg-ink-forest/30 motion-safe:animate-[needs-draw-y_300ms_cubic-bezier(0.22,1,0.36,1)_240ms_both]" />
          <span className="absolute top-4 left-1/2 h-px w-1/2 origin-left bg-ink-forest/30 motion-safe:animate-[needs-draw-x_220ms_cubic-bezier(0.22,1,0.36,1)_360ms_both]" />
          <span className="absolute top-1/2 left-1/2 h-px w-1/2 origin-left -translate-y-1/2 bg-ink-forest/30 motion-safe:animate-[needs-draw-x_220ms_cubic-bezier(0.22,1,0.36,1)_460ms_both]" />
          <span className="absolute bottom-4 left-1/2 h-px w-1/2 origin-left bg-ink-forest/30 motion-safe:animate-[needs-draw-x_220ms_cubic-bezier(0.22,1,0.36,1)_560ms_both]" />
        </div>

        {/* 3 Outcome Steps */}
        <div className="flex flex-col gap-4">
          {item.demoSteps.map((step, idx) => (
            <div
              key={step.label}
              className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 motion-safe:animate-[needs-fade_440ms_cubic-bezier(0.22,1,0.36,1)_both]"
              style={{ animationDelay: `${380 + idx * 120}ms` }}
            >
              <div className="flex flex-col items-start sm:items-center">
                <span className="rounded-full border border-line-soft bg-plaster px-3 py-1 text-xs font-semibold text-ink-forest">
                  {step.label}
                </span>
              </div>
              <span
                className="h-px w-5 origin-left bg-ink-forest/30"
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-ink-muted">
                {step.outcome}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
