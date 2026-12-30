import React from "react";
import { SITE_CHROME } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="relative z-[5] flex flex-wrap justify-between gap-3 border-t border-line-soft bg-plaster px-[clamp(20px,5vw,64px)] py-7 text-sm text-ink-muted">
      <span>{SITE_CHROME.footerCaption}</span>
      <a
        className="font-medium text-ink-forest underline underline-offset-[3px]"
        href={SITE_CHROME.footerBackToTopHref}
        data-cursor="top"
      >
        {SITE_CHROME.footerBackToTopLabel}
      </a>
    </footer>
  );
}
