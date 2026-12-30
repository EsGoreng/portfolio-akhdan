import { useCallback, useRef } from "react";
import gsap from "gsap";
import type { StageSharedState } from "@/types/stage3d";

interface UseIntroTimelineOptions {
  sharedStateRef: React.MutableRefObject<StageSharedState>;
  onIntroComplete: () => void;
  onHeroReveal: () => void;
}

/**
 * Manage the GSAP star-hole reveal and camera zoom-in intro sequence.
 */
export function useIntroTimeline({
  sharedStateRef,
  onIntroComplete,
  onHeroReveal,
}: UseIntroTimelineOptions) {
  const starGroupRef = useRef<SVGGElement | null>(null);
  const overlayRef = useRef<SVGSVGElement | null>(null);

  const playIntro = useCallback(() => {
    const state = sharedStateRef.current;

    if (!state.prefersReducedMotion && starGroupRef.current) {
      const introTl = gsap.timeline();
      introTl.to(
        starGroupRef.current,
        {
          attr: { transform: "translate(0 0) rotate(6) scale(1.22)" },
          duration: 1.35,
          ease: "power3.out",
        },
        0.15
      );
      introTl.to(
        starGroupRef.current,
        {
          attr: { transform: "translate(0 0) rotate(26) scale(32)" },
          duration: 1.45,
          ease: "power2.inOut",
        },
        1.78
      );
      if (overlayRef.current) {
        introTl.to(
          overlayRef.current,
          {
            opacity: 0,
            duration: 0.38,
            ease: "power1.out",
          },
          2.85
        );
      }
      introTl.call(onIntroComplete, [], 3.23);
      introTl.to(
        state,
        {
          introOffsetZ: 0,
          introFovOffset: 0,
          duration: 1.55,
          ease: "power3.out",
        },
        2.02
      );
      introTl.call(onHeroReveal, [], 2.66);
    } else {
      state.introOffsetZ = 0;
      state.introFovOffset = 0;
      onIntroComplete();
      onHeroReveal();
    }
  }, [onHeroReveal, onIntroComplete, sharedStateRef]);

  return {
    overlayRef,
    starGroupRef,
    playIntro,
  };
}
