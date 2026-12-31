import React from "react";
import type { NeedItem } from "@/config/portfolio";
import { OfferRoleIllustration } from "./OfferRoleIllustrations";

interface OfferWorkflowDemoProps {
  item: NeedItem;
  replayKey: number;
  replayLabel: string;
  onReplay: () => void;
}

const ROLE_ILLUSTRATION_LABELS: Record<string, string> = {
  "fullstack-ai": "Agile Sprint Workflow",
  "art-director": "Visual Direction & Brand System",
  "system-analyst": "ERD & API Architecture",
  "business-process": "BPMN Swimlane Flow",
};

export function OfferWorkflowDemo({
  item,
  replayKey,
  replayLabel,
  onReplay,
}: OfferWorkflowDemoProps) {
  const illustrationSubtitle = ROLE_ILLUSTRATION_LABELS[item.id] ?? item.title;

  return (
    <div className="mt-6 border border-line-soft bg-surface p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs font-semibold text-ink-forest">
          {illustrationSubtitle}
        </span>
        <button
          type="button"
          data-cursor="replay"
          onClick={onReplay}
          className="text-xs font-medium text-ink-forest underline underline-offset-4 transition-opacity duration-200 hover:opacity-65"
        >
          {replayLabel}
        </button>
      </div>

      {/* Role-specific Coded SVG Illustration */}
      <div key={`${item.id}-${replayKey}`} className="mt-5">
        <OfferRoleIllustration roleId={item.id} />

        {/* Compact 3-Step Summary Strip */}
        <div className="mt-4 grid grid-cols-1 gap-2 border-t border-line-soft pt-4 sm:grid-cols-3 sm:gap-3">
          {item.demoSteps.map((step, idx) => (
            <div
              key={step.label}
              className="flex items-baseline gap-2 text-xs motion-safe:animate-[needs-fade_400ms_cubic-bezier(0.22,1,0.36,1)_both]"
              style={{ animationDelay: `${560 + idx * 100}ms` }}
            >
              <span className="shrink-0 font-semibold text-accent-walnut tabular-nums">
                0{idx + 1}
              </span>
              <div className="min-w-0">
                <span className="font-medium text-ink-forest">
                  {step.label}
                </span>
                <span className="text-ink-muted"> — {step.outcome}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
