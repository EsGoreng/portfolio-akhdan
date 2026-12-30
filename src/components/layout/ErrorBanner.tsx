import React from "react";
import { ERROR_BANNER_CONFIG } from "@/config/site";

interface ErrorBannerProps {
  isVisible: boolean;
}

export function ErrorBanner({ isVisible }: ErrorBannerProps) {
  return (
    <div
      className={`fixed inset-x-[clamp(20px,4vw,48px)] top-[84px] z-[80] max-w-[560px] rounded-xl border border-[#FAF6EF]/25 bg-[#2C1D16] px-5 py-4 text-[#FDF7F0] ${
        isVisible ? "block" : "hidden"
      }`}
      id="errorBanner"
      role="alert"
    >
      <h2 className="m-0 mb-1.5 font-sans text-base font-semibold">
        {ERROR_BANNER_CONFIG.title}
      </h2>
      <p className="m-0 text-sm text-[#EADCD0]">
        {ERROR_BANNER_CONFIG.descriptionPrefix}{" "}
        <code className="mt-2 inline-block rounded bg-white/12 px-2 py-1 text-[0.8125rem]">
          {ERROR_BANNER_CONFIG.assetsDir}
        </code>{" "}
        {ERROR_BANNER_CONFIG.descriptionMiddle}{" "}
        <code className="mt-2 inline-block rounded bg-white/12 px-2 py-1 text-[0.8125rem]">
          {ERROR_BANNER_CONFIG.dracoDir}
        </code>{" "}
        {ERROR_BANNER_CONFIG.descriptionSuffix}
      </p>
    </div>
  );
}
