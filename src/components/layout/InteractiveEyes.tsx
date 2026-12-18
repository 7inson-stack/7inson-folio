"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";

interface SingleEyeProps {
  scleraColor: string;
  pupilColor: string;
  catchlightColor: string;
  isBlinking: boolean;
  prefersReduced: boolean;
  paused: boolean;
}

function SingleEye({
  scleraColor,
  pupilColor,
  catchlightColor,
  isBlinking,
  prefersReduced,
  paused,
}: SingleEyeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<{ cx: number; cy: number } | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  // Smooth spring interpolation to avoid jitter
  const x = useSpring(rawX, { stiffness: 240, damping: 24, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 240, damping: 24, mass: 0.35 });

  useEffect(() => {
    if (prefersReduced || paused) return;

    const updateCenter = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        centerRef.current = {
          cx: rect.left + rect.width / 2,
          cy: rect.top + rect.height / 2,
        };
      }
    };

    updateCenter();

    const el = containerRef.current;
    const ro =
      el && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateCenter)
        : null;
    if (el && ro) ro.observe(el);

    const handleMove = (clientX: number, clientY: number) => {
      if (!centerRef.current) updateCenter();
      const center = centerRef.current;
      if (!center) return;

      const dx = clientX - center.cx;
      const dy = clientY - center.cy;
      const angle = Math.atan2(dy, dx);
      const dist = Math.hypot(dx, dy);

      // Clamp pupil within natural 24x36 sclera boundaries (16x22 pupil)
      const maxX = 4.2;
      const maxY = 6.5;
      const factor = Math.min(1, dist / 140);

      rawX.set(Math.cos(angle) * maxX * factor);
      rawY.set(Math.sin(angle) * maxY * factor);
    };

    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("resize", updateCenter, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", updateCenter);
    };
  }, [prefersReduced, paused, rawX, rawY]);

  return (
    <motion.div
      animate={isBlinking && !prefersReduced ? { scaleY: 0.08 } : { scaleY: 1 }}
      transition={{ duration: 0.085, ease: [0.4, 0, 0.2, 1] }}
      className="relative w-[24px] h-[36px] overflow-hidden shrink-0"
      style={{
        borderRadius: 40,
        backgroundColor: scleraColor,
        transformOrigin: "center",
      }}
    >
      {/* Pupil tracking container (from Mouse_follow.js) */}
      <div
        ref={containerRef}
        className="absolute inset-x-0 top-[7px] bottom-[7px] flex items-center justify-center pointer-events-none"
      >
        <motion.div
          style={prefersReduced ? undefined : { x, y }}
          className="relative flex items-center justify-center w-[16px] h-[22px]"
        >
          {/* Ellipse 2: Pupil */}
          <div
            className="w-[16px] h-[22px] rounded-full"
            style={{ backgroundColor: pupilColor }}
          />
          {/* Ellipse 3: Catchlight */}
          <div
            className="absolute bottom-[3px] left-1/2 -translate-x-1/2 w-[3px] h-[3px] rounded-full z-[1]"
            style={{ backgroundColor: catchlightColor }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}

interface InteractiveEyesProps {
  /** Intrinsic size is 56x36; scale proportionally */
  scale?: number;
  /** "default" = cream/white sclera with dark pupils; "white" = high-contrast white eyes for OLED black menu */
  variant?: "default" | "white";
  /** Pause pupil tracking and blinking when hidden */
  paused?: boolean;
  className?: string;
}

export default function InteractiveEyes({
  scale = 1,
  variant = "default",
  paused = false,
  className = "",
}: InteractiveEyesProps) {
  const prefersReduced = useReducedMotion() ?? false;
  const [isBlinking, setIsBlinking] = useState(false);

  // Natural randomized blinking (non-robotic intervals with occasional double-blink)
  useEffect(() => {
    if (prefersReduced || paused) {
      setIsBlinking(false);
      return;
    }
    let disposed = false;
    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;
    let t3: ReturnType<typeof setTimeout>;
    let t4: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      const nextDelay = 2400 + Math.random() * 3600;
      t1 = setTimeout(() => {
        if (disposed) return;
        setIsBlinking(true);
        t2 = setTimeout(() => {
          if (disposed) return;
          setIsBlinking(false);

          // 22% chance of natural double-blink
          if (Math.random() < 0.22) {
            t3 = setTimeout(() => {
              if (disposed) return;
              setIsBlinking(true);
              t4 = setTimeout(() => {
                if (!disposed) setIsBlinking(false);
                scheduleBlink();
              }, 110);
            }, 130);
          } else {
            scheduleBlink();
          }
        }, 120);
      }, nextDelay);
    };

    scheduleBlink();
    return () => {
      disposed = true;
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [prefersReduced, paused]);

  const scleraColor = variant === "white" ? "#FFFFFF" : "rgb(255, 254, 253)";
  const pupilColor = variant === "white" ? "#0A0A0A" : "rgb(12, 12, 12)";
  const catchlightColor = "rgb(255, 254, 253)";

  return (
    <div
      className={`relative pointer-events-none select-none shrink-0 ${className}`}
      style={{
        width: 56 * scale,
        height: 36 * scale,
      }}
      aria-hidden="true"
    >
      <div
        className="flex items-center justify-between w-[56px] h-[36px] origin-top-left"
        style={{
          transform: scale !== 1 ? `scale(${scale})` : undefined,
        }}
      >
        <SingleEye
          scleraColor={scleraColor}
          pupilColor={pupilColor}
          catchlightColor={catchlightColor}
          isBlinking={isBlinking}
          prefersReduced={prefersReduced}
          paused={paused}
        />
        <SingleEye
          scleraColor={scleraColor}
          pupilColor={pupilColor}
          catchlightColor={catchlightColor}
          isBlinking={isBlinking}
          prefersReduced={prefersReduced}
          paused={paused}
        />
      </div>
    </div>
  );
}
