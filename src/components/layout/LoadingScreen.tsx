import React from "react";
import { LOADING_CONFIG } from "@/config/site";

interface LoadingScreenProps {
  isHidden: boolean;
  progress: number;
  label: string;
}

export function LoadingScreen({ isHidden, progress, label }: LoadingScreenProps) {
  return (
    <div
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center gap-3.5 bg-plaster text-ink-forest transition-[opacity,visibility] duration-200 ease-in-out ${
        isHidden ? "pointer-events-none invisible opacity-0" : ""
      }`}
      id="loadingScreen"
      role="status"
      aria-live="polite"
    >
      <p className="m-0 font-sans text-2xl font-medium">
        {LOADING_CONFIG.title}
      </p>
      <div className="h-[3px] w-[min(260px,70vw)] overflow-hidden rounded-[2px] bg-line-soft">
        <div
          className="size-full origin-left bg-accent-walnut transition-transform duration-200 ease-in-out"
          id="loadingFill"
          style={{ transform: `scaleX(${progress.toFixed(3)})` }}
        />
      </div>
      <span className="text-sm text-ink-muted tabular-nums" id="loadingText">
        {label}
      </span>
    </div>
  );
}
