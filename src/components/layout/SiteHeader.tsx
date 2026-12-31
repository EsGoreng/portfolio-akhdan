"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { SITE_CHROME } from "@/config/site";

interface SiteHeaderProps {
  brandName?: string;
  isScrolledPast: boolean;
  onNavigate: (target: string) => void;
}

export function SiteHeader({
  brandName = SITE_CHROME.brandName,
  isScrolledPast,
  onNavigate,
}: SiteHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    setIsMenuOpen(false);
    if (href.startsWith("#")) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (
        headerRef.current &&
        e.target instanceof Node &&
        !headerRef.current.contains(e.target)
      ) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isMenuOpen]);

  const useSolidSurface = isScrolledPast || isMenuOpen;

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,color,border-color] duration-[280ms] ease-in-out ${
        useSolidSurface
          ? "border-b border-line-soft bg-[#F4EFE6]/96 text-ink-forest backdrop-blur-sm"
          : "bg-[linear-gradient(to_bottom,rgba(24,21,17,0.44)_0%,rgba(24,21,17,0)_100%)] text-on-photo"
      }`}
      id="siteHeader"
    >
      <div className="flex items-center justify-between gap-4 px-[clamp(20px,4vw,48px)] pt-7 pb-4 max-[680px]:px-4 max-[680px]:pt-4 max-[680px]:pb-3.5">
        <a
          className="shrink-0 whitespace-nowrap text-[0.9375rem] font-semibold tracking-[-0.015em] no-underline transition-opacity duration-200 hover:opacity-72"
          href="#hero"
          data-cursor="home"
          onClick={(e) => handleLinkClick(e, "#hero")}
        >
          {brandName}
        </a>

        {/* Desktop Navigation */}
        <nav
          className="hidden items-center gap-6 min-[681px]:inline-flex"
          aria-label="Navigasi utama"
        >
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

        {/* Mobile Dropdown Trigger */}
        <button
          type="button"
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium tracking-[0.04em] transition-colors duration-200 min-[681px]:hidden ${
            useSolidSurface
              ? "border-line-soft bg-plaster text-ink-forest"
              : "border-on-photo/30 bg-black/20 text-on-photo backdrop-blur-xs"
          }`}
          aria-expanded={isMenuOpen}
          aria-controls="mobileNavDropdown"
          aria-label={isMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          onClick={() => setIsMenuOpen((prev) => !prev)}
        >
          {isMenuOpen ? (
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Menu className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>Menu</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              isMenuOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Mobile Dropdown Panel */}
      <div
        id="mobileNavDropdown"
        className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] min-[681px]:hidden ${
          isMenuOpen
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0"
        }`}
        aria-hidden={!isMenuOpen}
      >
        <nav
          className="overflow-hidden border-t border-line-soft/70 px-4"
          aria-label="Navigasi mobile"
        >
          <div className="flex flex-col py-2">
            <a
              className="border-b border-line-soft/60 py-3 text-sm font-medium text-ink-forest no-underline transition-opacity duration-150 hover:opacity-70"
              href="#hero"
              tabIndex={isMenuOpen ? 0 : -1}
              onClick={(e) => handleLinkClick(e, "#hero")}
            >
              Home
            </a>
            {SITE_CHROME.headerNav.map((item, idx) => {
              const isLast = idx === SITE_CHROME.headerNav.length - 1;
              return (
                <a
                  key={item.label}
                  className={`py-3 text-sm font-medium text-ink-forest no-underline transition-opacity duration-150 hover:opacity-70 ${
                    isLast ? "" : "border-b border-line-soft/60"
                  }`}
                  href={item.href}
                  tabIndex={isMenuOpen ? 0 : -1}
                  onClick={(e) => handleLinkClick(e, item.href)}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
