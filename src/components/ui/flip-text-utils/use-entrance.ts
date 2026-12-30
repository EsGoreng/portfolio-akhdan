"use client";

import { useCallback, useEffect, useState } from "react";

export type EntranceTrigger = "load" | "in-view";
export type EntrancePhase = "static" | "armed" | "playing";

interface UseEntranceOptions {
  trigger?: EntranceTrigger;
  once?: boolean;
  play?: boolean;
}

export function useEntrance<T extends HTMLElement>({
  trigger = "load",
  once = true,
  play,
}: UseEntranceOptions): [(node: T | null) => void, EntrancePhase] {
  const [node, setNode] = useState<T | null>(null);
  const [inView, setInView] = useState(false);

  const observe = useCallback((el: T | null) => {
    setNode(el);
  }, []);

  useEffect(() => {
    if (play !== undefined || trigger !== "in-view" || !node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [node, once, play, trigger]);

  let phase: EntrancePhase;
  if (play !== undefined) {
    phase = play ? "playing" : "armed";
  } else if (trigger === "load") {
    phase = "playing";
  } else {
    phase = inView ? "playing" : "armed";
  }

  return [observe, phase];
}
