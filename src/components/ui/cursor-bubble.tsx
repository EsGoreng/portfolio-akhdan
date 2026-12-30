"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

const CURSOR_OFFSET_X = 14;
const CURSOR_OFFSET_Y = -36;
const FOLLOW_DURATION = 0.42;
const POP_IN_DURATION = 0.9;
const POP_IN_DELAY = 0.04;
const POP_OUT_DURATION = 0.22;
const RESTING_ROTATION = -24;

export interface CursorBubbleProps {
  /** Extra classes applied to the floating bubble itself. */
  bubbleClassName?: string;
}

/**
 * Global interactive cursor bubble powered by GSAP and `data-cursor="<label>"` delegation.
 * Uses event delegation so both Client and Server Components can opt in with a single attribute.
 * Automatically disabled on coarse pointers (touch) and when `prefers-reduced-motion: reduce` is set.
 */
export function CursorBubble({ bubbleClassName }: CursorBubbleProps) {
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const [disabled, setDisabled] = useState(true);

  useEffect(() => {
    const coarseMq = window.matchMedia("(pointer: coarse)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      setDisabled(coarseMq.matches || reducedMq.matches);
    };

    update();
    coarseMq.addEventListener("change", update);
    reducedMq.addEventListener("change", update);

    return () => {
      coarseMq.removeEventListener("change", update);
      reducedMq.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const bubble = bubbleRef.current;
    if (!bubble || disabled) return;

    const xTo = gsap.quickTo(bubble, "x", {
      duration: FOLLOW_DURATION,
      ease: "power3",
    });
    const yTo = gsap.quickTo(bubble, "y", {
      duration: FOLLOW_DURATION,
      ease: "power3",
    });

    gsap.set(bubble, {
      rotation: RESTING_ROTATION,
      scale: 0,
      opacity: 0,
    });

    let activeLabel: string | null = null;
    let lastX = 0;
    let lastY = 0;
    let hasPointer = false;
    let syncRafId: number | null = null;

    const show = (label: string) => {
      if (activeLabel === label) return;
      const wasHidden = activeLabel === null;
      activeLabel = label;
      bubble.textContent = label;

      if (wasHidden) {
        gsap.killTweensOf(bubble, "opacity,scale,rotation");
        gsap.to(bubble, {
          duration: POP_IN_DURATION,
          delay: POP_IN_DELAY,
          ease: "elastic.out(1, 0.5)",
          opacity: 1,
          rotation: 0,
          scale: 1,
        });
      }
    };

    const hide = () => {
      if (activeLabel === null) return;
      activeLabel = null;
      gsap.killTweensOf(bubble, "opacity,scale,rotation");
      gsap.to(bubble, {
        duration: POP_OUT_DURATION,
        ease: "sine.inOut",
        opacity: 0,
        rotation: RESTING_ROTATION,
        scale: 0,
      });
    };

    const getCursorLabel = (target: EventTarget | null): string | null => {
      if (!(target instanceof Element)) return null;
      const el = target.closest<HTMLElement>("[data-cursor]");
      const label = el?.dataset.cursor?.trim();
      return label || null;
    };

    const syncLabelAtPointer = () => {
      if (!hasPointer) return;
      const target = document.elementFromPoint(lastX, lastY);
      const label = getCursorLabel(target);
      if (label) {
        show(label);
      } else {
        hide();
      }
    };

    const scheduleSync = () => {
      if (!hasPointer || syncRafId !== null) return;
      syncRafId = requestAnimationFrame(() => {
        syncRafId = null;
        syncLabelAtPointer();
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      hasPointer = true;
      xTo(e.clientX + CURSOR_OFFSET_X);
      yTo(e.clientY + CURSOR_OFFSET_Y);

      const label = getCursorLabel(e.target);
      if (label) {
        show(label);
      } else {
        hide();
      }
    };

    const handlePointerLeaveWindow = (e: PointerEvent) => {
      if (!e.relatedTarget) {
        hasPointer = false;
        hide();
      }
    };

    const handleWindowBlur = () => {
      hasPointer = false;
      hide();
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerout", handlePointerLeaveWindow);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("click", scheduleSync, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerout", handlePointerLeaveWindow);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("click", scheduleSync);
      if (syncRafId !== null) {
        cancelAnimationFrame(syncRafId);
      }
      gsap.killTweensOf(bubble);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <div
      ref={bubbleRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed top-0 left-0 z-[95] origin-bottom-left scale-0 whitespace-nowrap rounded-[50px_50px_50px_0] border border-on-photo/15 bg-ink-forest px-3 py-1.5 font-sans text-[0.8125rem] font-medium leading-none tracking-[-0.01em] text-on-photo capitalize opacity-0 shadow-[0_8px_24px_rgba(18,35,25,0.2)]",
        bubbleClassName
      )}
    />
  );
}

export default CursorBubble;
