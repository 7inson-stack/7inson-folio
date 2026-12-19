"use client";

import { useEffect } from "react";
import { playClickSound, playHoverSound, playPopSound, unlockAudio } from "@/lib/sounds";

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [data-sound="click"], [data-sound="pop"]';

export default function SoundEffectsProvider() {
  useEffect(() => {
    let lastHoverTarget: Element | null = null;
    let lastHoverTime = 0;

    // Unlock Web Audio on first user gesture for Chrome / iOS Safari / Android
    const handleUnlock = () => {
      unlockAudio();
    };

    const handlePointerDown = (e: PointerEvent) => {
      unlockAudio();
      const target = (e.target as Element | null)?.closest(INTERACTIVE_SELECTOR);
      if (!target || target.closest('[data-sound="none"]')) return;

      // On touch devices, replicate the subtle desktop hover tick alongside the press sound
      if (e.pointerType !== "mouse") {
        const now = performance.now();
        if (now - lastHoverTime >= 45) {
          lastHoverTime = now;
          playHoverSound();
        }
      }

      if (target.tagName === "A" || target.getAttribute("data-sound") === "pop") {
        playPopSound();
      } else {
        playClickSound();
      }
    };

    const handlePointerOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const target = (e.target as Element | null)?.closest(INTERACTIVE_SELECTOR);
      if (!target || target === lastHoverTarget || target.closest('[data-sound="none"]')) return;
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
      if (target && !target.closest('[data-sound="none"]')) playClickSound();
    };

    document.addEventListener("touchstart", handleUnlock, { passive: true, capture: true, once: true });
    document.addEventListener("mousedown", handleUnlock, { passive: true, capture: true, once: true });
    document.addEventListener("click", handleUnlock, { passive: true, capture: true, once: true });
    document.addEventListener("keydown", handleUnlock, { passive: true, capture: true, once: true });
    document.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("pointerover", handlePointerOver, { passive: true });
    document.addEventListener("pointerout", handlePointerOut, { passive: true });
    document.addEventListener("keydown", handleKeyDown, { passive: true });

    return () => {
      document.removeEventListener("touchstart", handleUnlock, true);
      document.removeEventListener("mousedown", handleUnlock, true);
      document.removeEventListener("click", handleUnlock, true);
      document.removeEventListener("keydown", handleUnlock, true);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return null;
}
