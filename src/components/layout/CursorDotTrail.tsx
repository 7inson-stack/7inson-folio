"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface CursorDotTrailProps {
  color?: string;
  colorInverted?: string;
  size?: number;
  hoverSize?: number;
  borderWidth?: number;
  spring?: number;
  friction?: number;
  trailDuration?: number;
  transitionSpeed?: number;
}

function hexToRgba(color: string, alpha: number) {
  if (!color) return `rgba(255, 69, 0, ${alpha})`;
  if (color.startsWith("rgba")) {
    return color.replace(
      /rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*[^)]+\)/,
      (_, r, g, b) => `rgba(${r},${g},${b},${alpha})`
    );
  }
  if (color.startsWith("rgb(")) {
    const body = color.slice(4, -1);
    return `rgba(${body},${alpha})`;
  }
  if (color.startsWith("#")) {
    let r = 0,
      g = 0,
      b = 0;
    if (color.length === 4) {
      r = parseInt(color[1] + color[1], 16);
      g = parseInt(color[2] + color[2], 16);
      b = parseInt(color[3] + color[3], 16);
    } else if (color.length === 7) {
      r = parseInt(color.slice(1, 3), 16);
      g = parseInt(color.slice(3, 5), 16);
      b = parseInt(color.slice(5, 7), 16);
    }
    return `rgba(${r},${g},${b},${alpha})`;
  }
  return `rgba(255, 69, 0, ${alpha})`;
}

