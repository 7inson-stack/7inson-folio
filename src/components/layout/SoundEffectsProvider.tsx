"use client";

import { useEffect } from "react";
import { playClickSound, playHoverSound, playPopSound } from "@/lib/sounds";

const INTERACTIVE_SELECTOR = 'a, button, [role="button"]';

export default function SoundEffectsProvider() {
  useEffect(() => {
    let lastHoverTarget: Element | null = null;
    let lastHoverTime = 0;

    const handlePointerDown = (e: PointerEvent) => {
      const target = (e.target as Element | null)?.closest(INTERACTIVE_SELECTOR);
      if (!target) return;
      if (target.tagName === "A") {
        playPopSound();
      } else {
        playClickSound();
      }
    };

    const handlePointerOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const target = (e.target as Element | null)?.closest(INTERACTIVE_SELECTOR);
      if (!target || target === lastHoverTarget) return;
      lastHoverTarget = target;

      const now = performance.now();
      if (now - lastHoverTime < 45) return;
      lastHoverTime = now;
      playHoverSound();
    };

    const handlePointerOut = (e: PointerEvent) => {
      if (!lastHoverTarget) return;
      const related = (e.relatedTarget as Element | null)?.closest(INTERACTIVE_SELECTOR);
      if (related !== lastHoverTarget) {
        lastHoverTarget = null;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const target = (e.target as Element | null)?.closest(INTERACTIVE_SELECTOR);
      if (target) playClickSound();
    };

    document.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("pointerover", handlePointerOver, { passive: true });
    document.addEventListener("pointerout", handlePointerOut, { passive: true });
    document.addEventListener("keydown", handleKeyDown, { passive: true });

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return null;
}
