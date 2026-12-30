import { useCallback, useEffect, useRef } from "react";
import Lenis from "lenis";

interface UseLenisScrollOptions {
  onInit: (prefersReducedMotion: boolean) => void;
  onScroll: (scrollY: number) => void;
  onResize: () => void;
}

/**
 * Manage Lenis smooth scrolling and reduced-motion fallback.
 */
export function useLenisScroll({
  onInit,
  onScroll,
  onResize,
}: UseLenisScrollOptions) {
  const lenisRef = useRef<Lenis | null>(null);
  const prefersReducedRef = useRef(false);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    prefersReducedRef.current = prefersReduced;

    onInit(prefersReduced);

    let lenis: Lenis | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.scrollTo(0, { immediate: true });
      lenis.on("scroll", (e) => {
        onScroll(e.animatedScroll);
      });
      lenisRef.current = lenis;
    }

    const handleNativeScroll = () => {
      onScroll(window.scrollY);
    };

    const handleResize = () => {
      onResize();
      const y = lenis ? lenis.animatedScroll : window.scrollY;
      onScroll(y);
    };

    if (!lenis) {
      window.addEventListener("scroll", handleNativeScroll, { passive: true });
    }
    window.addEventListener("resize", handleResize);
    onResize();
    onScroll(window.scrollY);

    return () => {
      if (!lenis) {
        window.removeEventListener("scroll", handleNativeScroll);
      }
      window.removeEventListener("resize", handleResize);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [onInit, onResize, onScroll]);

  const tickRaf = useCallback((now: number) => {
    lenisRef.current?.raf(now);
  }, []);

  const scrollTo = useCallback((target: string) => {
    const el = document.querySelector<HTMLElement>(target);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.25 });
    } else {
      el.scrollIntoView({
        behavior: prefersReducedRef.current ? "auto" : "smooth",
      });
    }
  }, []);

  return { tickRaf, scrollTo };
}
