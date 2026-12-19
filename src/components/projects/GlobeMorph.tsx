"use client";

import React, { useEffect, useRef } from "react";

const GLOBE_URL = "/globe-morph.html";

export interface GlobeMorphProps {
  hex?: string;
  ocean?: string;
  bg?: string;
  landOpacity?: number;
  globeOpacity?: number;
  density?: number;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULTS = {
  hex: "#ffffff",
  ocean: "#000000",
  bg: "#000000",
  landOpacity: 1,
  globeOpacity: 0.5,
  density: 500,
};

function toHex(color: string): string {
  if (!color) return "";
  if (color.startsWith("#")) return color.slice(1);
  const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return "";
  const r = parseInt(m[1], 10).toString(16).padStart(2, "0");
  const g = parseInt(m[2], 10).toString(16).padStart(2, "0");
  const b = parseInt(m[3], 10).toString(16).padStart(2, "0");
  return r + g + b;
}

function buildGlobeUrl(p: typeof DEFAULTS & GlobeMorphProps): string {
  const hex = p.hex != null ? (p.hex.startsWith("#") ? p.hex.slice(1) : toHex(p.hex)) : DEFAULTS.hex.slice(1);
  const ocean = p.ocean != null ? (p.ocean.startsWith("#") ? p.ocean.slice(1) : toHex(p.ocean)) : DEFAULTS.ocean.slice(1);
  const bg = p.bg != null ? (p.bg.startsWith("#") ? p.bg.slice(1) : toHex(p.bg)) : DEFAULTS.bg.slice(1);
  const params = new URLSearchParams({
    hex,
    ocean,
    bg,
    landOpacity: String(p.landOpacity ?? DEFAULTS.landOpacity),
    globeOpacity: String(p.globeOpacity ?? DEFAULTS.globeOpacity),
    density: String(Math.round(Number(p.density) || DEFAULTS.density)),
  });
  return `${GLOBE_URL}?${params.toString()}`;
}

/**
 * Interactive GlobeMorph embed from Framer module rpqp20ugovX8JEbvoUoT.
 */
export default function GlobeMorph(props: GlobeMorphProps) {
  const p = { ...DEFAULTS, ...props };
  const src = buildGlobeUrl(p);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isVisibleRef = useRef<boolean>(false);

  const postVisibility = (visible: boolean) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: "globe-visibility", visible },
        "*"
      );
    } catch {
      // Ignore cross-origin / unloaded iframe errors
    }
  };

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        postVisibility(entry.isIntersecting);
      },
      { rootMargin: "200px 0px", threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [src]);

  return (
    <div
      ref={wrapperRef}
      className={props.className}
      style={{
        width: "100%",
        height: "100%",
        minWidth: 320,
        minHeight: 180,
        position: "relative",
        backgroundColor: "#0a0a0a",
        ...props.style,
      }}
    >
      <iframe
        ref={iframeRef}
        key={src}
        src={src}
        title="Globe Morph"
        loading="lazy"
        onLoad={() => postVisibility(isVisibleRef.current)}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          border: "none",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
