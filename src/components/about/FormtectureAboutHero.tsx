"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import ParticleTextHeading from "./ParticleTextHeading";
import { usePreloaderRevealed } from "@/components/layout/SmoothScroll";

export default function FormtectureAboutHero() {
  const [isHovered, setIsHovered] = useState(false);
  const [touchExplore, setTouchExplore] = useState(false);
  const exploreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealed = usePreloaderRevealed();

  useEffect(() => {
    return () => {
      if (exploreTimerRef.current) clearTimeout(exploreTimerRef.current);
    };
  }, []);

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
      className="relative z-10 flex max-md:min-h-[100svh] md:min-h-[calc(100svh/var(--scale-factor,0.75))] w-full flex-col justify-between max-md:justify-start max-md:pt-0 max-md:pb-10 md:justify-start md:pt-0 md:pb-0 select-none"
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
      <div className="flex flex-col flex-1 justify-start gap-8 md:hidden">
        {/* =========================================================
            1. MOBILE SWISS GRID HERO (matches approved reference Image 2)
            ========================================================= */}
        <div className="flex flex-col w-[calc(100%+2rem)] -mx-4 min-h-[68svh] relative">
          <div className="grid flex-1 min-h-0 w-full grid-cols-[minmax(0,1fr)_27%]">
            {/* LEFT COLUMN: Top Identity (Jinson Samuel.) + Divider + Bottom Intro (Hey. + CTA) */}
            <div className="flex h-full min-h-0 flex-col border-r border-[#0a0a0a]">
              {/* TOP IDENTITY AREA */}
              <div className="flex flex-[42] min-h-0 flex-col items-end justify-end pr-2.5 pl-3 pt-[110px] pb-4">
                <ParticleTextHeading
                  text="Jinson Samuel"
                  variant="desktop-hero"
                  accentDot
                />
              </div>

              {/* HORIZONTAL DIVIDER 1 (Main Left Column) */}
              <div aria-hidden="true" className="h-px w-full shrink-0 bg-[#0a0a0a]" />

              {/* INTRODUCTION + CTA AREA */}
              <div className="flex flex-[58] min-h-0 flex-col justify-end px-3 pt-10 pb-6">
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
              <div className="flex-[28] min-h-0" />
              <div aria-hidden="true" className="h-px w-full shrink-0 bg-[#0a0a0a]" />
              <div className="flex-[72] min-h-0" />
            </div>
          </div>

          {/* BOTTOM HORIZONTAL DIVIDER */}
          <div aria-hidden="true" className="h-px w-full shrink-0 bg-[#0a0a0a]" />
        </div>

        {/* =========================================================
            2. UNTOUCHED PORTRAIT & SOCIAL ICONS SECTION (Image 3)
            ========================================================= */}
        <div className="order-2 relative z-10 flex w-full flex-col items-start justify-between gap-8 pt-2">
        <div className="flex flex-col items-end justify-end self-end shrink-0 w-full md:w-auto gap-3 sm:gap-4 md:gap-3">
          {/* Role label: right-aligned above portrait on mobile & tablet */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-end justify-center text-right w-full"
          >
            <span
              className="ml-[3px] font-sans font-bold text-[clamp(0.95rem,4.3vw,1.125rem)] md:text-type-body-1 md:max-lg:text-[0.85rem] uppercase tracking-tight text-[#080808] whitespace-nowrap leading-[1.1] select-none"
            >
              FULL STACK DEVELOPER
            </span>
          </motion.div>

          {/* Mobile: Vertical Social Icons on left + Portrait on right. Desktop/Tablet: Portrait only */}
          <div className="flex flex-row items-stretch md:items-end justify-between w-full md:w-auto gap-2.5">
            {/* Mobile-only Vertical Social Navigation (Staggered Entrance + Touch Parity) */}
            <motion.nav
              aria-label="Mobile quick social links"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.06, delayChildren: 0.35 } },
              }}
              className="flex md:hidden flex-col items-center justify-between py-2 w-[16%] min-w-[44px] sm:w-[14%] shrink-0"
            >
              {[
                {
                  href: "/resume.pdf",
                  label: "Resume",
                  external: true,
                  src: "/images/icons/resume.png",
                },
                {
                  href: "https://instagram.com/7inu.5amuel",
                  label: "Instagram",
                  external: true,
                  src: "/images/icons/instagram.png",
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
                  href: "mailto:7inson.5amuel@proton.me",
                  label: "Email",
                  external: false,
                  src: "/images/icons/email.png",
                },
              ].map((item) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  aria-label={item.label}
                  variants={{
                    hidden: { opacity: 0, y: 12 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
                    },
                  }}
                  whileTap={{ scale: 0.9 }}
                  className="p-1 transition-transform duration-150"
                >
                  <Image
                    src={item.src}
                    alt={item.label}
                    width={28}
                    height={28}
                    className="size-7 object-contain select-none"
                  />
                </motion.a>
              ))}
            </motion.nav>

            <div
              data-sound="click"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onTouchStart={() => setIsHovered(true)}
              onTouchEnd={() => setIsHovered(false)}
              onTouchCancel={() => setIsHovered(false)}
              className="relative flex-1 sm:max-md:max-w-[320px] sm:max-md:ml-auto md:flex-none w-full md:w-[clamp(240px,34vw,320px)] aspect-[434/772] max-h-[380px] md:max-h-[460px] overflow-hidden bg-neutral-900 shadow-2xl cursor-pointer shrink-0"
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
                sizes="(min-width: 1280px) 520px, (min-width: 1024px) 460px, (min-width: 768px) 420px, 300px"
                className={`object-cover object-center select-none pointer-events-none transition-transform duration-700 ease-out ${
                  isHovered ? "scale-[1.06]" : "scale-100"
                }`}
              />
            </motion.div>
            {/* Subtle soft lighting vignette */}
            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent opacity-60" />
          </div>
          </div>
        </div>

      </div>
      </div>
    </section>
  );
}
