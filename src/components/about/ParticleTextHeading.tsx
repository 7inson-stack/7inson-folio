"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * Applies the Framer "Partical Effects" (ImageToParticles) physics directly to
 * the "JINSON SAMUEL" typography by sampling the rendered letterforms onto an
 * offscreen canvas using the exact computed styles of the heading.
 *
 * Reference: https://framer.com/m/Partical-Effects-dpsDEx.js@FbwXFuffXbgf70vseDMe
 */

const MAX_PARTICLES = 26000;
const MAX_CANVAS_PIXELS = 8e6;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  phase: number;
  isAccent?: boolean;
}

interface ParticleTextHeadingProps {
  text?: string;
  particleSize?: number;
  density?: number;
  speed?: number;
  pointerRadius?: number;
  pointerStrength?: number;
  drift?: number;
  maxDPR?: number;
  scaleX?: number;
  scaleY?: number;
  variant?: "default" | "desktop-hero";
  suffix?: React.ReactNode;
  accentDot?: boolean;
}

export default function ParticleTextHeading({
  text = "JINSON SAMUEL",
  speed = 1,
  pointerRadius = 110,
  pointerStrength = 1,
  drift = 0,
  maxDPR = 1.5,
  scaleX = 1.32,
  scaleY = 1.24,
  variant = "default",
  suffix,
  accentDot = false,
}: ParticleTextHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const spanRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particleRadiusRef = useRef<number>(1.55);
  const particlesReadyRef = useRef(false);
  const [particlesReady, setParticlesReady] = useState(false);

  useEffect(() => {
    const heading = headingRef.current;
    const span = spanRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!heading || !span || !canvas || !context) return;

    let disposed = false;
    let animationFrame = 0;
    let hasPointer = false;
    let lastClientX = -1e4;
    let lastClientY = -1e4;
    let visible = true;
    let lastTime = 0;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let vectorCanvas: HTMLCanvasElement | null = null;
    let cachedRect: DOMRect | null = null;
    let rectDirty = true;

    const invalidateRect = () => {
      rectDirty = true;
    };

    const getCanvasRect = () => {
      if (rectDirty || !cachedRect) {
        cachedRect = canvas.getBoundingClientRect();
        rectDirty = false;
      }
      return cachedRect;
    };

    const reduceMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const buildParticles = () => {
      if (disposed) return;
      const headingRect = heading.getBoundingClientRect();
      const spanRect = span.getBoundingClientRect();
      if (spanRect.width < 4 || spanRect.height < 4) return;

      const computed = window.getComputedStyle(span);
      const fontSize = parseFloat(computed.fontSize) || 64;
      const fontWeight = computed.fontWeight || "900";
      const fontFamily = computed.fontFamily || "sans-serif";
      const letterSpacing = computed.letterSpacing;
      const wordSpacing = computed.wordSpacing;

      // Measure the actual rasterized glyph width with font, spacing, and stroke
      const measureCanvas = document.createElement("canvas");
      const measureCtx = measureCanvas.getContext("2d");
      if (!measureCtx) return;

      measureCtx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      if ("letterSpacing" in measureCtx && letterSpacing && letterSpacing !== "normal") {
        (measureCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
          letterSpacing;
      }
      if ("wordSpacing" in measureCtx && wordSpacing && wordSpacing !== "normal") {
        (measureCtx as CanvasRenderingContext2D & { wordSpacing: string }).wordSpacing =
          wordSpacing;
      }

      const metrics = measureCtx.measureText(text);
      const isDesktopHeroVariant = variant === "desktop-hero";
      const baseScaleX = isDesktopHeroVariant ? 1 : scaleX;
      const baseScaleY = isDesktopHeroVariant ? 1 : scaleY;
      const strokeThickness = isDesktopHeroVariant ? 0 : fontSize * 0.042;
      const rawTextWidth =
        Math.max(
          metrics.width,
          (metrics.actualBoundingBoxLeft ?? 0) + (metrics.actualBoundingBoxRight ?? 0)
        ) +
        strokeThickness +
        fontSize * 0.08;

      // Account for ancestor CSS transforms (e.g. .scale-wrapper 0.75x on desktop)
      const domScale = span.offsetWidth > 0 ? spanRect.width / span.offsetWidth : 1;
      const headingCssWidth = heading.offsetWidth > 0 ? heading.offsetWidth : headingRect.width / domScale;

      // Fit within the heading container so outer letters never clip on mobile or desktop
      const isMobile = window.innerWidth < 768;
      const padX = isMobile ? 6 : Math.round(Math.max(24, fontSize * 0.35));
      const textEl = span.querySelector('[data-particle-text="true"]') as HTMLElement | null;
      const textRect = textEl?.getBoundingClientRect();
      const dotEl = accentDot
        ? (span.querySelector('[data-accent-dot="true"]') as HTMLElement | null)
        : null;
      const dotRect = dotEl?.getBoundingClientRect();
      const dotCssWidth = dotRect ? dotRect.width / domScale : 0;
      const extraDotWidth = dotCssWidth > 0 ? dotCssWidth + fontSize * 0.08 : 0;
      const maxAvailableWidth =
        isMobile || isDesktopHeroVariant
          ? Math.max(200, headingCssWidth - padX * 2 - extraDotWidth)
          : Math.max(headingCssWidth, window.innerWidth - 16);
      const effectiveScaleX =
        rawTextWidth * baseScaleX > maxAvailableWidth
          ? (maxAvailableWidth * 0.98) / rawTextWidth
          : baseScaleX;
      const effectiveScaleY =
        isMobile || isDesktopHeroVariant
          ? effectiveScaleX * (baseScaleY / baseScaleX)
          : baseScaleY;

      const renderedWidth = Math.max(span.offsetWidth, rawTextWidth * effectiveScaleX + extraDotWidth);
      const rawTextHeight =
        (metrics.actualBoundingBoxAscent ?? fontSize * 0.8) +
        (metrics.actualBoundingBoxDescent ?? fontSize * 0.2) +
        strokeThickness +
        fontSize * 0.12;
      const renderedHeight = Math.max(span.offsetHeight, rawTextHeight * effectiveScaleY);

      // Generous padding on desktop; tight safe padding on mobile so canvas never crosses frame
      const padY = Math.round(Math.max(16, renderedHeight * 0.28));

      width = Math.ceil(renderedWidth + padX * 2);
      height = Math.ceil(renderedHeight + padY * 2);

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        isMobile ? 2 : Math.max(1, maxDPR),
        Math.sqrt(MAX_CANVAS_PIXELS / Math.max(1, width * height))
      );

      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Rasterize the exact typography onto an offscreen sample canvas
      const sampleCanvas = document.createElement("canvas");
      sampleCanvas.width = width;
      sampleCanvas.height = height;
      const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
      if (!sampleCtx) return;

      // High-DPI vector snapshot for razor-sharp curves & edges at rest
      const offscreenVector = isDesktopHeroVariant ? document.createElement("canvas") : null;
      if (offscreenVector) {
        offscreenVector.width = canvas.width;
        offscreenVector.height = canvas.height;
      }
      const vCtx = offscreenVector?.getContext("2d");
      if (vCtx) {
        vCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      const textCenterX = textRect
        ? (textRect.left - spanRect.left + textRect.width / 2) / domScale + padX
        : width / 2;
      const textCenterY = textRect
        ? (textRect.top - spanRect.top + textRect.height / 2) / domScale + padY
        : height / 2;
      sampleCtx.clearRect(0, 0, width, height);
      sampleCtx.save();
      sampleCtx.translate(textCenterX, textCenterY);
      sampleCtx.scale(effectiveScaleX, effectiveScaleY);

      sampleCtx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      sampleCtx.textAlign = "center";
      sampleCtx.textBaseline = "middle";
      sampleCtx.fillStyle = "#000000";
      sampleCtx.strokeStyle = "#000000";
      sampleCtx.lineWidth = strokeThickness;
      sampleCtx.lineJoin = "miter";
      sampleCtx.miterLimit = 2;

      if ("letterSpacing" in sampleCtx && letterSpacing && letterSpacing !== "normal") {
        (sampleCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
          letterSpacing;
      }
      if ("wordSpacing" in sampleCtx && wordSpacing && wordSpacing !== "normal") {
        (sampleCtx as CanvasRenderingContext2D & { wordSpacing: string }).wordSpacing =
          wordSpacing;
      }

      if (!isDesktopHeroVariant) {
        sampleCtx.strokeText(text, 0, 0);
      }
      sampleCtx.fillText(text, 0, 0);
      sampleCtx.restore();

      const pixels = sampleCtx.getImageData(0, 0, width, height).data;

      // Precision integer grid spacing; on desktop hero keep fine 2px grid without inflating from empty box area
      const targetStep = isDesktopHeroVariant
        ? 2
        : width < 520
        ? Math.max(2, Math.round(fontSize / 14))
        : Math.max(4, Math.round(fontSize / 24));
      let sampleStep = targetStep;
      if (!isDesktopHeroVariant) {
        while (
          Math.ceil(width / sampleStep) * Math.ceil(height / sampleStep) >
          MAX_PARTICLES
        ) {
          sampleStep += 1;
        }
      }

      // Seamless overlap on desktop hero for razor-sharp curves & edges
      particleRadiusRef.current = Math.max(
        0.75,
        sampleStep * (isDesktopHeroVariant ? 0.56 : 0.38)
      );

      const cols = Math.floor(width / sampleStep);
      const rows = Math.floor(height / sampleStep);
      const grid = new Uint8Array(cols * rows);

      // Center grid over the rasterized text so strokes align symmetrically
      const offsetX = Math.floor((width - cols * sampleStep) / 2);
      const offsetY = Math.floor((height - rows * sampleStep) / 2);

      // Area-averaged cell sampling eliminates single-pixel aliasing gaps on curves & diagonals
      for (let row = 0; row < rows; row++) {
        const cy = offsetY + row * sampleStep;
        for (let col = 0; col < cols; col++) {
          const cx = offsetX + col * sampleStep;
          const x0 = Math.max(0, cx);
          const y0 = Math.max(0, cy);
          const x1 = Math.min(width - 1, cx + Math.max(1, sampleStep - 1));
          const y1 = Math.min(height - 1, cy + Math.max(1, sampleStep - 1));

          let alphaSum = 0;
          let count = 0;
          for (let sy = y0; sy <= y1; sy++) {
            for (let sx = x0; sx <= x1; sx++) {
              alphaSum += pixels[(sy * width + sx) * 4 + 3];
              count++;
            }
          }
          const alphaThreshold = isDesktopHeroVariant ? 128 : 155;
          if (count > 0 && alphaSum / count >= alphaThreshold) {
            grid[row * cols + col] = 1;
          }
        }
      }

      // Prune only truly isolated specks; preserve clean curves, diagonals, and corners
      const nextParticles: Particle[] = [];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          if (grid[row * cols + col] === 0) continue;

          let orthogonalNeighbors = 0;
          let diagonalNeighbors = 0;
          if (row > 0 && grid[(row - 1) * cols + col]) orthogonalNeighbors++;
          if (row < rows - 1 && grid[(row + 1) * cols + col]) orthogonalNeighbors++;
          if (col > 0 && grid[row * cols + (col - 1)]) orthogonalNeighbors++;
          if (col < cols - 1 && grid[row * cols + (col + 1)]) orthogonalNeighbors++;

          if (row > 0 && col > 0 && grid[(row - 1) * cols + (col - 1)]) diagonalNeighbors++;
          if (row > 0 && col < cols - 1 && grid[(row - 1) * cols + (col + 1)]) diagonalNeighbors++;
          if (row < rows - 1 && col > 0 && grid[(row + 1) * cols + (col - 1)]) diagonalNeighbors++;
          if (row < rows - 1 && col < cols - 1 && grid[(row + 1) * cols + (col + 1)]) diagonalNeighbors++;

          if (orthogonalNeighbors === 0) continue;
          if (orthogonalNeighbors === 1 && diagonalNeighbors === 0) continue;

          const tx = offsetX + col * sampleStep + sampleStep * 0.5;
          const ty = offsetY + row * sampleStep + sampleStep * 0.5;
          const angle = Math.random() * Math.PI * 2;
          const distance =
            reduceMotion || isDesktopHeroVariant
              ? 0
              : Math.hypot(width, height) * (0.03 + Math.random() * 0.06);

          nextParticles.push({
            x: tx + Math.cos(angle) * distance,
            y: ty + Math.sin(angle) * distance,
            vx: 0,
            vy: 0,
            tx,
            ty,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }

      // Sample the orange accent dot into orange particles at its exact unscaled DOM coordinates
      if (dotRect && dotCssWidth > 2) {
        const dotCenterX = (dotRect.left - spanRect.left + dotRect.width / 2) / domScale + padX;
        const dotCenterY = (dotRect.top - spanRect.top + dotRect.height / 2) / domScale + padY;
        const dotRadius = dotCssWidth / 2;
        const minX = Math.floor(dotCenterX - dotRadius);
        const maxX = Math.ceil(dotCenterX + dotRadius);
        const minY = Math.floor(dotCenterY - dotRadius);
        const maxY = Math.ceil(dotCenterY + dotRadius);
        for (let py = minY; py <= maxY; py += sampleStep) {
          for (let px = minX; px <= maxX; px += sampleStep) {
            const dx = px - dotCenterX;
            const dy = py - dotCenterY;
            if (dx * dx + dy * dy <= dotRadius * dotRadius) {
              nextParticles.push({
                x: px,
                y: py,
                vx: 0,
                vy: 0,
                tx: px,
                ty: py,
                phase: Math.random() * Math.PI * 2,
                isAccent: true,
              });
            }
          }
        }
        if (vCtx) {
          vCtx.save();
          vCtx.fillStyle = "#ff4500";
          vCtx.beginPath();
          vCtx.arc(dotCenterX, dotCenterY, dotRadius, 0, Math.PI * 2);
          vCtx.fill();
          vCtx.restore();
        }
      }

      if (vCtx && offscreenVector) {
        vCtx.save();
        vCtx.translate(textCenterX, textCenterY);
        vCtx.scale(effectiveScaleX, effectiveScaleY);
        vCtx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
        vCtx.textAlign = "center";
        vCtx.textBaseline = "middle";
        vCtx.fillStyle = "#080808";
        if ("letterSpacing" in vCtx && letterSpacing && letterSpacing !== "normal") {
          (vCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
            letterSpacing;
        }
        if ("wordSpacing" in vCtx && wordSpacing && wordSpacing !== "normal") {
          (vCtx as CanvasRenderingContext2D & { wordSpacing: string }).wordSpacing =
            wordSpacing;
        }
        vCtx.fillText(text, 0, 0);
        vCtx.restore();
        vectorCanvas = offscreenVector;
      }

      particles = nextParticles;
      rectDirty = true;
      if (nextParticles.length > 0) {
        if (!particlesReadyRef.current) {
          particlesReadyRef.current = true;
          setParticlesReady(true);
        }
        wakeLoop();
      }
    };

    const onPointerLeave = () => {
      hasPointer = false;
      lastClientX = -1e4;
      lastClientY = -1e4;
    };

    let resizeRaf = 0;
    const scheduleBuildParticles = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        buildParticles();
      });
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleBuildParticles)
        : undefined;
    resizeObserver?.observe(span);

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              visible = entries[0]?.isIntersecting ?? true;
              if (visible) wakeLoop();
            },
            { rootMargin: "100px" }
          )
        : undefined;
    intersectionObserver?.observe(span);

    let vectorBlend = variant === "desktop-hero" ? 1 : 0;
    let smoothPointerX = -1e4;
    let smoothPointerY = -1e4;
    let pointerActiveSmooth = false;

    const wakeLoop = () => {
      if (!disposed && !animationFrame && visible && !document.hidden && particles.length > 0) {
        lastTime = 0;
        animationFrame = requestAnimationFrame(render);
      }
    };

    const render = (time: number) => {
      if (disposed) return;
      animationFrame = 0;
      if (!visible || !width || !height || particles.length === 0) return;

      const delta = lastTime ? Math.min(2, (time - lastTime) / 16.67) : 1;
      lastTime = time;

      // Use cached getBoundingClientRect() (invalidated on scroll/resize) so we never force layout per frame
      let rawPointerX = -1e4;
      let rawPointerY = -1e4;
      let pointerInRange = false;
      if (hasPointer) {
        const rect = getCanvasRect();
        const scaleToCanvasX = rect.width > 0 ? width / rect.width : 1;
        const scaleToCanvasY = rect.height > 0 ? height / rect.height : 1;
        const x = (lastClientX - rect.left) * scaleToCanvasX;
        const y = (lastClientY - rect.top) * scaleToCanvasY;
        if (
          x >= -pointerRadius &&
          x <= width + pointerRadius &&
          y >= -pointerRadius &&
          y <= height + pointerRadius
        ) {
          rawPointerX = x;
          rawPointerY = y;
          pointerInRange = true;
        }
      }

      if (pointerInRange) {
        if (!pointerActiveSmooth) {
          smoothPointerX = rawPointerX;
          smoothPointerY = rawPointerY;
          pointerActiveSmooth = true;
        } else {
          const pLerp = Math.min(1, 0.35 * delta);
          smoothPointerX += (rawPointerX - smoothPointerX) * pLerp;
          smoothPointerY += (rawPointerY - smoothPointerY) * pLerp;
        }
      } else {
        pointerActiveSmooth = false;
        smoothPointerX = -1e4;
        smoothPointerY = -1e4;
      }

      const pointerX = smoothPointerX;
      const pointerY = smoothPointerY;

      context.clearRect(0, 0, width, height);

      const repelEase = Math.min(0.42, 0.24 * delta);
      const repelDamping = Math.pow(0.8, delta);
      const returnEase = Math.min(0.32, 0.085 * Math.max(0.15, speed) * delta);
      const returnDamping = Math.pow(0.84, delta);

      const radius = Math.max(0, pointerRadius);
      const radiusSquared = radius * radius;
      const radiusPx = particleRadiusRef.current;
      const wobble = reduceMotion ? 0 : drift;

      let allSettled = true;
      for (const particle of particles) {
        const dx = particle.x - pointerX;
        const dy = particle.y - pointerY;
        const distanceSquared = dx * dx + dy * dy;

        let targetX = particle.tx;
        let targetY = particle.ty;
        const isRepelled = distanceSquared < radiusSquared && radius > 0;

        if (isRepelled) {
          const distance = Math.max(0.001, Math.sqrt(distanceSquared));
          const falloff = 1 - distance / radius;
          const force =
            falloff *
            falloff *
            pointerStrength *
            Math.min(90, radius * 0.65);
          targetX += (dx / distance) * force;
          targetY += (dy / distance) * force;
        }

        if (wobble !== 0) {
          targetX += Math.sin(time * 0.0012 + particle.phase) * wobble;
          targetY += Math.cos(time * 0.001 + particle.phase) * wobble;
        }

        const ease = isRepelled ? repelEase : returnEase;
        const damping = isRepelled ? repelDamping : returnDamping;

        particle.vx = (particle.vx + (targetX - particle.x) * ease) * damping;
        particle.vy = (particle.vy + (targetY - particle.y) * ease) * damping;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;

        // Lock onto exact grid position once settled so resting letters stay razor-sharp
        if (
          !isRepelled &&
          wobble === 0 &&
          Math.abs(particle.tx - particle.x) < 0.12 &&
          Math.abs(particle.ty - particle.y) < 0.12 &&
          Math.abs(particle.vx) < 0.05 &&
          Math.abs(particle.vy) < 0.05
        ) {
          particle.x = particle.tx;
          particle.y = particle.ty;
          particle.vx = 0;
          particle.vy = 0;
        } else {
          allSettled = false;
        }
      }
      if (variant === "desktop-hero" && vectorCanvas) {
        vectorBlend = allSettled
          ? Math.min(1, vectorBlend + 0.08 * delta)
          : Math.max(0, vectorBlend - 0.18 * delta);
      } else {
        vectorBlend = 0;
      }

      if (vectorBlend > 0.005 && vectorCanvas) {
        context.save();
        context.globalAlpha = vectorBlend;
        context.drawImage(vectorCanvas, 0, 0, width, height);
        context.restore();
      }

      const particleAlpha = 1 - vectorBlend;
      if (particleAlpha > 0.005 && radiusPx > 0.05) {
        context.save();
        context.globalAlpha = particleAlpha;
        context.beginPath();
        for (const particle of particles) {
          if (!particle.isAccent) {
            context.moveTo(particle.x + radiusPx, particle.y);
            context.arc(particle.x, particle.y, radiusPx, 0, Math.PI * 2);
          }
        }
        context.fillStyle = "#000000";
        context.fill();

        if (accentDot) {
          context.beginPath();
          for (const particle of particles) {
            if (particle.isAccent) {
              context.moveTo(particle.x + radiusPx, particle.y);
              context.arc(particle.x, particle.y, radiusPx, 0, Math.PI * 2);
            }
          }
          context.fillStyle = "#ff4500";
          context.fill();
        }
        context.restore();
      }

      const settledDone =
        allSettled &&
        !pointerInRange &&
        wobble === 0 &&
        (variant !== "desktop-hero" || vectorBlend >= 0.999);

      if (!settledDone && visible && !document.hidden) {
        animationFrame = requestAnimationFrame(render);
      }
    };

    const onWakePointerMove = (e: PointerEvent) => {
      if (!visible || !width || !height) return;
      if (e.target instanceof Element && e.target.closest('[data-open="true"]')) {
        onPointerLeave();
        return;
      }
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      hasPointer = true;
      wakeLoop();
    };
    const onWakeTouchMove = (e: TouchEvent) => {
      if (!visible || !width || !height) return;
      const t = e.touches[0];
      if (!t) return;
      if (e.target instanceof Element && e.target.closest('[data-open="true"]')) {
        onPointerLeave();
        return;
      }
      lastClientX = t.clientX;
      lastClientY = t.clientY;
      hasPointer = true;
      wakeLoop();
    };
    const onVisibilityWake = () => {
      if (!document.hidden && visible) wakeLoop();
    };

    window.addEventListener("pointermove", onWakePointerMove, { passive: true });
    window.addEventListener("touchstart", onWakeTouchMove, { passive: true });
    window.addEventListener("touchmove", onWakeTouchMove, { passive: true });
    window.addEventListener("touchend", onPointerLeave, { passive: true });
    window.addEventListener("touchcancel", onPointerLeave, { passive: true });
    window.addEventListener("scroll", invalidateRect, { passive: true });
    window.addEventListener("resize", invalidateRect, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityWake);

    // Build particles once fonts are ready (and synchronously if Font Loading API is unavailable).
    // buildParticles() calls wakeLoop() so the canvas always paints immediately after refresh/resize.
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) buildParticles();
      });
    } else {
      buildParticles();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(animationFrame);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("pointermove", onWakePointerMove);
      window.removeEventListener("touchstart", onWakeTouchMove);
      window.removeEventListener("touchmove", onWakeTouchMove);
      window.removeEventListener("touchend", onPointerLeave);
      window.removeEventListener("touchcancel", onPointerLeave);
      window.removeEventListener("scroll", invalidateRect);
      window.removeEventListener("resize", invalidateRect);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityWake);
    };
  }, [text, speed, pointerRadius, pointerStrength, drift, maxDPR, scaleX, scaleY]);

  const isDesktopHero = variant === "desktop-hero";

  return (
    <h1
      ref={headingRef}
      aria-label={text}
      className={`whitespace-nowrap flex items-baseline z-10 relative overflow-visible ${
        isDesktopHero
          ? "w-full justify-end text-right font-sans text-[clamp(5.25rem,min(8.6vw,15svh),11.5rem)] md:max-lg:text-[clamp(2.85rem,5.4vw,4.15rem)] max-md:text-[clamp(2.05rem,9.2vw,2.85rem)] font-normal tracking-[0.02em] max-md:tracking-[0em] [word-spacing:0.12em] max-md:[word-spacing:0.06em] leading-[0.88] text-[#080808]"
          : "font-akzidenz font-black w-full uppercase leading-[0.9] [word-spacing:0.22em] text-[#000000] text-center max-md:text-right justify-center max-md:justify-end"
      }`}
    >
      <span className="relative inline-block">
        {/* Preserves exact typography metrics, layout box, and text selection */}
        <span
          ref={spanRef}
          className={`inline-flex items-baseline select-text ${
            isDesktopHero
              ? "origin-right"
              : "origin-center max-md:origin-right scale-x-[1.32] scale-y-[1.24] tracking-[0.015em] [-webkit-text-stroke:0.02em_#000000] text-[clamp(1.6rem,7.6vw,10.2rem)] max-md:text-[clamp(1.65rem,7.2vw,2.45rem)] md:max-lg:text-[clamp(4.6rem,9.6vw,6.4rem)]"
          } ${
            particlesReady ? "opacity-0" : "opacity-100"
          }`}
        >
          <span data-particle-text="true">{text}</span>
          {accentDot && (
            <span
              data-accent-dot="true"
              className="ml-[0.03em] inline-block size-[0.22em] rounded-full bg-accent shrink-0 align-baseline"
              aria-hidden="true"
            />
          )}
        </span>
        {/* Particle-rendered letterforms aligned directly over the heading */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${
            isDesktopHero
              ? "left-1/2 -translate-x-1/2"
              : "left-1/2 max-md:left-auto max-md:right-0 -translate-x-1/2 max-md:translate-x-0"
          }`}
        />
      </span>
      {suffix}
    </h1>
  );
}
