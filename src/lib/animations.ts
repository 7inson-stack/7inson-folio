import { Variants } from "framer-motion";

export const motionTokens = {
  duration: {
    micro: 0.16,
    smooth: 0.45,
    base: 0.3,
    fast: 0.2,
  },
  delay: {
    none: 0,
    short: 0.12,
    base: 0.25,
    long: 0.4,
    longer: 0.55,
  },
  distance: {
    hero: 48,
    base: 24,
    small: 12,
  },
  easing: {
    standard: [0.16, 1, 0.3, 1] as const,
    easeOut: "easeOut" as const,
  },
  spring: {
    snappy: { type: "spring" as const, stiffness: 280, damping: 24, mass: 0.8 },
    smooth: { type: "spring" as const, stiffness: 170, damping: 22, mass: 0.85 },
    gentle: { type: "spring" as const, stiffness: 120, damping: 20, mass: 1 },
  },
  stagger: {
    loose: 0.08,
    base: 0.06,
  },
};

export function entranceVariants(
  delay: number = motionTokens.delay.none,
  distance: number = motionTokens.distance.base,
  duration: number = motionTokens.duration.smooth
): Variants {
  return {
    initial: {
      opacity: 0,
      y: distance,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration,
        delay,
        ease: motionTokens.easing.standard,
      },
    },
  };
}

export function listVariants(
  delay: number = motionTokens.delay.none,
  stagger: number = motionTokens.stagger.loose
): Variants {
  return {
    initial: {},
    visible: {
      transition: {
        delayChildren: delay,
        staggerChildren: stagger,
      },
    },
  };
}
