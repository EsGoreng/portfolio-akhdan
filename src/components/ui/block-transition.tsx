"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";

const DEFAULT_ROWS = 5;
const STAGGER_DELAY = 0.06;
const COVER_DURATION = 0.48;
const REVEAL_DURATION = 0.52;
const BLOCK_OFFSET_PERCENT = 101;
const STUCK_SAFETY_TIMEOUT_MS = 4500;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false
  );
}

function isStudioRoute(pathname: string): boolean {
  return pathname === "/studio" || pathname.startsWith("/studio/");
}

export interface BlockTransitionProps {
  /** Number of horizontal chop rows (2–12). Default: 5. */
  rows?: number;
  /** Block color. Defaults to portfolio ink-forest token. */
  color?: string;
  /** Duration multiplier (0.25–3). Default: 1. */
  duration?: number;
}

/**
 * Global GSAP chop-curtain page transition overlay.
 *
 * - Intercepts internal link clicks across the app.
 * - Navigating from another page back to the landing page ("/" or "/#...")
 *   triggers a full browser reload so the 3D loading experience plays fresh.
 * - Navigating between other pages (including "/" -> "/project/...") plays the
 *   two-sided row chop cover, pushes the route, then parts the rows to reveal.
 * - Skips Sanity Studio ("/studio") routes and respects prefers-reduced-motion.
 */
export function BlockTransition({
  rows = DEFAULT_ROWS,
  color = "var(--color-ink-forest)",
  duration = 1,
}: BlockTransitionProps) {
  const pathname = usePathname();
  const router = useRouter();

  const safeRows = Math.min(12, Math.max(2, Math.round(rows)));
  const safeDuration = Math.min(3, Math.max(0.25, duration));

  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const phaseRef = useRef<"idle" | "covering" | "waiting" | "revealing">(
    "idle"
  );
  const pathnameRef = useRef(pathname);
  const prevPathnameRef = useRef(pathname);

  const clearSafetyTimer = () => {
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  };

  const getRows = () =>
    rowRefs.current.slice(0, safeRows).filter(Boolean) as HTMLDivElement[];

  const parkOffscreen = () => {
    getRows().forEach((row) => {
      const [leftBlock, rightBlock] = Array.from(row.children);
      if (!leftBlock || !rightBlock) return;
      gsap.set(leftBlock, { xPercent: -BLOCK_OFFSET_PERCENT, autoAlpha: 0 });
      gsap.set(rightBlock, { xPercent: BLOCK_OFFSET_PERCENT, autoAlpha: 0 });
    });
  };

  const runReveal = () => {
    clearSafetyTimer();
    timelineRef.current?.kill();
    phaseRef.current = "revealing";

    const orderedRows = [...getRows()].reverse();
    const timeline = gsap.timeline({
      onComplete: () => {
        phaseRef.current = "idle";
      },
    });
    timelineRef.current = timeline;

    orderedRows.forEach((row, index) => {
      const [leftBlock, rightBlock] = Array.from(row.children);
      if (!leftBlock || !rightBlock) return;
      const delay = index * STAGGER_DELAY;
      const dur = REVEAL_DURATION * safeDuration;

      timeline.to(
        leftBlock,
        {
          xPercent: -BLOCK_OFFSET_PERCENT,
          duration: dur,
          ease: "power3.inOut",
        },
        delay
      );
      timeline.set(leftBlock, { autoAlpha: 0 }, delay + dur);

      timeline.to(
        rightBlock,
        {
          xPercent: BLOCK_OFFSET_PERCENT,
          duration: dur,
          ease: "power3.inOut",
        },
        delay
      );
      timeline.set(rightBlock, { autoAlpha: 0 }, delay + dur);
    });
  };

  const runCoverAndNavigate = (targetHref: string) => {
    clearSafetyTimer();
    timelineRef.current?.kill();
    phaseRef.current = "covering";

    const orderedRows = getRows();
    const timeline = gsap.timeline({
      onComplete: () => {
        phaseRef.current = "waiting";
        router.push(targetHref);
        // Fallback: never leave the curtain stuck if navigation fails or is cancelled
        safetyTimerRef.current = window.setTimeout(() => {
          if (phaseRef.current === "waiting") {
            runReveal();
          }
        }, STUCK_SAFETY_TIMEOUT_MS);
      },
    });
    timelineRef.current = timeline;

    orderedRows.forEach((row, index) => {
      const [leftBlock, rightBlock] = Array.from(row.children);
      if (!leftBlock || !rightBlock) return;
      const delay = index * STAGGER_DELAY;

      timeline.set([leftBlock, rightBlock], { autoAlpha: 1 }, delay);
      timeline.to(
        [leftBlock, rightBlock],
        {
          xPercent: 0,
          duration: COVER_DURATION * safeDuration,
          ease: "power3.inOut",
        },
        delay
      );
    });
  };

  // Park blocks off-screen on mount or row-count change
  useIsomorphicLayoutEffect(() => {
    rowRefs.current = rowRefs.current.slice(0, safeRows);
    parkOffscreen();
  }, [safeRows]);

  // Trigger reveal once the new route pathname has committed;
  // also reload if returning to "/" via browser history (e.g. Back button)
  useEffect(() => {
    const prev = prevPathnameRef.current;
    prevPathnameRef.current = pathname;
    pathnameRef.current = pathname;

    if (prev !== "/" && pathname === "/") {
      window.location.reload();
      return;
    }

    if (phaseRef.current !== "waiting") return;

    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        if (phaseRef.current === "waiting") {
          runReveal();
        }
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Delegated capture click handler for internal navigation
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as Element | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      if (
        anchor.target &&
        anchor.target !== "_self"
      ) {
        return;
      }
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;

      const currentPath = pathnameRef.current;
      const nextPath = url.pathname;

      // Ignore Studio routes and same-pathname anchor jumps
      if (isStudioRoute(currentPath) || isStudioRoute(nextPath)) return;
      if (nextPath === currentPath) return;

      // Navigating from another page back to landing page -> full reload (no chop transition)
      if (nextPath === "/") {
        e.preventDefault();
        window.location.assign(url.href);
        return;
      }

      // Respect reduced motion
      if (prefersReducedMotion()) return;

      // Ignore duplicate clicks while already covering
      if (phaseRef.current === "covering" || phaseRef.current === "waiting") {
        e.preventDefault();
        return;
      }

      e.preventDefault();
      runCoverAndNavigate(`${url.pathname}${url.search}${url.hash}`);
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeRows, safeDuration]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearSafetyTimer();
      timelineRef.current?.kill();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[999] overflow-hidden"
    >
      {Array.from({ length: safeRows }, (_, index) => (
        <div
          key={index}
          ref={(node) => {
            rowRefs.current[index] = node;
          }}
          className="absolute left-0 w-full overflow-hidden"
          style={{
            top: `${(index * 100) / safeRows}%`,
            height: `calc(${100 / safeRows}% + 2px)`,
          }}
        >
          <span
            className="absolute top-0 left-0 h-full w-[51%] will-change-transform"
            style={{
              backgroundColor: color,
              opacity: 0,
              visibility: "hidden",
            }}
          />
          <span
            className="absolute top-0 right-0 h-full w-[51%] will-change-transform"
            style={{
              backgroundColor: color,
              opacity: 0,
              visibility: "hidden",
            }}
          />
        </div>
      ))}
    </div>
  );
}

export default BlockTransition;
