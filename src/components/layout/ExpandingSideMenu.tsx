"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import InteractiveEyes from "@/components/layout/InteractiveEyes";

const VERTEX_SHADER = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_pixelRatio;
uniform vec4 u_colors[8];
uniform int u_colors_length;
uniform float u_contrast;
uniform float u_saturation;
uniform float u_exposure;
uniform float u_scale;
uniform float u_seed;
uniform float u_speed;
uniform float u_turbAmp;
uniform float u_turbFreq;
uniform float u_turbIter;
uniform float u_waveFreq;

const float GOLDEN_ANGLE = 2.3999632;
const float TAU = 6.28318530;

uvec3 hash3(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  return v;
}

vec3 seedRandom(float seedVal) {
  uvec3 s = uvec3(
    floatBitsToUint(seedVal),
    floatBitsToUint(seedVal * 1.5 + 7.31),
    floatBitsToUint(seedVal * 2.7 + 13.37)
  );
  s = hash3(s);
  return vec3(s) / float(0xFFFFFFFFu);
}

vec3 toLinear(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }
vec3 toSrgb(vec3 c) { return pow(clamp(c, 0.0, 1.0), vec3(0.4545)); }

vec3 linearToOklab(vec3 c) {
  float l = pow(max(0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b, 0.0), 1.0/3.0);
  float m = pow(max(0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b, 0.0), 1.0/3.0);
  float s = pow(max(0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b, 0.0), 1.0/3.0);
  return vec3(
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
  );
}

