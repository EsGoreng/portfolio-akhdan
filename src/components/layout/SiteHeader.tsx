import React from "react";
import { SITE_CHROME } from "@/config/site";

interface SiteHeaderProps {
  isScrolledPast: boolean;
}

export function SiteHeader({ isScrolledPast }: SiteHeaderProps) {
  return (
    <header
      className={`site-header${isScrolledPast ? " is-scrolled-past" : ""}`}
      id="siteHeader"
    >
      <a className="brand" href="#hero" aria-label={SITE_CHROME.brandAriaLabel}>
        <span className="brand-arch" aria-hidden="true" />
      </a>
    </header>
  );
}
