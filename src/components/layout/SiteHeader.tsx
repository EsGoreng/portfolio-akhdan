import React from "react";
import { SITE_CHROME } from "@/config/site";

interface SiteHeaderProps {
  isScrolledPast: boolean;
  onNavigate: (target: string) => void;
}

export function SiteHeader({ isScrolledPast, onNavigate }: SiteHeaderProps) {
  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-4 px-[clamp(20px,4vw,48px)] pt-7 pb-4 transition-[background-color,color,border-color] duration-[280ms] ease-in-out max-[680px]:flex-col max-[680px]:items-stretch max-[680px]:gap-2.5 max-[680px]:px-4 max-[680px]:pt-5 max-[680px]:pb-3 ${
        isScrolledPast
          ? "border-b border-line-soft bg-[#F4EFE6]/96 text-ink-forest"
          : "bg-[linear-gradient(to_bottom,rgba(24,21,17,0.44)_0%,rgba(24,21,17,0)_100%)] text-on-photo"
      }`}
      id="siteHeader"
    >
      <a
        className="shrink-0 whitespace-nowrap text-[0.9375rem] font-semibold tracking-[-0.015em] no-underline transition-opacity duration-200 hover:opacity-72"
        href="#hero"
        data-cursor="home"
        onClick={(e) => handleLinkClick(e, "#hero")}
      >
        {SITE_CHROME.brandName}
      </a>

      <nav className="inline-flex items-center gap-6" aria-label="Navigasi utama">
        {SITE_CHROME.headerNav.map((item) => (
          <a
            key={item.label}
            className="text-[0.9375rem] font-medium tracking-[-0.01em] no-underline transition-opacity duration-200 hover:opacity-72"
            href={item.href}
            data-cursor="go"
            onClick={(e) => handleLinkClick(e, item.href)}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
