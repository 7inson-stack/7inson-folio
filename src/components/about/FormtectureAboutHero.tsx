"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import ParticleTextHeading from "./ParticleTextHeading";
import { usePreloaderRevealed } from "@/components/layout/SmoothScroll";

export default function FormtectureAboutHero() {
  const [isHovered, setIsHovered] = useState(false);
  const [touchExplore, setTouchExplore] = useState(false);
  const [touchSocial, setTouchSocial] = useState<string | null>(null);
  const exploreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const socialTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealed = usePreloaderRevealed();

  useEffect(() => {
    return () => {
      if (exploreTimerRef.current) clearTimeout(exploreTimerRef.current);
      if (socialTimerRef.current) clearTimeout(socialTimerRef.current);
    };
  }, []);

  const triggerTouchSocial = (label: string) => {
    if (socialTimerRef.current) clearTimeout(socialTimerRef.current);
    setTouchSocial(null);
    requestAnimationFrame(() => {
      setTouchSocial(label);
      socialTimerRef.current = setTimeout(() => {
        setTouchSocial((prev) => (prev === label ? null : prev));
      }, 650);
    });
  };

  const triggerTouchExplore = () => {
    if (exploreTimerRef.current) clearTimeout(exploreTimerRef.current);
    setTouchExplore(false);
    requestAnimationFrame(() => {
      setTouchExplore(true);
      exploreTimerRef.current = setTimeout(() => setTouchExplore(false), 480);
    });
  };

  return (
    <section
      id="about-hero-section"
      aria-label="About Hero Section"
      className="relative z-10 flex max-md:min-h-[100svh] md:min-h-[calc(100svh/var(--scale-factor,0.75))] w-full flex-col justify-between max-md:justify-start max-md:pt-0 max-md:pb-0 md:justify-start md:pt-0 md:pb-0 select-none"
    >
      {/* =========================================================
          DESKTOP & TABLET HERO LAYOUT (md: 768px+ — 2-column Swiss grid)
          ========================================================= */}
      <div className="hidden md:flex md:flex-col md:h-[calc(100svh/var(--scale-factor,0.75))] md:min-h-[calc(100svh/var(--scale-factor,0.75))] w-[calc(100%+2rem)] -mx-4 relative">
        {/* MAIN UPPER CONTENT (91.0% height): Left fills remaining width / Right locked to portrait ratio on Desktop and 33% on Tablet */}
        <div className="grid flex-[910] min-h-0 w-full md:grid-cols-[minmax(0,1fr)_43.5%] lg:grid-cols-[minmax(0,1fr)_calc(76.5svh*434/772/var(--scale-factor,0.75))]">
          {/* LEFT COLUMN: 41.5% Identity / 49.5% Introduction+CTA */}
          <div className="flex h-full min-h-0 flex-col border-r-[1.5px] border-[#0a0a0a]">
            {/* TOP IDENTITY AREA (41.5% of viewport = 415/910 of upper area) */}
            <div className="flex flex-[415] min-h-0 flex-col items-end justify-end pr-6 xl:pr-8 pl-6 pt-[68px] md:max-lg:pt-[56px] md:max-lg:px-5 pb-[clamp(0.45rem,1svh,0.85rem)]">
              <ParticleTextHeading
                text="Jinson Samuel"
                variant="desktop-hero"
                accentDot
              />
            </div>

            {/* HORIZONTAL DIVIDER 1 (Main Left Column) */}
            <div aria-hidden="true" className="h-[1.5px] w-full shrink-0 bg-[#0a0a0a]" />

            {/* INTRODUCTION + CTA AREA (49.5% of viewport = 495/910 of upper area) */}
            <div className="flex flex-[495] min-h-0 flex-col justify-end pl-4 xl:pl-6 pr-6 md:max-lg:px-5 pt-8 pb-[clamp(1.25rem,2.6svh,2.25rem)]">
              <div className="flex flex-col items-start text-left w-full max-w-[96%]">
                <h2
                  className="font-sans text-[clamp(5.25rem,min(7.8vw,13svh),9rem)] md:max-lg:text-[clamp(3.25rem,6.4vw,4.6rem)] font-bold tracking-[-0.035em] text-[#080808] leading-[1.02] mb-[clamp(1.25rem,2.4svh,2rem)] md:max-lg:mb-3 flex items-baseline"
                >
                  <span>Hey</span>
                  <span
                    className="ml-[0.05em] inline-block size-[0.16em] bg-accent shrink-0 align-baseline"
                    aria-hidden="true"
                  />
                </h2>

                <p className="text-[clamp(1.95rem,min(2.75vw,4.4svh),3.2rem)] md:max-lg:text-[clamp(1.15rem,2.1vw,1.55rem)] md:max-lg:leading-[1.35] font-normal leading-[1.28] tracking-[-0.015em] text-[#111111]">
                  I&apos;m Jinson Samuel- a creative developer building and deploying full stack apps and webs and a seamless experience through design and code
                </p>

                <div className="mt-[clamp(2rem,4svh,3rem)] md:max-lg:mt-5">
                  <Link
                    href="#tech-stack-section"
                    className="group inline-flex items-center gap-3.5 rounded-[2px] border border-[#080808] bg-[#080808] px-[clamp(1.8rem,2.6vw,3rem)] py-[clamp(0.95rem,1.6svh,1.4rem)] text-[clamp(1rem,min(1.25vw,2svh),1.38rem)] md:max-lg:px-5 md:max-lg:py-3 md:max-lg:text-[0.85rem] font-mono font-normal leading-[1.2] tracking-[0.16em] uppercase text-white transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#1e1e1e] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span>EXPLORE STACK</span>
                    <span className="transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR: 14.5% Eye Area / 76.5% Portrait (434:772 locked) */}
          <div className="flex h-full min-h-0 flex-col">
            {/* EYE AREA (14.5% of viewport = 145/910 of upper area; ~34% on tablet) */}
            <div className="flex flex-[145] md:max-lg:flex-[340] min-h-0 flex-col items-end justify-end px-4 xl:px-5 pt-[60px] pb-2" />

            {/* RIGHT SIDEBAR HORIZONTAL DIVIDER */}
            <div aria-hidden="true" className="h-[1.5px] w-full shrink-0 bg-[#0a0a0a]" />

            {/* PORTRAIT AREA (76.5% of viewport = 765/910 of upper area, 434:772 locked; ~57% on tablet) */}
            <div
              data-sound="click"
              className="relative flex-[765] md:max-lg:flex-[570] min-h-0 w-full overflow-hidden bg-foreground cursor-pointer"
            >
              <div className="relative size-full overflow-hidden">
                <Image
                  src="/images/PROFILE_2.jpeg"
                  alt="Jinson Samuel - Creative Developer"
                  fill
                  priority
                  sizes="22vw"
                  className="object-cover object-center grayscale select-none pointer-events-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* FULL-WIDTH HORIZONTAL DIVIDER ABOVE BOTTOM FOOTER */}
        <div aria-hidden="true" className="h-[1.5px] w-full shrink-0 bg-[#0a0a0a]" />

        {/* FULL-WIDTH BOTTOM FOOTER (9.0% height, spans underneath BOTH columns) */}
        <div className="flex flex-[90] min-h-[58px] xl:min-h-[72px] w-full items-center justify-between px-4 xl:px-6 py-2">
          <nav
            aria-label="Desktop quick social links"
            className="flex flex-row items-center justify-start gap-[clamp(1rem,1.35vw,1.65rem)] md:max-lg:gap-3"
          >
            {[
              {
                href: "mailto:7inson.5amuel@proton.me",
                label: "Email",
                external: false,
                src: "/images/icons/email.png",
              },
              {
                href: "https://www.linkedin.com/in/jinsonsamuel",
                label: "LinkedIn",
                external: true,
                src: "/images/icons/linkedin.png",
              },
              {
                href: "https://github.com/7inson-stack",
                label: "GitHub",
                external: true,
                src: "/images/icons/github.png",
              },
              {
                href: "https://instagram.com/7inu.5amuel",
                label: "Instagram",
                external: true,
                src: "/images/icons/instagram.png",
              },
            ].map((item) => (
              <a
                key={`desktop-${item.label}`}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                aria-label={item.label}
                className="inline-flex items-center justify-center p-0.5 hover:opacity-75"
              >
                <Image
                  src={item.src}
                  alt={item.label}
                  width={36}
                  height={36}
                  className="size-[clamp(1.65rem,2vw,2.35rem)] md:max-lg:size-[1.45rem] object-contain select-none"
                />
              </a>
            ))}
          </nav>

          <div className="flex flex-nowrap items-center justify-end gap-3 md:max-lg:gap-2 text-[clamp(0.95rem,min(1.18vw,1.9svh),1.3rem)] md:max-lg:text-[0.76rem] font-mono font-normal leading-[1.4] tracking-[0.04em] text-[#555555] whitespace-nowrap">
            <span className="font-bold uppercase text-[#080808]">JINSON SAMUEL</span>
            <span className="inline-block size-[0.55em] rounded-full bg-accent shrink-0" aria-hidden="true" />
            <span>© 2026 All rights reserved</span>
            <span className="inline-block size-[0.55em] rounded-full bg-accent shrink-0" aria-hidden="true" />
            <span>Indore, India</span>
          </div>
        </div>
      </div>

      {/* =========================================================
          MOBILE HERO LAYOUT (< md: UNCHANGED)
          ========================================================= */}
      <div className="flex h-[100svh] min-h-[700px] max-h-[960px] w-[calc(100%+2rem)] -mx-4 flex-col md:hidden">
        {/* =========================================================
            1. MOBILE SWISS GRID HERO (locked 100svh reference layout)
            ========================================================= */}
        <div className="relative flex flex-[60.5] min-h-0 w-full flex-col">
          <div className="grid flex-1 min-h-0 w-full grid-cols-[minmax(0,1fr)_27%]">
            {/* LEFT COLUMN: Top Identity (Jinson Samuel.) + Divider + Bottom Intro (Hey. + CTA) */}
            <div className="flex h-full min-h-0 flex-col border-r border-[#0a0a0a]">
              {/* TOP IDENTITY AREA */}
              <div className="flex flex-[42.5] min-h-0 flex-col items-end justify-end px-2 pt-[72px] pb-3">
                <ParticleTextHeading
                  text="Jinson Samuel"
                  variant="desktop-hero"
                  accentDot
                />
              </div>

              {/* HORIZONTAL DIVIDER 1 (Main Left Column) */}
              <div aria-hidden="true" className="h-px w-full shrink-0 bg-[#0a0a0a]" />

              {/* INTRODUCTION + CTA AREA */}
              <div className="flex flex-[57.5] min-h-0 flex-col justify-center px-3 py-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-start text-left w-full"
                >
                  <h2 className="font-sans text-[clamp(2.5rem,11vw,3.4rem)] font-bold tracking-[-0.035em] text-[#080808] leading-[1.02] mb-2.5 flex items-baseline">
                    <span>Hey</span>
                    <span
                      className="ml-[0.05em] inline-block size-[0.16em] bg-accent shrink-0 align-baseline"
                      aria-hidden="true"
                    />
                  </h2>

                  <p className="text-[clamp(0.875rem,3.6vw,1.02rem)] font-normal leading-[1.38] tracking-[-0.015em] text-[#111111] mb-4">
                    I&apos;m Jinson Samuel- a creative developer building and deploying full stack apps and webs and a seamless experience through design and code
                  </p>

                  <Link
                    href="#tech-stack-section"
                    onTouchStart={triggerTouchExplore}
                    className={`inline-flex items-center gap-2.5 rounded-[2px] border border-[#080808] px-4 py-2.5 text-[0.7rem] font-mono font-normal leading-[1.2] tracking-[0.14em] uppercase transition-colors duration-200 ${
                      touchExplore
                        ? "bg-[#1e1e1e] text-white"
                        : "bg-[#080808] text-white hover:bg-[#1e1e1e]"
                    }`}
                  >
                    <span>EXPLORE STACK</span>
                    <span>↗</span>
                  </Link>
                </motion.div>
              </div>
            </div>

            {/* RIGHT SIDEBAR COLUMN */}
            <div className="flex h-full min-h-0 flex-col">
              <div className="flex-[18.5] min-h-0" />
              <div aria-hidden="true" className="h-px w-full shrink-0 bg-[#0a0a0a]" />
              <div className="flex-[81.5] min-h-0" />
            </div>
          </div>

          {/* BOTTOM HORIZONTAL DIVIDER */}
          <div aria-hidden="true" className="h-px w-full shrink-0 bg-[#0a0a0a]" />
        </div>

        {/* =========================================================
            2. MOBILE SPLIT SOCIALS + PORTRAIT SECTION (matches Reference Image 1)
            ========================================================= */}
        <div className="order-2 relative z-10 flex flex-[39.5] min-h-0 w-full flex-col">
          {/* 2-Column Grid with vertical center divider and bottom horizontal divider */}
          <div className="grid flex-1 min-h-0 w-full grid-cols-[minmax(0,1.06fr)_minmax(0,1fr)] border-b border-[#0a0a0a]">
            {/* LEFT COLUMN: All 5 Real Social Link Rows (no black background) */}
            <motion.nav
              aria-label="Mobile quick social links"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.06, delayChildren: 0.3 } },
              }}
              className="flex min-w-0 min-h-0 flex-col justify-center border-r border-[#0a0a0a] bg-transparent px-3.5 py-2 sm:px-5"
            >
              {[
                {
                  label: "Resume",
                  href: "/resume.pdf",
                  external: true,
                  icon: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-[18px] shrink-0" aria-hidden="true">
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
                  external: true,
                  icon: (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="size-[18px] shrink-0" aria-hidden="true">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  ),
                },
                {
                  label: "GitHub",
                  href: "https://github.com/7inson-stack",
                  external: true,
                  icon: (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="size-[18px] shrink-0" aria-hidden="true">
                      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                    </svg>
                  ),
                },
                {
                  label: "Instagram",
                  href: "https://instagram.com/7inu.5amuel",
                  external: true,
                  icon: (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="size-[18px] shrink-0" aria-hidden="true">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
                    </svg>
                  ),
                },
                {
                  label: "Email",
                  href: "mailto:7inson.5amuel@proton.me",
                  external: false,
                  icon: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-[18px] shrink-0" aria-hidden="true">
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  ),
                },
              ].map((item) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  aria-label={item.label}
                  onTouchStart={() => triggerTouchSocial(item.label)}
                  variants={{
                    hidden: { opacity: 0, y: 12 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
                    },
                  }}
                  whileTap={{ scale: 0.985 }}
                  style={
                    {
                      "--underline-height": "1.5px",
                      "--transition-duration": "0.5s",
                    } as React.CSSProperties
                  }
                  className={`group flex min-h-[38px] w-full items-center justify-between gap-2.5 py-1.5 transition-colors duration-300 select-none cursor-pointer ${
                    touchSocial === item.label ? "text-[#000000]" : "text-[#0a0a0a] hover:text-[#000000] focus-visible:text-[#000000]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                        touchSocial === item.label ? "scale-110" : ""
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span
                      className={`btn-link-line relative inline-block w-fit font-sans text-[clamp(0.95rem,4.3vw,1.15rem)] font-medium tracking-[-0.01em] whitespace-nowrap after:absolute after:left-0 after:bottom-[-2%] after:h-[var(--underline-height)] after:w-full after:bg-current after:content-[''] after:transition-transform after:duration-[var(--transition-duration)] after:ease-[cubic-bezier(0.62,0.05,0.01,0.99)] motion-reduce:after:transition-none motion-safe:group-hover:after:origin-left motion-safe:group-hover:after:scale-x-100 motion-safe:group-focus-visible:after:origin-left motion-safe:group-focus-visible:after:scale-x-100 ${
                        touchSocial === item.label
                          ? "motion-safe:after:origin-left motion-safe:after:scale-x-100"
                          : "after:origin-right after:scale-x-0"
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <ArrowRight
                    className={`size-4 shrink-0 transition-transform duration-[var(--transition-duration)] motion-safe:group-hover:-rotate-45 motion-safe:group-focus-visible:-rotate-45 motion-reduce:rotate-0 motion-reduce:transition-none ${
                      touchSocial === item.label ? "motion-safe:-rotate-45" : ""
                    }`}
                    aria-hidden="true"
                  />
                </motion.a>
              ))}
            </motion.nav>

            {/* RIGHT COLUMN: Role Label + Portrait */}
            <div className="flex min-w-0 min-h-0 flex-col bg-transparent">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="flex w-full shrink-0 items-center justify-end border-b border-[#0a0a0a] px-2.5 pt-2 pb-1.5 text-right"
              >
                <span className="font-sans font-bold text-[clamp(0.65rem,3.05vw,0.85rem)] uppercase tracking-tight text-[#080808] whitespace-nowrap leading-[1.1] select-none">
                  FULL STACK DEVELOPER
                </span>
              </motion.div>

              <div
                data-sound="click"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onTouchStart={() => setIsHovered(true)}
                onTouchEnd={() => setIsHovered(false)}
                onTouchCancel={() => setIsHovered(false)}
                className="relative flex-1 min-h-0 w-full overflow-hidden bg-neutral-900 cursor-pointer"
              >
                <motion.div
                  initial={{
                    clipPath: "inset(100% 0% 0% 0%)",
                    y: 20,
                  }}
                  animate={
                    revealed
                      ? {
                          clipPath: "inset(0% 0% 0% 0%)",
                          y: 0,
                        }
                      : {
                          clipPath: "inset(100% 0% 0% 0%)",
                          y: 20,
                        }
                  }
                  transition={{
                    duration: 0.95,
                    delay: 0.15,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative size-full overflow-hidden"
                >
                  <Image
                    src="/images/PROFILE_2.jpeg"
                    alt="Jinson Samuel - Creative Developer"
                    fill
                    priority
                    sizes="(min-width: 768px) 420px, 50vw"
                    className={`object-cover object-center grayscale select-none pointer-events-none transition-transform duration-700 ease-out ${
                      isHovered ? "scale-[1.06]" : "scale-100"
                    }`}
                  />
                </motion.div>
                {/* Subtle soft lighting vignette */}
                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent opacity-60" />
              </div>
            </div>
          </div>

          {/* Mobile Footer Identity Strip */}
          <div className="flex w-full shrink-0 flex-nowrap items-center justify-center gap-2 px-3 py-2.5 text-[clamp(0.62rem,2.7vw,0.78rem)] font-mono font-normal leading-[1.4] tracking-[0.04em] text-[#555555] whitespace-nowrap">
            <span className="font-bold uppercase text-[#080808]">JINSON SAMUEL</span>
            <span className="inline-block size-[0.55em] rounded-full bg-accent shrink-0" aria-hidden="true" />
            <span>© 2026 All rights reserved</span>
            <span className="inline-block size-[0.55em] rounded-full bg-accent shrink-0" aria-hidden="true" />
            <span>Indore, India</span>
          </div>
        </div>
      </div>
    </section>
  );
}
