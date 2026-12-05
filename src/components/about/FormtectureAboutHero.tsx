"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import ParticleTextHeading from "./ParticleTextHeading";
import { usePreloaderRevealed } from "@/components/layout/SmoothScroll";

export default function FormtectureAboutHero() {
  const [isHovered, setIsHovered] = useState(false);
  const revealed = usePreloaderRevealed();

  return (
    <section
      id="about-hero-section"
      aria-label="About Hero Section"
      className="relative z-10 flex min-h-[max(92vh,46rem)] max-md:min-h-svh w-full flex-col justify-between max-md:justify-center pt-[100px] sm:pt-[115px] md:pt-[130px] max-md:pt-20 pb-12 sm:pb-16 md:pb-16 max-md:pb-10 select-none"
    >
      {/* =========================================================
          1. MAIN HERO TYPOGRAPHY: JINSON SAMUEL
          - Clash Display font
          - Bold/heavy weight (700)
          - ALL CAPITAL LETTERS
          - Clearly visible, balanced space between JINSON and SAMUEL
          - Massive typography matching KREOFOLIO scale
          - Left margin: ~4.3% of viewport width
          - Right margin: ~4.3%
          - Occupies ~91.2% of the viewport width on ONE SINGLE LINE
          - Tight letter spacing (-0.035em)
          - Solid black text (#000000)
          - Orange square accent immediately after SAMUEL
          ========================================================= */}
      <motion.div
        className="order-2 md:order-1 mt-12 md:mt-0 relative z-10 w-full px-2 sm:px-4 md:px-[2.5vw] pb-6 sm:pb-8 flex justify-center"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <ParticleTextHeading />
      </motion.div>

      {/* =========================================================
          2. CONTENT COMPOSITION (Optimized Hero Proportions & Spacing)
          - Left: Dominant Main Title (Hey.), Subheading, Normal Text 1 & Normal Text 2
          - Right: Portrait image with role label
          ========================================================= */}
      <div className="order-1 md:order-2 relative z-10 md:mt-auto md:max-lg:mt-[24.325px] flex w-full flex-col md:flex-row items-start md:items-end justify-between gap-10 md:gap-6 lg:gap-8 pt-10 sm:pt-14 md:pt-16 md:max-lg:pt-[36px]">
        
        {/* LEFT SIDE: Typography Hierarchy */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mt-[3px] md:max-lg:mt-[-7px] md:max-lg:mb-[47px] pt-8 sm:pt-16 md:pt-[69px] lg:pt-[110px] flex w-full md:min-w-0 max-w-4xl flex-1 flex-col items-start text-left pr-0 md:pr-[12px] lg:pr-6 xl:pr-10"
        >
          {/* Main Title: Hey. */}
          <h2
            className="text-type-title font-extrabold tracking-[-0.035em] text-[#080808] leading-[0.92] mb-6 sm:mb-8 flex items-baseline"
            style={{
              fontFamily: '"Clash Display", "PP Neue Montreal", sans-serif',
              fontWeight: 800,
            }}
          >
            <span>Hey</span>
            <span
              className="ml-[0.05em] inline-block size-[0.16em] bg-accent shrink-0 align-baseline"
              aria-hidden="true"
            />
          </h2>

          {/* Hero Description: Clean, elegant, light/regular sans-serif matching Image 1 */}
          <p
            className="text-2xl sm:text-3xl md:text-[1.65rem] lg:text-[2.5rem] xl:text-[2.75rem] font-normal leading-[1.22] tracking-[-0.02em] text-[#111111] max-w-3xl mb-6 sm:mb-7"
            style={{
              fontFamily: '"PP Neue Montreal", "neueHaasGrotesk", sans-serif',
              fontWeight: 400,
            }}
          >
            I&apos;m Jinson Samuel — a creative developer building modern digital experiences through design, code and technology.
          </p>

          {/* Supporting Description: Medium-light / regular font weight matching Image 1 */}
          <p
            className="text-base sm:text-lg md:text-[1rem] lg:text-[1.3rem] font-normal leading-[1.58] text-[#555555] max-w-2xl mb-8 sm:mb-10"
            style={{
              fontFamily: '"PP Neue Montreal", "neueHaasGrotesk", sans-serif',
              fontWeight: 400,
            }}
          >
            I combine creative thinking, modern frontend development and interactive experiences to turn ideas into refined digital products.
          </p>

          {/* Normal Text 2: 18px desktop / 15px mobile, weight 400, line-height 1.5 */}
          <div className="flex flex-wrap items-center gap-2.5 text-type-body-2 md:max-lg:text-[0.8rem] font-mono font-normal leading-[1.5] uppercase tracking-[0.16em] md:max-lg:tracking-[0.12em] text-[#555555] mb-8 sm:mb-10">
            <span>FULL STACK DEVELOPER</span>
            <span className="text-accent text-[0.85em] leading-none">•</span>
            <span>INDIA</span>
            <span className="text-accent text-[0.85em] leading-none">•</span>
            <span>EST. 2026</span>
          </div>

          {/* Minimal Outlined Button: EXPLORE STACK */}
          <Link
            href="#tech-stack-section"
            className="group inline-flex items-center gap-3.5 border border-black/25 bg-transparent px-7 py-4 text-type-body-2 font-mono font-normal leading-[1.2] tracking-[0.16em] uppercase text-[#080808] transition-[color,background-color,border-color,transform] duration-200 hover:border-black hover:bg-black hover:text-white active:scale-[0.97]"
          >
            <span>EXPLORE STACK</span>
            <span className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              ↗
            </span>
          </Link>
        </motion.div>

        {/* RIGHT SIDE: Image component with text physically positioned on the LEFT, bottom-aligned on desktop */}
        <div className="flex flex-col sm:flex-row items-center md:items-end justify-end self-end shrink-0 w-full sm:w-auto gap-5 sm:gap-7 md:gap-4 lg:gap-9 md:max-lg:pb-[52px]">
          {/* Text block strictly on the LEFT of the photograph */}
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-start sm:items-end justify-center text-left sm:text-right lg:self-end lg:pb-1"
          >
            <span
              className="ml-[3px] [font-family:Arial] font-bold text-type-body-1 md:max-lg:text-[0.85rem] uppercase tracking-tight text-[#080808] whitespace-nowrap leading-[1.1] select-none"
            >
              FULL STACK DEVELOPER
            </span>
          </motion.div>

          <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={() => setIsHovered(true)}
            onTouchEnd={() => setIsHovered(false)}
            onTouchCancel={() => setIsHovered(false)}
            className="relative w-[300px] sm:w-[360px] md:w-[320px] lg:w-[460px] xl:w-[520px] h-[410px] sm:h-[495px] md:h-[440px] lg:h-[630px] xl:h-[700px] overflow-hidden bg-neutral-900 shadow-2xl cursor-pointer shrink-0"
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
    </section>
  );
}
