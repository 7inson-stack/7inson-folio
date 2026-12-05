"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePreloaderRevealed } from "@/components/layout/SmoothScroll";

export type RevealVariant = "curtain-up" | "curtain-left" | "stagger-tile";

interface RevealImageProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  trigger?: "mount" | "inView";
  delay?: number;
  duration?: number;
  className?: string;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const VARIANT_STATES: Record<
  RevealVariant,
  {
    initial: { clipPath: string; scale: number; opacity: number };
    visible: { clipPath: string; scale: number; opacity: number };
  }
> = {
  "curtain-up": {
    initial: { clipPath: "inset(100% 0% 0% 0%)", scale: 1.07, opacity: 0.4 },
    visible: { clipPath: "inset(0% 0% 0% 0%)", scale: 1, opacity: 1 },
  },
  "curtain-left": {
    initial: { clipPath: "inset(0% 100% 0% 0%)", scale: 1.05, opacity: 0.5 },
    visible: { clipPath: "inset(0% 0% 0% 0%)", scale: 1, opacity: 1 },
  },
  "stagger-tile": {
    initial: { clipPath: "inset(18% 0% 0% 0%)", scale: 1.06, opacity: 0 },
    visible: { clipPath: "inset(0% 0% 0% 0%)", scale: 1, opacity: 1 },
  },
};

export default function RevealImage({
  children,
  variant = "curtain-up",
  trigger = "inView",
  delay = 0,
  duration = 0.85,
  className = "",
}: RevealImageProps) {
  const revealed = usePreloaderRevealed();
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const states = VARIANT_STATES[variant];

  if (trigger === "mount") {
    return (
      <motion.div
        className={className}
        initial={states.initial}
        animate={revealed ? states.visible : states.initial}
        transition={{ duration, delay, ease: EASE_OUT_EXPO }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={states.initial}
      whileInView={states.visible}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}
