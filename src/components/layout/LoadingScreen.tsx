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
      className={`loading-screen${isHidden ? " is-hidden" : ""}`}
      id="loadingScreen"
      role="status"
      aria-live="polite"
    >
      <p className="loading-title">{LOADING_CONFIG.title}</p>
      <div className="loading-bar">
        <div
          className="loading-bar-fill"
          id="loadingFill"
          style={{ transform: `scaleX(${progress.toFixed(3)})` }}
        />
      </div>
      <span className="loading-text" id="loadingText">
        {label}
      </span>
    </div>
  );
}
