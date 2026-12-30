import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

interface UseLenisScrollOptions {
  onInit: (prefersReducedMotion: boolean) => void;
  onScroll: (scrollY: number) => void;
  onResize: () => void;
}

/**
 * Manage Lenis smooth scrolling, GSAP ScrollTrigger sync, and reduced-motion fallback.
 */
export function useLenisScroll({
  onInit,
  onScroll,
  onResize,
}: UseLenisScrollOptions) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    onInit(prefersReduced);
    gsap.registerPlugin(ScrollTrigger);

    let lenis: Lenis | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on("scroll", (e) => {
        onScroll(e.animatedScroll);
        ScrollTrigger.update();
      });
      lenisRef.current = lenis;
    }

    const handleScroll = () => {
      const y = lenis ? lenis.animatedScroll : window.scrollY;
      onScroll(y);
    };

    const handleResize = () => {
      onResize();
      handleScroll();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);
    onResize();
    onScroll(window.scrollY);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [onInit, onResize, onScroll]);

  const tickRaf = useCallback((now: number) => {
    lenisRef.current?.raf(now);
  }, []);

  return { tickRaf };
}
