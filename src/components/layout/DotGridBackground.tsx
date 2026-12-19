"use client";

import React, { useEffect, useRef } from "react";

function smoothstep(t: number) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function resolveVar(raw: string, el: HTMLElement | null): string {
  const s = raw.trim();
  if (!s.startsWith("var(")) return s;
  const inner = s.slice(4, -1).trim();
  const commaIdx = inner.indexOf(",");
  const varName = (commaIdx !== -1 ? inner.slice(0, commaIdx) : inner).trim();
  const fallback = commaIdx !== -1 ? inner.slice(commaIdx + 1).trim() : "";
  try {
    if (el) {
      const resolved = getComputedStyle(el).getPropertyValue(varName).trim();
      if (resolved) return resolved;
    }
  } catch (_) {}
  if (fallback) return resolveVar(fallback, el);
  return "#ffffff";
}

function parseColor(raw: string, el: HTMLElement | null) {
  const color = resolveVar(raw, el);
  if (color.startsWith("rgb")) {
    const m = color.match(/[\d.]+/g) || [];
    return {
      r: Number(m[0]) || 0,
      g: Number(m[1]) || 0,
      b: Number(m[2]) || 0,
    };
  }
  let h = color.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h.slice(0, 6), 16);
  if (isNaN(n)) return { r: 255, g: 255, b: 255 };
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  };
}

