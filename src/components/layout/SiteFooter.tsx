import React from "react";
import { SITE_CHROME } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <span>{SITE_CHROME.footerCaption}</span>
      <a href={SITE_CHROME.footerBackToTopHref}>
        {SITE_CHROME.footerBackToTopLabel}
      </a>
    </footer>
  );
}
