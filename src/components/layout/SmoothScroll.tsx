"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";
import Lenis from "lenis";

const PreloaderRevealContext = createContext<boolean>(true);

export function usePreloaderRevealed(): boolean {
  return useContext(PreloaderRevealContext);
}

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const syncRef = useRef<(() => void) | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setRevealed(true);
      return;
    }

    const onReveal = () => setRevealed(true);
    window.addEventListener("preloader:reveal", onReveal);
    // Safety fallback so content never stays hidden if preloader is bypassed
    const fallback = setTimeout(() => setRevealed(true), 3500);

    return () => {
      window.removeEventListener("preloader:reveal", onReveal);
      clearTimeout(fallback);
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    let syncRafId = 0;
    let lastMarginBottom = "";
    const wrapper = document.querySelector<HTMLElement>(".scale-wrapper");
    const syncScaleWrapperHeight = () => {
      if (!wrapper) return;
      const scale =
        parseFloat(getComputedStyle(wrapper).getPropertyValue("--scale-factor")) || 1;
      const nextMarginBottom =
        scale < 1 ? `${-(wrapper.offsetHeight * (1 - scale))}px` : "0px";
      if (nextMarginBottom !== lastMarginBottom) {
        lastMarginBottom = nextMarginBottom;
        wrapper.style.marginBottom = nextMarginBottom;
      }
      if (
        window.matchMedia("(min-width: 768px) and (max-width: 1023px)").matches &&
        document.querySelector('[data-contacts-page="true"]')
      ) {
        lenis.resize();
      }
    };
    const scheduleSync = () => {
      if (syncRafId) cancelAnimationFrame(syncRafId);
      syncRafId = requestAnimationFrame(() => {
        syncRafId = 0;
        syncScaleWrapperHeight();
      });
    };
    syncRef.current = syncScaleWrapperHeight;

    syncScaleWrapperHeight();
    const resizeObserver =
      wrapper && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleSync)
        : undefined;
    if (wrapper) resizeObserver?.observe(wrapper);
    window.addEventListener("resize", scheduleSync, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      if (syncRafId) cancelAnimationFrame(syncRafId);
      lenis.destroy();
      lenisRef.current = null;
      syncRef.current = null;
      resizeObserver?.disconnect();
      window.removeEventListener("resize", scheduleSync);
    };
  }, []);

  useEffect(() => {
    if (
      pathname === "/contacts" &&
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 768px) and (max-width: 1023px)").matches
    ) {
      const frame = requestAnimationFrame(() => {
        syncRef.current?.();
        lenisRef.current?.resize();
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [pathname]);

  return (
    <PreloaderRevealContext.Provider value={revealed}>
      <MotionConfig reducedMotion="user">
        <motion.div
          initial={false}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      </MotionConfig>
    </PreloaderRevealContext.Provider>
  );
}
