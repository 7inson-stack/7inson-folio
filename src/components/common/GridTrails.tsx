"use client";

import React, { useEffect, useRef } from "react";

// GridTrails — static idle grid with solid #FF4500 cursor-responsive trail.
// Flat, solid, non-glossy appearance; animates only while pointer/touch moves
// within the component's own boundaries, then settles to a completely static state.

const MAX_DPR = 2;
const MAX_TRAIL = 6;
const SEGS_PER_ACTOR = MAX_TRAIL + 2;
const MAX_SEG = 72; // must match shader array size
const TAIL_FALLOFF = 0.6;
const HEAD_BOOST = 1.0;
const CHASE_BASE = 4;
const CHASE_GAIN = 3.5;
const CHASE_CAP = 36;
const CHASE_TELEPORT = 24;

type RGB = [number, number, number];

const FALLBACK_BG: RGB = [0.039, 0.039, 0.039]; // #0a0a0a
const FALLBACK_LINE: RGB = [0.08, 0.08, 0.08];
const FALLBACK_GLOW: RGB = [1, 69 / 255, 0]; // #FF4500 (RGB 255, 69, 0)

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2  uRes;
uniform vec2  uCell;
uniform float uLineW;
uniform float uReach;
uniform vec3  uBase;
uniform vec3  uGroove;
uniform vec3  uGlowCol;
uniform int   uCount;
uniform vec4  uSeg[72];
uniform float uWt[72];

float edgeDist(float t) { return abs(t - floor(t + 0.5)); }

