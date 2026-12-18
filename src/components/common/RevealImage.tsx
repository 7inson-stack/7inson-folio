"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePreloaderRevealed } from "@/components/layout/SmoothScroll";

type RevealVariant = "curtain-up" | "curtain-left" | "stagger-tile";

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
    initial: { opacity: number; y: number };
    visible: { opacity: number; y: number };
  }
> = {
  "curtain-up": {
    initial: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0 },
  },
  "curtain-left": {
    initial: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0 },
  },
  "stagger-tile": {
    initial: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0 },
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
      viewport={{ once: true, amount: "some" }}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}
