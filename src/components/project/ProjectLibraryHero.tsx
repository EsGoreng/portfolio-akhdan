"use client";

import React, { useRef } from "react";
import Image from "next/image";

/**
 * Ultra-light monochrome 3D library hero for /project:
 * - Pre-rendered 54 KB WebP of the monochrome 3D library (0 KB Three.js, 0% WebGL GPU)
 * - Subtle GPU-composited CSS pointer parallax with prefers-reduced-motion support
 */
export function ProjectLibraryHero() {
  const layerRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    const layer = layerRef.current;
    if (!layer) return;

    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;

    layer.style.setProperty("--hero-px", `${(-nx * 8).toFixed(2)}px`);
    layer.style.setProperty("--hero-py", `${(-ny * 5).toFixed(2)}px`);
  };

  const handlePointerLeave = () => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.style.setProperty("--hero-px", "0px");
    layer.style.setProperty("--hero-py", "0px");
  };

  return (
    <section
      aria-label="Projects hero"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative isolate flex h-[clamp(420px,52vw,760px)] w-full items-end overflow-hidden border-b border-line-soft bg-[#c8c8c8]"
    >
      {/* Pre-rendered Monochrome 3D Library with subtle CSS parallax */}
      <div
        ref={layerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 will-change-transform transition-transform duration-700 ease-out motion-reduce:transform-none"
        style={{
          transform:
            "translate3d(var(--hero-px, 0px), var(--hero-py, 0px), 0) scale(1.018)",
        }}
      >
        <Image
          src="/images/project-library-hero.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_58%]"
        />
      </div>

      {/* Editorial Scrim for Contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(18,22,20,0.24)_0%,rgba(18,22,20,0.1)_44%,rgba(18,22,20,0.66)_100%)]"
      />

      {/* Hero Overlay Copy */}
      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-[clamp(20px,4vw,48px)] pb-[clamp(32px,5vw,60px)] text-on-photo">
        <h1 className="m-0 font-sans text-[clamp(2.5rem,6vw,4.75rem)] font-medium leading-[1.02] tracking-[-0.035em] text-on-photo [text-shadow:0_4px_24px_rgba(0,0,0,0.28)]">
          All projects.
        </h1>
      </div>
    </section>
  );
}