void main() {
    vec2 p = gl_FragCoord.xy - 0.5 * uRes;
    vec2 g = p / uCell;
    float d = min(edgeDist(g.x) * uCell.x, edgeDist(g.y) * uCell.y);

    float onLine = 1.0 - smoothstep(uLineW, uLineW + 0.75, d);

    // Flat, solid base and grid lines (no bevel, no gloss, no shine)
    vec3 col = mix(uBase, uGroove, onLine);

    // Accumulate solid #FF4500 trail along grid lines only
    float core = 0.0;
    float inv = 1.0 / max(uReach * uReach, 1.0);
    for (int i = 0; i < 72; i++) {
        if (i >= uCount) break;
        vec4 s = uSeg[i];
        vec2 pa = p - s.xy;
        vec2 ba = s.zw - s.xy;
        float len2 = dot(ba, ba);
        float k = len2 > 0.0001 ? clamp(dot(pa, ba) / len2, 0.0, 1.0) : 0.0;
        vec2 r = pa - ba * k;
        float q = dot(r, r) * inv;
        float w = uWt[i];
        core += w * exp(-q * 7.0);
    }

    float lit = clamp(core, 0.0, 1.0);
    col = mix(col, uGlowCol, onLine * lit);

    gl_FragColor = vec4(col, 1.0);
}
`;

function num(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function resolveColor(host: HTMLElement, value: string, fallback: RGB): RGB {
  if (!value) return fallback;
  const probe = document.createElement("span");
  probe.style.color = value;
  if (!probe.style.color) return fallback;
  probe.style.display = "none";
  host.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  host.removeChild(probe);
  const nums = computed.match(/-?\d*\.?\d+(?:e-?\d+)?/g);
  if (!nums || nums.length < 3) return fallback;
  const scale = computed.startsWith("color(") ? 1 : 255;
  return [
    clamp(parseFloat(nums[0]) / scale, 0, 1),
    clamp(parseFloat(nums[1]) / scale, 0, 1),
    clamp(parseFloat(nums[2]) / scale, 0, 1),
  ];
}

function buildShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("GridTrails shader error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const STEPS: readonly [number, number][] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

function gridDistance(di: number, dj: number): number {
  return Math.abs(di) + Math.abs(dj);
}

interface Actor {
  i: number;
  j: number;
  dir: number;
  t: number;
  trail: number[];
}

function newActor(): Actor {
  return { i: 0, j: 0, dir: 0, t: 0, trail: [] };
}

export interface GridTrailsProps {
  style?: React.CSSProperties;
  className?: string;
  background?: string;
  lineColor?: string;
  accent?: string;
  cellSize?: number;
  cellShape?: number;
  lights?: number;
  speed?: number;
  trailLength?: number;
  glow?: number;
  hover?: number;
}

export default function GridTrails({
  style,
  className = "",
  background = "#0a0a0a",
  lineColor = "#141414",
  accent = "#FF4500",
  cellSize = 110,
  cellShape = 1,
  trailLength = 2,
  glow = 92,
  hover = 100,
}: GridTrailsProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const redrawRef = useRef<(() => void) | null>(null);
  const colorsRef = useRef<{ bg: RGB; line: RGB; glow: RGB }>({
    bg: FALLBACK_BG,
    line: FALLBACK_LINE,
    glow: FALLBACK_GLOW,
  });

  const cfgRef = useRef({
    cellW: 110,
    cellH: 110,
    trail: 2,
    glow: 0.92,
    hover: 1,
  });

  const width = clamp(num(cellSize, 110), 16, 600);
  const shape = clamp(num(cellShape, 1), 0.25, 4);
  cfgRef.current = {
    cellW: width,
    cellH: width * shape,
    trail: clamp(Math.round(num(trailLength, 2)), 1, MAX_TRAIL),
    glow: Math.max(0.01, num(glow, 92) / 100),
    hover: Math.max(0, num(hover, 100) / 100),
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    colorsRef.current = {
      bg: resolveColor(host, background, FALLBACK_BG),
      line: resolveColor(host, lineColor, FALLBACK_LINE),
      glow: resolveColor(host, accent, FALLBACK_GLOW),
    };
    redrawRef.current?.();
  }, [background, lineColor, accent]);

  useEffect(() => {
    redrawRef.current?.();
  }, [cellSize, cellShape, trailLength, glow, hover]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false });
    if (!gl) return;

    const vs = buildShader(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = buildShader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("GridTrails link error:", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const U = {
      res: gl.getUniformLocation(program, "uRes"),
      cell: gl.getUniformLocation(program, "uCell"),
      lineW: gl.getUniformLocation(program, "uLineW"),
      reach: gl.getUniformLocation(program, "uReach"),
      base: gl.getUniformLocation(program, "uBase"),
      groove: gl.getUniformLocation(program, "uGroove"),
      glow: gl.getUniformLocation(program, "uGlowCol"),
      count: gl.getUniformLocation(program, "uCount"),
      seg: gl.getUniformLocation(program, "uSeg[0]"),
      wt: gl.getUniformLocation(program, "uWt[0]"),
    };

    const segs = new Float32Array(MAX_SEG * 4);
    const weights = new Float32Array(MAX_SEG);
    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cssW = host.clientWidth || 1200;
    let cssH = host.clientHeight || 800;

    const chaser = newActor();
    let presence = 0;
    let lastMoveTime = 0;
    const pointer = { x: 0, y: 0, inside: false };

    const geometry = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const bw = Math.max(1, Math.round(cssW * dpr));
      const bh = Math.max(1, Math.round(cssH * dpr));
      const responsiveCellScale = cssW < 640 ? 0.68 : cssW < 1024 ? 0.85 : 1;
      const sx = cfgRef.current.cellW * responsiveCellScale * dpr;
      const sy = cfgRef.current.cellH * responsiveCellScale * dpr;
      return { dpr, bw, bh, sx, sy };
    };

    type Geom = ReturnType<typeof geometry>;
    const vx = (i: number, g: Geom) => i * g.sx;
    const vy = (j: number, g: Geom) => j * g.sy;
    const nearestVertex = (x: number, y: number, g: Geom): [number, number] => [
      Math.round(x / g.sx),
      Math.round(y / g.sy),
    ];

    const headToward = (a: Actor, ti: number, tj: number) => {
      let best = a.dir;
      let bestD = gridDistance(ti - (a.i + STEPS[a.dir][0]), tj - (a.j + STEPS[a.dir][1]));
      for (let k = 0; k < 4; k++) {
        const d = gridDistance(ti - (a.i + STEPS[k][0]), tj - (a.j + STEPS[k][1]));
        if (d < bestD) {
          bestD = d;
          best = k;
        }
      }
      return best;
    };

    let used = 0;
    const pushSeg = (x0: number, y0: number, x1: number, y1: number, w: number) => {
      if (used >= MAX_SEG || w <= 0) return;
      const o = used * 4;
      segs[o] = x0;
      segs[o + 1] = y0;
      segs[o + 2] = x1;
      segs[o + 3] = y1;
      weights[used] = w;
      used++;
    };

    const emitActor = (a: Actor, strength: number, g: Geom) => {
      if (strength <= 0) return;
      const cx = vx(a.i, g);
      const cy = vy(a.j, g);
      const ni = a.i + STEPS[a.dir][0];
      const nj = a.j + STEPS[a.dir][1];
      const hx = cx + (vx(ni, g) - cx) * a.t;
      const hy = cy + (vy(nj, g) - cy) * a.t;
      pushSeg(hx, hy, hx, hy, HEAD_BOOST * strength);
      pushSeg(cx, cy, hx, hy, strength);
      const count = a.trail.length / 2;
      const full = count >= cfgRef.current.trail;
      let prevX = cx;
      let prevY = cy;
      for (let k = 0; k < count; k++) {
        const ax = vx(a.trail[k * 2], g);
        const ay = vy(a.trail[k * 2 + 1], g);
        let w = Math.pow(TAIL_FALLOFF, k + 1) * strength;
        if (full && k === count - 1) w *= 1 - a.t;
        pushSeg(ax, ay, prevX, prevY, w);
        prevX = ax;
        prevY = ay;
      }
    };

    // Returns true if the chaser is still moving or fading out
    const stepAndRender = (dt: number, now: number): boolean => {
      const cfg = cfgRef.current;
      const g = geometry();
      if (canvas.width !== g.bw || canvas.height !== g.bh) {
        canvas.width = g.bw;
        canvas.height = g.bh;
        gl.viewport(0, 0, g.bw, g.bh);
      }

      const isMovingRecently = pointer.inside && now - lastMoveTime < 140;
      let active = false;

      if (cfg.hover > 0 && !reduceMotion && pointer.inside) {
        const targetPresence = isMovingRecently ? 1 : 0;
        presence =
          targetPresence > presence
            ? Math.min(1, presence + dt / 0.08)
            : Math.max(0, presence - dt / 0.22);

        const px = (pointer.x - cssW * 0.5) * g.dpr;
        const py = (cssH * 0.5 - pointer.y) * g.dpr;
        const [ti, tj] = nearestVertex(px, py, g);
        const gap = gridDistance(ti - chaser.i, tj - chaser.j);

        if (gap > CHASE_TELEPORT || presence === 0) {
          chaser.i = ti;
          chaser.j = tj;
          chaser.t = 0;
          chaser.trail.length = 0;
        } else if (gap > 0) {
          if (chaser.t === 0) chaser.dir = headToward(chaser, ti, tj);
          const rate = Math.min(CHASE_CAP, CHASE_BASE + gap * CHASE_GAIN);
          chaser.t += dt * rate;
          while (chaser.t >= 1) {
            chaser.t -= 1;
            chaser.trail.unshift(chaser.i, chaser.j);
            chaser.i += STEPS[chaser.dir][0];
            chaser.j += STEPS[chaser.dir][1];
            if (chaser.i === ti && chaser.j === tj) {
              chaser.t = 0;
              break;
            }
            chaser.dir = headToward(chaser, ti, tj);
          }
          active = true;
        }

        if (chaser.trail.length > cfg.trail * 2) chaser.trail.length = cfg.trail * 2;
        if (presence > 0.005) active = true;
      } else {
        presence = 0;
        chaser.t = 0;
        chaser.trail.length = 0;
      }

      used = 0;
      if (cfg.hover > 0 && !reduceMotion && presence > 0.005) {
        emitActor(chaser, cfg.hover * presence, g);
      }

      const c = colorsRef.current;
      gl.uniform2f(U.res, g.bw, g.bh);
      gl.uniform2f(U.cell, g.sx, g.sy);
      gl.uniform1f(U.lineW, Math.max(0.75, 0.9 * g.dpr));
      gl.uniform1f(U.reach, Math.max(2, Math.min(g.sx, g.sy) * 0.9 * cfg.glow));
      gl.uniform3f(U.base, c.bg[0], c.bg[1], c.bg[2]);
      gl.uniform3f(U.groove, c.line[0], c.line[1], c.line[2]);
      gl.uniform3f(U.glow, c.glow[0], c.glow[1], c.glow[2]);
      gl.uniform1i(U.count, used);
      gl.uniform4fv(U.seg, segs);
      gl.uniform1fv(U.wt, weights);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      return active;
    };

    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const keepGoing = stepAndRender(dt, now);
      if (keepGoing) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = 0;
      }
    };

    const startLoop = () => {
      if (!raf && !reduceMotion) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const stopToStatic = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      pointer.inside = false;
      presence = 0;
      chaser.t = 0;
      chaser.trail.length = 0;
      stepAndRender(0, performance.now());
    };

    redrawRef.current = () => {
      if (!raf) stepAndRender(0, performance.now());
    };

    // Initial static frame (no automatic animation on load)
    stepAndRender(0, performance.now());

    const updateCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = ((clientX - rect.left) * cssW) / rect.width;
      const y = ((clientY - rect.top) * cssH) / rect.height;
      const inside = x >= 0 && y >= 0 && x <= cssW && y <= cssH;
      if (inside) {
        pointer.x = x;
        pointer.y = y;
        pointer.inside = true;
        lastMoveTime = performance.now();
        startLoop();
      } else if (pointer.inside) {
        stopToStatic();
      }
    };

    const onPointerMove = (e: PointerEvent) => updateCoords(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) updateCoords(t.clientX, t.clientY);
    };

    if (!reduceMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerMove, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: true });
      window.addEventListener("touchend", stopToStatic, { passive: true });
      window.addEventListener("touchcancel", stopToStatic, { passive: true });
      window.addEventListener("blur", stopToStatic);
      document.documentElement.addEventListener("pointerleave", stopToStatic);
    }

    const resizeObserver = new ResizeObserver(() => {
      cssW = host.clientWidth || cssW;
      cssH = host.clientHeight || cssH;
      if (!raf) stepAndRender(0, performance.now());
    });
    resizeObserver.observe(host);

    return () => {
      redrawRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", stopToStatic);
      window.removeEventListener("touchcancel", stopToStatic);
      window.removeEventListener("blur", stopToStatic);
      document.documentElement.removeEventListener("pointerleave", stopToStatic);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className={className}
      style={{
        position: "relative",
        overflow: "hidden",
        width: "100%",
        height: "100%",
        background,
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
        }}
      />
    </div>
  );
}