vec3 oklabToLinear(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  return vec3(
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 oklabToLch(vec3 lab) { return vec3(lab.x, length(lab.yz), atan(lab.z, lab.y)); }
vec3 lchToOklab(vec3 lch) { return vec3(lch.x, lch.y * cos(lch.z), lch.y * sin(lch.z)); }

vec3 mixLch(vec3 lab0, vec3 lab1, float t) {
  vec3 lch0 = oklabToLch(lab0);
  vec3 lch1 = oklabToLch(lab1);
  if (lch0.y < 0.05) lch0.z = lch1.z;
  if (lch1.y < 0.05) lch1.z = lch0.z;
  float dh = lch1.z - lch0.z;
  if (dh > 3.14159265) dh -= 6.28318530;
  if (dh < -3.14159265) dh += 6.28318530;
  return lchToOklab(vec3(mix(lch0.x, lch1.x, t), mix(lch0.y, lch1.y, t), lch0.z + dh * t));
}

vec3 getColor(int idx) {
  int safeIdx = clamp(idx, 0, u_colors_length - 1);
  return u_colors[safeIdx].rgb;
}

vec3 paletteN(float t, int count) {
  if (count < 2) return toLinear(getColor(0));
  float segmentSize = 1.0 / float(count - 1);
  t = clamp(t, 0.0, 1.0);
  int idx = min(int(floor(t / segmentSize)), count - 2);
  float localT = clamp((t - float(idx) * segmentSize) / segmentSize, 0.0, 1.0);
  vec3 lab0 = linearToOklab(toLinear(getColor(idx)));
  vec3 lab1 = linearToOklab(toLinear(getColor(idx + 1)));
  return oklabToLinear(mixLch(lab0, lab1, localT));
}

vec3 applyContrastSaturation(vec3 linearRgb, float contrast, float saturation) {
  vec3 lab = linearToOklab(linearRgb);
  float C = length(lab.yz) * saturation;
  float h = atan(lab.z, lab.y);
  lab.x = clamp((lab.x - 0.5) * contrast + 0.5, 0.0, 1.0);
  return oklabToLinear(vec3(lab.x, C * cos(h), C * sin(h)));
}

void main() {
  vec2 fragCoord = v_uv * u_resolution;
  vec2 r = u_resolution;
  vec2 p = (fragCoord * 2.0 - r) / max(r.y, 1.0);

  float t = u_time * 0.3;
  vec3 seedOffset = seedRandom(u_seed);
  vec3 seedOffset2 = seedRandom(u_seed + 100.0);
  float seedAngle = u_seed * GOLDEN_ANGLE;
  vec2 seedPhase = (seedOffset2.xy - 0.5) * TAU;
  float cs = cos(seedAngle), sn = sin(seedAngle);
  p = mat2(cs, -sn, sn, cs) * p;

  float totalVal = 0.0;
  float totalWeight = 0.0;
  int turbIter = int(u_turbIter);
  float freq = 1.0 / max(u_turbFreq, 0.01);

  for (float i = 0.0; i < 4.0; i++) {
    float eph = i / 4.0;
    vec2 q = p * u_scale;
    float a = seedPhase.x;
    float d = seedPhase.y;

    for (int j = 2; j < 13; j++) {
      if (j >= turbIter) break;
      float fj = float(j);
      float t1 = t * u_speed;
      q += u_turbAmp * sin(q.yx / freq * fj + t1 + vec2(a, d) + seedOffset.xy * fj) / fj;
      a += cos(fj + d * 1.2 + q.x * 2.0 - t1 + seedOffset2.z);
      d += sin(fj * q.y + a + seedOffset.z + t1 + seedOffset2.y);
    }

    float v = 0.5 + 0.5 * sin(length(q.yx + vec2(a, d) * 0.2) * u_waveFreq + i * i + seedOffset.x);
    float weight = smoothstep(0.0, 0.5, eph) * smoothstep(1.0, 0.5, eph);
    totalVal += v * weight;
    totalWeight += weight;
  }

  float val = clamp((totalVal / max(totalWeight, 0.001) - 0.3) / 0.4, 0.0, 1.0);
  vec3 col = paletteN(val, u_colors_length) * u_exposure;
  col = applyContrastSaturation(col, u_contrast, u_saturation);
  fragColor = vec4(toSrgb(col), 1.0);
}
`;

const METAL_COLORS = [
  [5 / 255, 5 / 255, 5 / 255, 1],
  [20 / 255, 20 / 255, 20 / 255, 1],
  [10 / 255, 10 / 255, 10 / 255, 1],
  [217 / 255, 217 / 255, 217 / 255, 1],
  [15 / 255, 15 / 255, 15 / 255, 1],
  [255 / 255, 106 / 255, 61 / 255, 1],
  [106 / 255, 92 / 255, 255 / 255, 1],
  [8 / 255, 8 / 255, 8 / 255, 1],
];

const METAL_COLORS_FLAT = new Float32Array(METAL_COLORS.flat());

function LiquidMetalRimCanvas({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const resumeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) {
      resumeRef.current?.();
    }
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: true,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(prog, "a_position");
    const uRes = gl.getUniformLocation(prog, "u_resolution");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uDpr = gl.getUniformLocation(prog, "u_pixelRatio");
    const uColors = gl.getUniformLocation(prog, "u_colors");
    const uColorsLen = gl.getUniformLocation(prog, "u_colors_length");
    const uContrast = gl.getUniformLocation(prog, "u_contrast");
    const uSat = gl.getUniformLocation(prog, "u_saturation");
    const uExp = gl.getUniformLocation(prog, "u_exposure");
    const uScale = gl.getUniformLocation(prog, "u_scale");
    const uSeed = gl.getUniformLocation(prog, "u_seed");
    const uSpeed = gl.getUniformLocation(prog, "u_speed");
    const uTurbAmp = gl.getUniformLocation(prog, "u_turbAmp");
    const uTurbFreq = gl.getUniformLocation(prog, "u_turbFreq");
    const uTurbIter = gl.getUniformLocation(prog, "u_turbIter");
    const uWaveFreq = gl.getUniformLocation(prog, "u_waveFreq");

    const isMobileViewport = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1 : 1.5);

    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1f(uDpr, dpr);
    gl.uniform4fv(uColors, METAL_COLORS_FLAT);
    gl.uniform1i(uColorsLen, METAL_COLORS.length);
    gl.uniform1f(uContrast, 1.2);
    gl.uniform1f(uSat, 0.5);
    gl.uniform1f(uExp, 1.05);
    gl.uniform1f(uScale, 0.35);
    gl.uniform1f(uSeed, 214);
    gl.uniform1f(uSpeed, 0.35);
    gl.uniform1f(uTurbAmp, 0.6);
    gl.uniform1f(uTurbFreq, 0.5);
    gl.uniform1f(uTurbIter, isMobileViewport ? 4 : 7);
    gl.uniform1f(uWaveFreq, 3.0);

    const sizeRef = {
      w: Math.max(1, Math.floor(82 * dpr)),
      h: Math.max(1, Math.floor(52 * dpr)),
    };

    const syncSize = () => {
      if (pausedRef.current) return;
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (cw <= 0 || ch <= 0) return;
      const w = Math.max(1, Math.floor(cw * dpr));
      const h = Math.max(1, Math.floor(ch * dpr));
      if (w !== sizeRef.w || h !== sizeRef.h) {
        sizeRef.w = w;
        sizeRef.h = h;
      }
    };

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(syncSize)
        : null;
    ro?.observe(canvas);

    let rafId = 0;
    const start = performance.now();
    let lastDraw = 0;

    const render = (now: number) => {
      rafId = 0;
      if (pausedRef.current || document.hidden) return;

      if (isMobileViewport && now - lastDraw < 33) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastDraw = now;

      const { w, h } = sizeRef;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      rafId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (rafId === 0 && !pausedRef.current && !document.hidden) {
        rafId = requestAnimationFrame(render);
      }
    };

    resumeRef.current = startLoop;

    const onVis = () => {
      if (!document.hidden) startLoop();
    };
    document.addEventListener("visibilitychange", onVis);

    startLoop();
    return () => {
      resumeRef.current = null;
      ro?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (rafId) cancelAnimationFrame(rafId);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full pointer-events-none"
      aria-hidden="true"
    />
  );
}

const NAV_LINKS = [
  { label: "Projects", href: "/projects", isAccent: false },
  { label: "About", href: "/", isAccent: false },
  { label: "Contacts", href: "/contacts", isAccent: true },
];

const FOOTER_LINKS = [
  {
    label: "Resume",
    href: "/resume.pdf",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="13" y2="17" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/jinsonsamuel",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0" aria-hidden="true">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: "GitHub",
    href: "https://github.com/7inson-stack",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0" aria-hidden="true">
        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "https://instagram.com/7inu.5amuel",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
      </svg>
    ),
  },
];

export default function ExpandingSideMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isTriggerHovered, setIsTriggerHovered] = useState(false);
  const [navHeight, setNavHeight] = useState(410);
  const [viewport, setViewport] = useState({ w: 1280, h: 800 });
  const pathname = usePathname();
  const prefersReduced = useReducedMotion() ?? false;
  const panelRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const triggerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (triggerTimerRef.current) clearTimeout(triggerTimerRef.current);
    };
  }, []);

  // Close menu cleanly on route navigation
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Track exact viewport dimensions so Framer Motion interpolates pure pixel numbers (fixes Chrome 100% zoom)
  useEffect(() => {
    const syncViewport = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    syncViewport();
    window.addEventListener("resize", syncViewport, { passive: true });
    window.addEventListener("orientationchange", syncViewport, { passive: true });
    return () => {
      window.removeEventListener("resize", syncViewport);
      window.removeEventListener("orientationchange", syncViewport);
    };
  }, []);

  useEffect(() => {
    const el = navRef.current;
    if (!el || !isOpen) return;
    const measure = () => {
      const h = Math.ceil(el.scrollHeight);
      if (h > 0) setNavHeight((prev) => (prev === h ? prev : h));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isOpen, viewport.w]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const openEase = [0.22, 1, 0.36, 1] as const;
  const closeEase = [0.4, 0, 0.2, 1] as const;
  const footerEase = [0.16, 1, 0.3, 1] as const;

  const isMobile = viewport.w < 768;
  const closedWidth = 82;
  const closedHeight = 52;
  const closedRadius = 26;
  const expandedWidth = Math.max(closedWidth, Math.min(440, viewport.w - 24));
  const expandedHeight = Math.min(
    Math.max(closedHeight, navHeight),
    Math.max(closedHeight, viewport.h - 24)
  );

  // Pause WebGL2 shader and trigger eyes immediately while open so morph never reallocates GPU buffers
  const shaderPaused = prefersReduced || isOpen;
  const triggerEyesPaused = prefersReduced || isOpen;

  return (
    <div
      className="pointer-events-none fixed top-3 right-3 sm:top-4 sm:right-4 z-[70] flex justify-end"
      data-open={isOpen}
    >
      <motion.div
        ref={panelRef}
        initial={false}
        onAnimationStart={() => setIsTransitioning(true)}
        onAnimationComplete={() => setIsTransitioning(false)}
        animate={
          isOpen
            ? {
                width: expandedWidth,
                height: expandedHeight,
                borderRadius: 32,
                backgroundColor: "#000000",
                borderColor: "rgba(255, 255, 255, 0.14)",
              }
            : {
                width: closedWidth,
                height: closedHeight,
                borderRadius: closedRadius,
                backgroundColor: "#8c8c8c",
                borderColor: "transparent",
              }
        }
        transition={
          prefersReduced
            ? { duration: 0.01 }
            : isOpen
            ? {
                duration: isMobile ? 0.32 : 0.38,
                ease: openEase,
              }
            : {
                duration: isMobile ? 0.24 : 0.28,
                delay: 0.05,
                ease: closeEase,
              }
        }
        className="pointer-events-auto relative overflow-hidden border border-solid"
        style={{
          contain: "layout style paint",
          willChange: isTransitioning ? "width, height, border-radius" : "auto",
          boxShadow: isOpen
            ? "0 20px 50px rgba(0, 0, 0, 0.5)"
            : isTriggerHovered
            ? "0px 1px 2px 0px rgba(0, 0, 0, 0.5), 0px 10px 22px -6px rgba(0, 0, 0, 0.7)"
            : "0px 1px 2px 0px rgba(0, 0, 0, 0.5), 0px 6px 14px -4px rgba(0, 0, 0, 0.6)",
        }}
      >
        {/* Closed State: Metal Rim Trigger (LiquidGradient WebGL2 Rim + Dark Graphite Face + Interactive Eyes) */}
        <motion.button
          ref={triggerRef}
          type="button"
          data-sound="pop"
          onClick={() => setIsOpen(true)}
          onMouseEnter={() => setIsTriggerHovered(true)}
          onMouseLeave={() => setIsTriggerHovered(false)}
          onTouchStart={() => {
            if (triggerTimerRef.current) clearTimeout(triggerTimerRef.current);
            setIsTriggerHovered(false);
            requestAnimationFrame(() => {
              setIsTriggerHovered(true);
              triggerTimerRef.current = setTimeout(() => setIsTriggerHovered(false), 500);
            });
          }}
          initial={false}
          animate={{ opacity: isOpen ? 0 : 1 }}
          whileHover={prefersReduced || isOpen ? undefined : { scale: 1.025 }}
          whileTap={prefersReduced || isOpen ? undefined : { scale: 0.965 }}
          transition={
            prefersReduced
              ? { duration: 0.01 }
              : {
                  opacity: isOpen
                    ? { duration: 0.16, ease: closeEase }
                    : { duration: 0.18, delay: 0.06, ease: openEase },
                  scale: { type: "spring", stiffness: 420, damping: 26 },
                }
          }
          aria-expanded={isOpen}
          aria-controls="global-expanding-side-nav"
          aria-label="Open menu"
          tabIndex={isOpen ? -1 : 0}
          className={`absolute top-0 right-0 z-10 flex h-[52px] w-[82px] items-center justify-center p-[2.5px] rounded-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            isOpen ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          {/* Liquid Metal Shader Rim */}
          <LiquidMetalRimCanvas paused={shaderPaused} />

          {/* Dark Graphite Button Face */}
          <div
            className="relative z-[1] flex h-full w-full items-center justify-center rounded-full overflow-hidden"
            style={{
              background:
                "linear-gradient(180deg, rgb(44, 44, 46) 0%, rgb(28, 28, 30) 55%, rgb(18, 18, 19) 100%)",
              boxShadow:
                "inset 0px 1px 1px 0px rgba(255, 255, 255, 0.14), inset 0px -2px 5px 0px rgba(0, 0, 0, 0.35), inset 0px 0px 0px 1px rgba(255, 255, 255, 0.04)",
            }}
          >
            {/* Glint Sweep */}
            <div
              className="pointer-events-none absolute inset-y-0 -left-[100px] -right-[100px] flex items-center overflow-hidden"
              aria-hidden="true"
            >
              <motion.div
                initial={false}
                animate={
                  isTriggerHovered && !prefersReduced && !isOpen
                    ? { x: "calc(100% + 200px)", opacity: [0, 1, 1, 0] }
                    : { x: "0%", opacity: 0 }
                }
                transition={{ duration: 0.6, ease: openEase }}
                className="h-full w-[56px] shrink-0"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.18) 42%, rgba(255, 255, 255, 0.18) 55%, rgba(255, 255, 255, 0) 100%)",
                  transform: "skewX(-20deg)",
                }}
              />
            </div>

            {/* Interactive Live Eyes centered inside Metal Rim face */}
            <InteractiveEyes scale={0.76} variant="white" paused={triggerEyesPaused} />
          </div>
        </motion.button>

        {/* Open State: Circular White Close Button in upper-right */}
        <motion.button
          type="button"
          data-sound="pop"
          onClick={() => {
            setIsOpen(false);
            triggerRef.current?.focus();
          }}
          aria-label="Close menu"
          tabIndex={isOpen ? 0 : -1}
          initial={false}
          animate={
            isOpen
              ? { opacity: 1, scale: 1 }
              : { opacity: 0, scale: 0.6 }
          }
          whileHover={prefersReduced ? undefined : { scale: 1.05 }}
          whileTap={prefersReduced ? undefined : { scale: 0.94 }}
          transition={
            prefersReduced
              ? { duration: 0.01 }
              : { duration: 0.24, delay: isOpen ? 0.1 : 0, ease: openEase }
          }
          className={`absolute top-[18px] right-[18px] z-20 flex h-[44px] w-[44px] items-center justify-center rounded-full bg-white text-black cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            isOpen ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="relative w-[18px] h-[18px] pointer-events-none" aria-hidden="true">
            <span className="absolute left-0 top-1/2 -mt-[0.75px] h-[1.5px] w-full rounded-full bg-black rotate-45" />
            <span className="absolute left-0 top-1/2 -mt-[0.75px] h-[1.5px] w-full rounded-full bg-black -rotate-45" />
          </div>
        </motion.button>

        {/* Expanding Navigation Content */}
        <nav
          id="global-expanding-side-nav"
          ref={navRef}
          aria-label="Global side menu"
          className="flex max-h-[calc(100dvh-24px)] flex-col justify-between overflow-y-auto overscroll-contain px-7 pt-6 pb-8 sm:px-9 sm:pt-7 sm:pb-10"
          style={{
            width: expandedWidth,
            pointerEvents: isOpen ? "auto" : "none",
          }}
        >
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.12, ease: "easeIn" } }}
                transition={{ duration: 0.18, delay: 0.08 }}
                className="flex flex-col"
              >
                {/* Second Independent White-Eyes Component in top-left of expanded menu */}
                <motion.div
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.24, delay: 0.1, ease: footerEase }}
                  className="mb-10 sm:mb-12 flex items-center h-[44px]"
                >
                  <InteractiveEyes scale={0.95} variant="white" paused={!isOpen} />
                </motion.div>

                {/* Main Navigation Links — Say Hello Typography (active route highlighted in orange) */}
                <div className="flex flex-col gap-2.5 sm:gap-3.5">
                  {NAV_LINKS.map((item, idx) => {
                    const isActive =
                      item.href === "/"
                        ? pathname === "/" || pathname === "/about" || pathname.startsWith("/about/")
                        : pathname === item.href || pathname.startsWith(`${item.href}/`);

                    return (
                      <div key={item.href} style={isMobile ? undefined : { perspective: 300 }}>
                        <motion.div
                          initial={
                            prefersReduced
                              ? { opacity: 1 }
                              : isMobile
                              ? { opacity: 0, y: 18 }
                              : { opacity: 0, rotateX: 28, y: 26, x: -8 }
                          }
                          animate={{ opacity: 1, rotateX: 0, y: 0, x: 0 }}
                          exit={
                            prefersReduced
                              ? { opacity: 0 }
                              : { opacity: 0, y: 8, transition: { duration: 0.12, ease: "easeIn" } }
                          }
                          transition={
                            prefersReduced
                              ? { duration: 0.01 }
                              : {
                                  duration: isMobile ? 0.3 : 0.4,
                                  delay: 0.1 + idx * 0.04,
                                  ease: openEase,
                                }
                          }
                          className="transform-gpu"
                          style={{ transformOrigin: "bottom" }}
                        >
                          <Link
                            href={item.href}
                            onClick={() => setIsOpen(false)}
                            aria-current={isActive ? "page" : undefined}
                            className={`block font-sans text-[clamp(2.35rem,6.5vw,3.35rem)] font-normal tracking-[-0.03em] leading-[1.06] transition-colors duration-300 ${
                              isActive
                                ? "text-accent hover:text-white focus-visible:text-white"
                                : "text-[#f6f6f6] hover:text-accent focus-visible:text-accent"
                            }`}
                          >
                            {item.label}
                          </Link>
                        </motion.div>
                      </div>
                    );
                  })}
                </div>

                {/* Secondary Links with Brand Icons (2 columns: Resume/GitHub left, LinkedIn/Instagram right) */}
                <div className="mt-14 sm:mt-20 grid grid-cols-2 gap-x-6 gap-y-3.5">
                  {FOOTER_LINKS.map((item, idx) => (
                    <motion.a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsOpen(false)}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, y: 6, transition: { duration: 0.12 } }
                      }
                      transition={
                        prefersReduced
                          ? { duration: 0.01 }
                          : {
                              duration: isMobile ? 0.28 : 0.34,
                              delay: 0.22 + idx * 0.035,
                              ease: footerEase,
                            }
                      }
                      className="group transform-gpu inline-flex items-center gap-2.5 font-sans text-sm sm:text-[15px] font-normal tracking-[-0.01em] text-white/75 hover:text-accent focus-visible:text-accent transition-colors duration-200 w-fit"
                    >
                      <span className="transition-transform duration-200 group-hover:scale-110">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </motion.a>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </motion.div>
    </div>
  );
}
