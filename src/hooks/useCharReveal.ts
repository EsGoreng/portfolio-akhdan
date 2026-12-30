import { useCallback, useRef } from "react";
import { WEBGL_TEXT_REVEAL_CONFIG } from "@/config/stage3d";

function splitCharsIntoSpans(
  rootEl: HTMLElement | null,
  initialOpacity: number
): HTMLSpanElement[] {
  if (!rootEl) return [];
  const chars: HTMLSpanElement[] = [];
  const lines = rootEl.querySelectorAll(".text__line");
  lines.forEach((lineEl) => {
    const text = lineEl.textContent || "";
    lineEl.replaceChildren();
    for (const ch of text) {
      const span = document.createElement("span");
      span.className = "webgl-section-char";
      span.textContent = ch;
      span.style.opacity = String(initialOpacity);
      lineEl.appendChild(span);
      chars.push(span);
    }
  });
  return chars;
}

/**
 * Manage per-character scroll reveal spans and DOM bounding rect measurements.
 */
export function useCharReveal() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const textWrapperRef = useRef<HTMLDivElement | null>(null);
  const textBaseRef = useRef<HTMLParagraphElement | null>(null);
  const textRevealRef = useRef<HTMLParagraphElement | null>(null);

  const revealCharsRef = useRef<HTMLSpanElement[]>([]);
  const sectionRectRef = useRef({ top: 0, height: 1 });
  const textRectRef = useRef({ top: 0, height: 1 });
  const lastProgressRef = useRef(-1);

  const initChars = useCallback((prefersReducedMotion: boolean) => {
    splitCharsIntoSpans(
      textBaseRef.current,
      WEBGL_TEXT_REVEAL_CONFIG.baseOpacity
    );
    revealCharsRef.current = splitCharsIntoSpans(
      textRevealRef.current,
      prefersReducedMotion ? 1 : 0
    );
    lastProgressRef.current = -1;
  }, []);

  const measureRects = useCallback(() => {
    const sy = window.scrollY;
    if (sectionRef.current) {
      const r = sectionRef.current.getBoundingClientRect();
      sectionRectRef.current = {
        top: r.top + sy,
        height: Math.max(1, r.height),
      };
    }
    if (textWrapperRef.current) {
      const r = textWrapperRef.current.getBoundingClientRect();
      textRectRef.current = {
        top: r.top + sy,
        height: Math.max(1, r.height),
      };
    }
    lastProgressRef.current = -1;
  }, []);

  const updateReveal = useCallback(
    (scrollY: number, prefersReducedMotion: boolean) => {
      const chars = revealCharsRef.current;
      if (!chars.length) return;
      if (prefersReducedMotion) {
        if (lastProgressRef.current === 1) return;
        lastProgressRef.current = 1;
        chars.forEach((el) => {
          el.style.opacity = "1";
        });
        return;
      }

      const vh = Math.max(1, window.innerHeight);
      const isCompact = window.innerWidth <= 1024;
      const endVh = isCompact
        ? WEBGL_TEXT_REVEAL_CONFIG.endVhMobile
        : WEBGL_TEXT_REVEAL_CONFIG.endVhDesktop;
      const startScroll =
        textRectRef.current.top - vh * WEBGL_TEXT_REVEAL_CONFIG.startVh;
      const endScroll = textRectRef.current.top - vh * endVh;
      const denom = Math.max(1, endScroll - startScroll);
      const progress = Math.max(
        0,
        Math.min(1, (scrollY - startScroll) / denom)
      );

      if (Math.abs(progress - lastProgressRef.current) < 0.0005) {
        return;
      }
      lastProgressRef.current = progress;

      const count = chars.length;
      const span = (1 / count) * WEBGL_TEXT_REVEAL_CONFIG.charWindow;
      for (let i = 0; i < count; i++) {
        const charStart = (i / count) * WEBGL_TEXT_REVEAL_CONFIG.spread;
        const charEnd = charStart + span;
        const op = Math.max(
          0,
          Math.min(
            1,
            (progress - charStart) / Math.max(0.0001, charEnd - charStart)
          )
        );
        chars[i].style.opacity = op.toFixed(3);
      }
    },
    []
  );

  return {
    sectionRef,
    textWrapperRef,
    textBaseRef,
    textRevealRef,
    sectionRectRef,
    initChars,
    measureRects,
    updateReveal,
  };
}
