import React from "react";
import { ERROR_BANNER_CONFIG } from "@/config/site";

interface ErrorBannerProps {
  isVisible: boolean;
}

export function ErrorBanner({ isVisible }: ErrorBannerProps) {
  return (
    <div
      className={`error-banner${isVisible ? " is-visible" : ""}`}
      id="errorBanner"
      role="alert"
    >
      <h2>{ERROR_BANNER_CONFIG.title}</h2>
      <p>
        {ERROR_BANNER_CONFIG.descriptionPrefix}{" "}
        <code>{ERROR_BANNER_CONFIG.assetsDir}</code>{" "}
        {ERROR_BANNER_CONFIG.descriptionMiddle}{" "}
        <code>{ERROR_BANNER_CONFIG.dracoDir}</code>{" "}
        {ERROR_BANNER_CONFIG.descriptionSuffix}
      </p>
    </div>
  );
}