export interface DotGridBackgroundProps {
  dotColor?: string;
  dotSize?: number;
  dotSpacing?: number;
  orbitSpeed?: number;
  impactRadius?: number;
  scaleOnHover?: number;
  enableRevolve?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

export default function DotGridBackground({
  dotColor = "rgba(255, 255, 255, 0.22)",
  dotSize = 2,
  dotSpacing = 24,
  orbitSpeed = 1.5,
  impactRadius = 120,
  scaleOnHover = 2.0,
  enableRevolve = true,
  style,
  className = "",
}: DotGridBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const cfgRef = useRef({
    dotColor,
    dotSize,
    dotSpacing,
    orbitSpeed,
    impactRadius,
    scaleOnHover,
    enableRevolve,
  });

  cfgRef.current.dotColor = dotColor;
  cfgRef.current.dotSize = dotSize;
  cfgRef.current.dotSpacing = dotSpacing;
  cfgRef.current.orbitSpeed = orbitSpeed;
  cfgRef.current.impactRadius = impactRadius;
  cfgRef.current.scaleOnHover = scaleOnHover;
  cfgRef.current.enableRevolve = enableRevolve;

  const dotsRef = useRef<
    Array<{
      bx: number;
      by: number;
      inclination: number;
      ascension: number;
      phase: number;
      speedMult: number;
    }>
  >([]);

  const spacingSnapRef = useRef(dotSpacing);
  const gridMetaRef = useRef({ cols: 0, rows: 0, sp: dotSpacing });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const TAU = Math.PI * 2;
    let W = 0;
    let H = 0;
    const mouse = { x: -9999, y: -9999 };
    let lastDrawnMouse = { x: -9999, y: -9999 };
    let hovering = false;
    let leaveTs = 0;
    let prevTs = 0;
    let raf = 0;
    let globalAngle = 0;
    let cachedColorStr = "";
    let cachedRgb = { r: 255, g: 255, b: 255 };
    let prevDirty: { x: number; y: number; w: number; h: number } | null = null;

    const getRgb = (colorStr: string) => {
      if (colorStr !== cachedColorStr) {
        cachedColorStr = colorStr;
        cachedRgb = parseColor(colorStr, canvas);
      }
      return cachedRgb;
    };

    function buildDots() {
      const sp = cfgRef.current.dotSpacing;
      spacingSnapRef.current = sp;
      const cols = Math.ceil(W / sp) + 2;
      const rows = Math.ceil(H / sp) + 2;
      gridMetaRef.current = { cols, rows, sp };
      const next: typeof dotsRef.current = new Array(rows * cols);
      let idx = 0;
      for (let r = 0; r < rows; r++) {
        const by = r * sp;
        for (let c = 0; c < cols; c++) {
          next[idx++] = {
            bx: c * sp,
            by,
            inclination: Math.random() * Math.PI,
            ascension: Math.random() * TAU,
            phase: Math.random() * TAU,
            speedMult: 0.7 + Math.random() * 0.6,
          };
        }
      }
      dotsRef.current = next;
    }

    function drawStaticAll() {
      if (!ctx || W <= 0 || H <= 0) return;
      const cfg = cfgRef.current;
      const rgb = getRgb(cfg.dotColor);
      const baseR = cfg.dotSize / 2;
      ctx.clearRect(0, 0, W, H);
      ctx.beginPath();
      const dots = dotsRef.current;
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        ctx.moveTo(d.bx + baseR, d.by);
        ctx.arc(d.bx, d.by, baseR, 0, TAU);
      }
      ctx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},0.25)`;
      ctx.fill();
      prevDirty = null;
    }

    let resizeRaf = 0;
    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      if (Math.abs(rect.width - W) < 0.5 && Math.abs(rect.height - H) < 0.5 && W > 0 && H > 0) {
        return;
      }
      W = rect.width;
      H = rect.height;

      // Clamp backing buffer so ultra-tall pages never exceed Chrome GPU texture limits
      const rawDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const maxDim = 8192;
      const maxPixels = 12_000_000;
      let dpr = rawDpr;
      if (W * dpr > maxDim) dpr = Math.min(dpr, maxDim / W);
      if (H * dpr > maxDim) dpr = Math.min(dpr, maxDim / H);
      if (W * H * dpr * dpr > maxPixels) {
        dpr = Math.min(dpr, Math.sqrt(maxPixels / Math.max(1, W * H)));
      }
      dpr = Math.max(0.5, dpr);

      const pw = Math.max(1, Math.round(W * dpr));
      const ph = Math.max(1, Math.round(H * dpr));
      canvas.width = pw;
      canvas.height = ph;
      ctx.setTransform(pw / W, 0, 0, ph / H, 0, 0);
      buildDots();
      drawStaticAll();
    }

    let isVisible = true;
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const startLoop = () => {
      if (!raf && isVisible && !document.hidden && !reduceMotion) {
        prevTs = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    const ro = new ResizeObserver(() => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        resize();
      });
    });
    ro.observe(canvas);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
              if (isVisible) {
                if (hovering || prevDirty) startLoop();
              } else if (raf) {
                cancelAnimationFrame(raf);
                raf = 0;
              }
            },
            { threshold: 0 }
          )
        : null;
    io?.observe(canvas);

    resize();

    // Track mouse & touch on window so pointer-events-none canvas still receives reactive events
    const updatePointerPos = (clientX: number, clientY: number, target?: EventTarget | null) => {
      if (!canvas || !isVisible) return;
      if (target instanceof Element && target.closest('[data-open="true"]')) {
        if (hovering) {
          hovering = false;
          leaveTs = performance.now();
          startLoop();
        }
        return;
      }
      const rect = canvas.getBoundingClientRect();
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        mouse.x = clientX - rect.left;
        mouse.y = clientY - rect.top;
        hovering = true;
        startLoop();
      } else if (hovering) {
        hovering = false;
        leaveTs = performance.now();
        startLoop();
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      updatePointerPos(e.clientX, e.clientY, e.target);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) updatePointerPos(t.clientX, t.clientY, e.target);
    };

    const handleMouseLeave = () => {
      if (hovering) {
        hovering = false;
        leaveTs = performance.now();
        startLoop();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!document.hidden && isVisible && (hovering || prevDirty)) {
        startLoop();
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("touchstart", handleTouchMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleMouseLeave, { passive: true });
    window.addEventListener("touchcancel", handleMouseLeave, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    function loop(ts: number) {
      raf = 0;
      if (W <= 0 || H <= 0) return;

      const dt = Math.min((ts - (prevTs || ts)) / 1000, 0.05);
      prevTs = ts;
      const cfg = cfgRef.current;

      if (spacingSnapRef.current !== cfg.dotSpacing) {
        buildDots();
        drawStaticAll();
      }

      globalAngle += cfg.orbitSpeed * dt;

      const rgb = getRgb(cfg.dotColor);
      const timeSinceLeave = hovering ? 0 : Math.max(0, ts - leaveTs) / 1000;
      const decay = hovering ? 1 : smoothstep(Math.max(0, 1 - timeSinceLeave * 1.5));
      const isActive = (hovering || decay > 0.001) && mouse.x > -9000;

      if (isActive) {
        lastDrawnMouse.x = mouse.x;
        lastDrawnMouse.y = mouse.y;
      }

      const mx = isActive ? mouse.x : lastDrawnMouse.x;
      const my = isActive ? mouse.y : lastDrawnMouse.y;
      const baseR = cfg.dotSize / 2;
      const maxOrbit = cfg.dotSpacing * 0.7;
      const pad = cfg.impactRadius + maxOrbit + baseR * cfg.scaleOnHover + 6;

      let currBox: { x: number; y: number; w: number; h: number } | null = null;
      if (isActive) {
        const x0 = Math.max(0, Math.floor(mx - pad));
        const y0 = Math.max(0, Math.floor(my - pad));
        const x1 = Math.min(W, Math.ceil(mx + pad));
        const y1 = Math.min(H, Math.ceil(my + pad));
        if (x1 > x0 && y1 > y0) {
          currBox = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
        }
      }

      // Compute dirty union of previous and current hover boxes (O(1) regardless of page height)
      let dx = 0;
      let dy = 0;
      let dw = 0;
      let dh = 0;
      if (prevDirty && currBox) {
        const x0 = Math.min(prevDirty.x, currBox.x);
        const y0 = Math.min(prevDirty.y, currBox.y);
        const x1 = Math.max(prevDirty.x + prevDirty.w, currBox.x + currBox.w);
        const y1 = Math.max(prevDirty.y + prevDirty.h, currBox.y + currBox.h);
        dx = x0;
        dy = y0;
        dw = x1 - x0;
        dh = y1 - y0;
      } else if (prevDirty) {
        dx = prevDirty.x;
        dy = prevDirty.y;
        dw = prevDirty.w;
        dh = prevDirty.h;
      } else if (currBox) {
        dx = currBox.x;
        dy = currBox.y;
        dw = currBox.w;
        dh = currBox.h;
      }

      if (dw > 0 && dh > 0) {
        const { cols, rows, sp } = gridMetaRef.current;
        const dots = dotsRef.current;
        const margin = maxOrbit + baseR * cfg.scaleOnHover + 4;
        const minC = Math.max(0, Math.floor((dx - margin) / sp));
        const maxC = Math.min(cols - 1, Math.ceil((dx + dw + margin) / sp));
        const minR = Math.max(0, Math.floor((dy - margin) / sp));
        const maxR = Math.min(rows - 1, Math.ceil((dy + dh + margin) / sp));
        const impactR = cfg.impactRadius;
        const impactRSq = impactR * impactR;

        ctx!.save();
        ctx!.clearRect(dx, dy, dw, dh);
        ctx!.beginPath();
        ctx!.rect(dx, dy, dw, dh);
        ctx!.clip();

        // Batch all unaffected dots inside dirty rect into one fill() call
        ctx!.beginPath();
        const activeIndices: number[] = [];
        for (let r = minR; r <= maxR; r++) {
          const rowOffset = r * cols;
          for (let c = minC; c <= maxC; c++) {
            const idx = rowOffset + c;
            const d = dots[idx];
            if (!d) continue;
            if (isActive) {
              const ddx = d.bx - mx;
              const ddy = d.by - my;
              const distSq = ddx * ddx + ddy * ddy;
              if (distSq > 0 && distSq < impactRSq) {
                activeIndices.push(idx);
                continue;
              }
            }
            ctx!.moveTo(d.bx + baseR, d.by);
            ctx!.arc(d.bx, d.by, baseR, 0, TAU);
          }
        }
        ctx!.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},0.25)`;
        ctx!.fill();

        // Draw only the ~50 dots inside impactRadius
        for (let i = 0; i < activeIndices.length; i++) {
          const d = dots[activeIndices[i]];
          const ddx = d.bx - mx;
          const ddy = d.by - my;
          const dist = Math.sqrt(ddx * ddx + ddy * ddy);
          const t = dist / impactR;
          const inf = smoothstep(1 - t) * decay;
          let x = d.bx;
          let y = d.by;
          let scale = 1;
          let alpha = 0.25;

          if (cfg.enableRevolve) {
            const orbitR = (1 - t) * maxOrbit * inf;
            const theta = globalAngle * d.speedMult + d.phase;
            const cosA = Math.cos(d.ascension);
            const sinA = Math.sin(d.ascension);
            const cosI = Math.cos(d.inclination);
            const sinI = Math.sin(d.inclination);
            const lx = Math.cos(theta);
            const ly = Math.sin(theta) * cosI;
            const lz = Math.sin(theta) * sinI;

            x = d.bx + (lx * cosA - ly * sinA) * orbitR;
            y = d.by + (lx * sinA + ly * cosA) * orbitR;

            const depthScale = 0.75 + 0.25 * ((lz + 1) * 0.5);
            scale = (1 + (cfg.scaleOnHover - 1) * inf) * depthScale;
            alpha = (0.25 + 0.75 * inf) * depthScale;
          } else {
            scale = 1 + (cfg.scaleOnHover - 1) * inf;
            alpha = 0.25 + 0.75 * inf;
          }

          ctx!.beginPath();
          ctx!.arc(x, y, baseR * scale, 0, TAU);
          ctx!.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha})`;
          ctx!.fill();
        }

        ctx!.restore();
      }

      prevDirty = currBox;

      if (isActive && isVisible && !document.hidden && !reduceMotion) {
        raf = requestAnimationFrame(loop);
      } else if (!isActive) {
        mouse.x = -9999;
        mouse.y = -9999;
      }
    }

    return () => {
      cancelAnimationFrame(raf);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      io?.disconnect();
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchstart", handleTouchMove);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleMouseLeave);
      window.removeEventListener("touchcancel", handleMouseLeave);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block size-full ${className}`}
      style={{ ...style }}
    />
  );
}