export default function CursorDotTrail({
  color = "#ff4500",
  colorInverted = "#ffffff",
  size = 12,
  hoverSize = 36,
  borderWidth = 2,
  spring = 0.16,
  friction = 0.52,
  trailDuration = 220,
  transitionSpeed = 0.16,
}: CursorDotTrailProps) {
  const [mounted, setMounted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointsRef = useRef<Array<{ x: number; y: number; age: number }>>([]);
  const ballRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const velocityRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const animRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const radiusRef = useRef<number>(size / 2);
  const fillOpacityRef = useRef<number>(1);
  const strokeOpacityRef = useRef<number>(0);
  const lineOpacityRef = useRef<number>(0);
  const lineWidthRef = useRef<number>(0);
  const lineTargetWidthRef = useRef<number>(0);
  const lineProgressRef = useRef<number>(0);
  const lineYRef = useRef<number>(0);
  const isTouchActiveRef = useRef<boolean>(false);
  const isMouseModeRef = useRef<boolean>(true);
  const cursorAlphaRef = useRef<number>(1);
  const touchLingerUntilRef = useRef<number>(0);

  useEffect(() => {
    // Run in browser on all devices (desktop, tablet, mobile) unless reduced motion is preferred
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMq.matches) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;
    isMouseModeRef.current = finePointer;
    cursorAlphaRef.current = 1;

    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const centerX = w / 2;
      const centerY = h / 2;
      if (!ballRef.current.x && !ballRef.current.y) {
        ballRef.current = { x: centerX, y: centerY };
      }
      if (!targetRef.current.x && !targetRef.current.y) {
        targetRef.current = { x: centerX, y: centerY };
      }
    };

    resize();

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        isMouseModeRef.current = true;
        targetRef.current = { x: e.clientX, y: e.clientY };
        return;
      }
      // Touch or stylus: snap ball to touch point cleanly to avoid jump from prior tap
      isMouseModeRef.current = false;
      isTouchActiveRef.current = true;
      touchLingerUntilRef.current = 0;
      cursorAlphaRef.current = 1;
      targetRef.current = { x: e.clientX, y: e.clientY };
      ballRef.current = { x: e.clientX, y: e.clientY };
      velocityRef.current = { x: 0, y: 0 };
      pointsRef.current = [];
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        isMouseModeRef.current = true;
        cursorAlphaRef.current = 1;
        targetRef.current = { x: e.clientX, y: e.clientY };
        return;
      }
      isMouseModeRef.current = false;
      if (isTouchActiveRef.current) {
        targetRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        isTouchActiveRef.current = false;
        touchLingerUntilRef.current = performance.now() + trailDuration;
      }
    };

    // Touch listeners keep tracking smoothly even when mobile browsers fire pointercancel on scroll
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      isMouseModeRef.current = false;
      isTouchActiveRef.current = true;
      touchLingerUntilRef.current = 0;
      cursorAlphaRef.current = 1;
      targetRef.current = { x: t.clientX, y: t.clientY };
      ballRef.current = { x: t.clientX, y: t.clientY };
      velocityRef.current = { x: 0, y: 0 };
      pointsRef.current = [];
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      isMouseModeRef.current = false;
      isTouchActiveRef.current = true;
      targetRef.current = { x: t.clientX, y: t.clientY };
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) {
        isTouchActiveRef.current = false;
        touchLingerUntilRef.current = performance.now() + trailDuration;
      }
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", resize);

    const lerp = (from: number, to: number, amt: number) => from + (to - from) * amt;

    let lastHitX = -9999;
    let lastHitY = -9999;
    let cachedEl: Element | null = null;
    let cachedHideTrail = false;
    let cachedInvertColor = false;

    const animate = () => {
      const now = performance.now();
      const dt = Math.min(now - lastTimeRef.current, 33);
      lastTimeRef.current = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const isLingering = !isTouchActiveRef.current && now < touchLingerUntilRef.current;
      const targetAlpha = isMouseModeRef.current || isTouchActiveRef.current || isLingering ? 1 : 0;
      cursorAlphaRef.current = lerp(cursorAlphaRef.current, targetAlpha, isTouchActiveRef.current ? 0.35 : 0.16);
      if (cursorAlphaRef.current < 0.01 && !isMouseModeRef.current && !isTouchActiveRef.current && !isLingering) {
        pointsRef.current = [];
        animRef.current = requestAnimationFrame(animate);
        return;
      }
      ctx.save();
      ctx.globalAlpha = cursorAlphaRef.current;

      // Physics
      const dx = targetRef.current.x - ballRef.current.x;
      const dy = targetRef.current.y - ballRef.current.y;
      velocityRef.current.x += dx * spring;
      velocityRef.current.y += dy * spring;
      velocityRef.current.x *= friction;
      velocityRef.current.y *= friction;
      ballRef.current.x += velocityRef.current.x;
      ballRef.current.y += velocityRef.current.y;

      // Trail
      pointsRef.current.push({ x: ballRef.current.x, y: ballRef.current.y, age: 0 });
      for (let i = 0; i < pointsRef.current.length; i++) {
        pointsRef.current[i].age += dt;
      }
      pointsRef.current = pointsRef.current.filter((p) => p.age < trailDuration);

      // Element under cursor (only query DOM when pointer moved > 2px to avoid per-frame layout sync)
      const hitDx = targetRef.current.x - lastHitX;
      const hitDy = targetRef.current.y - lastHitY;
      if (hitDx * hitDx + hitDy * hitDy > 4) {
        lastHitX = targetRef.current.x;
        lastHitY = targetRef.current.y;
        cachedEl = document.elementFromPoint(lastHitX, lastHitY);
        cachedHideTrail = !!cachedEl?.closest(
          '[aria-label~="trail{hide}"],[data-framer-name~="trail{hide}"]'
        );
        cachedInvertColor = !!cachedEl?.closest(
          '[aria-label~="trail{invert-color}"],[data-framer-name~="trail{invert-color}"]'
        );
      }
      const el = cachedEl;

      // Hide trail check
      if (cachedHideTrail) {
        ctx.restore();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        animRef.current = requestAnimationFrame(animate);
        return;
      }

      // Invert color check
      const currentColor = cachedInvertColor ? colorInverted : color;

      // Draw dot trail ribbon
      if (pointsRef.current.length > 1) {
        ctx.beginPath();
        ctx.moveTo(pointsRef.current[0].x, pointsRef.current[0].y);
        for (let i = 1; i < pointsRef.current.length; i++) {
          const p = pointsRef.current[i];
          ctx.lineTo(p.x, p.y);
        }
        const oldest = pointsRef.current[0];
        const newest = pointsRef.current[pointsRef.current.length - 1];
        const oldestOpacity = 1 - oldest.age / trailDuration;

        const gradient = ctx.createLinearGradient(oldest.x, oldest.y, newest.x, newest.y);
        gradient.addColorStop(0, hexToRgba(currentColor, Math.max(0, oldestOpacity * 0.3)));
        gradient.addColorStop(1, hexToRgba(currentColor, 1));
        ctx.strokeStyle = gradient;
        ctx.lineWidth = Math.max(2, size / 3.5);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();
      }

      // Interactive hover states
      const isRing = !!el?.closest("a, button, [role~='button'], [data-project-card]");
      const hideDot = !!el?.closest('[aria-label~="button"]');
      const linkEl = el?.closest(
        '[aria-label~="trail{link}"],[data-framer-name~="trail{link}"]'
      ) as HTMLElement | null;
      const workCardEl = el?.closest('[aria-label~="work-card"]');
      const isLink = !!linkEl;
      const isWorkCard = !!workCardEl;

      // Link underline
      if (isLink && linkEl) {
        const rect = linkEl.getBoundingClientRect();
        ballRef.current.x = rect.left + rect.width / 2;
        ballRef.current.y = rect.bottom;
        lineTargetWidthRef.current = rect.width;
        lineYRef.current = rect.bottom;
      } else {
        lineTargetWidthRef.current = 0;
      }

      // Radius & Opacities
      const targetRadius = isWorkCard || (!isRing && !isLink) ? size / 2 : hoverSize / 2;
      radiusRef.current = lerp(radiusRef.current, targetRadius, transitionSpeed);
      fillOpacityRef.current = lerp(
        fillOpacityRef.current,
        isWorkCard ? 1 : isRing || isLink ? 0 : 1,
        transitionSpeed
      );
      strokeOpacityRef.current = lerp(
        strokeOpacityRef.current,
        isWorkCard ? 0 : isRing ? 1 : 0,
        transitionSpeed
      );
      lineOpacityRef.current = lerp(
        lineOpacityRef.current,
        isWorkCard ? 0 : isLink ? 1 : 0,
        transitionSpeed
      );

      // Underline animation
      const targetProgress = isLink ? 1 : 0;
      lineProgressRef.current = lerp(lineProgressRef.current, targetProgress, 0.15);
      lineWidthRef.current = lerp(
        lineWidthRef.current,
        lineTargetWidthRef.current * lineProgressRef.current,
        transitionSpeed
      );

      if (!hideDot) {
        if (isLink && lineOpacityRef.current > 0.01 && linkEl) {
          const linkRect = linkEl.getBoundingClientRect();
          const y = linkRect.bottom + 1;
          const currentWidth = lineWidthRef.current;
          const startX = linkRect.left + (linkRect.width - currentWidth) / 2;
          ctx.beginPath();
          ctx.moveTo(startX, y);
          ctx.lineTo(startX + currentWidth, y);
          ctx.strokeStyle = hexToRgba(currentColor, lineOpacityRef.current);
          ctx.lineWidth = Math.max(1, borderWidth - 1);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(ballRef.current.x, ballRef.current.y, radiusRef.current, 0, Math.PI * 2);
          if (strokeOpacityRef.current > 0.01) {
            ctx.strokeStyle = hexToRgba(currentColor, strokeOpacityRef.current);
            ctx.lineWidth = borderWidth;
            ctx.stroke();
          }
          if (fillOpacityRef.current > 0.01) {
            ctx.fillStyle = hexToRgba(currentColor, fillOpacityRef.current);
            ctx.fill();
          }
        }
      }

      ctx.restore();
      animRef.current = requestAnimationFrame(animate);
    };

    lastTimeRef.current = performance.now();
    animRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", resize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [
    mounted,
    color,
    colorInverted,
    size,
    hoverSize,
    borderWidth,
    spring,
    friction,
    trailDuration,
    transitionSpeed,
  ]);

  if (!mounted || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100dvh",
        display: "block",
        pointerEvents: "none",
        zIndex: 9999,
      }}
    />,
    document.body
  );
}
