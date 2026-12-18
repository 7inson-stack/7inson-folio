"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface FormtectureContactBlockProps {
  email?: string;
  phone?: string;
  containerClassName?: string;
  showCopyright?: boolean;
  pushCopyrightBottomOnTablet?: boolean;
  standalone?: boolean;
}

export default function FormtectureContactBlock({
  email = "7inson.5amuel@proton.me",
  phone = "+91 8319471976",
  containerClassName = "",
  showCopyright = true,
  pushCopyrightBottomOnTablet = false,
  standalone = false,
}: FormtectureContactBlockProps) {
  const [touchPill, setTouchPill] = useState<"email" | "whatsapp" | null>(null);
  const [touchSocial, setTouchSocial] = useState<string | null>(null);
  const pillTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const socialTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (pillTimerRef.current) clearTimeout(pillTimerRef.current);
      if (socialTimerRef.current) clearTimeout(socialTimerRef.current);
    };
  }, []);

  const triggerTouchPill = (id: "email" | "whatsapp") => {
    if (pillTimerRef.current) clearTimeout(pillTimerRef.current);
    setTouchPill(null);
    requestAnimationFrame(() => {
      setTouchPill(id);
      pillTimerRef.current = setTimeout(() => {
        setTouchPill((prev) => (prev === id ? null : prev));
      }, 650);
    });
  };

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

  const socialLinks = [
    {
      label: "Resume",
      href: "/resume.pdf",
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
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-[18px] shrink-0" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
    },
    {
      label: "GitHub",
      href: "https://github.com/7inson-stack",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-[18px] shrink-0" aria-hidden="true">
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
        </svg>
      ),
    },
    {
      label: "Instagram",
      href: "https://instagram.com/7inu.5amuel",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-[18px] shrink-0" aria-hidden="true">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
        </svg>
      ),
    },
  ];

  return (
    <div className={`w-full flex flex-col max-md:gap-10 gap-16 sm:gap-20 md:gap-24 ${standalone ? "md:max-lg:gap-10" : "md:max-lg:gap-12 lg:gap-14"} select-none ${containerClassName}`}>
      {/* =========================================================
          MAIN CONTACT ROW (2-COLUMN COMPOSITION)
          - No extra black container or background layer
          - Blends directly into the website's existing background
          ========================================================= */}
      <div className={`w-full flex flex-col ${standalone ? "lg:flex-row items-start lg:items-center justify-between gap-10 lg:gap-8 xl:gap-16" : "md:flex-row items-start md:items-center justify-between gap-10 md:max-lg:gap-6 lg:gap-8 xl:gap-16"}`}>
        {/* =========================================================
            LEFT SIDE: CONTACT BUTTONS
            - Two rectangular dark-grey buttons (#101010)
            - Outline envelope and phone icons
            - Large ~24px clean white typography
            - Equal height, comfortable padding, small gap
            - Minimal corners
            ========================================================= */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className={`flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center max-md:gap-4 gap-3.5 sm:gap-4 w-full ${standalone ? "md:max-lg:flex-col md:max-lg:items-stretch md:max-lg:gap-4 lg:w-auto" : "md:w-auto"}`}
        >
          {/* Email Pill (exact MotionButton structure + mobile touch hover parity) */}
          <motion.a
            href={`mailto:${email}`}
            aria-label={`Send email to ${email}`}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            whileTap={{ scale: 0.98 }}
            onTouchStart={() => triggerTouchPill("email")}
            className={`bg-[#101010] group relative h-auto w-full ${standalone ? "md:max-lg:w-full lg:w-[320px]" : "sm:w-[290px] md:max-lg:w-[270px] md:w-[320px]"} cursor-pointer rounded-full border border-[#1e1e1e] p-1 outline-none shrink-0`}
          >
            <span
              className={`circle bg-white m-0 block h-12 w-full rounded-full transition-[clip-path] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:[clip-path:inset(0_0_0_0_round_9999px)] group-focus-visible:[clip-path:inset(0_0_0_0_round_9999px)] ${
                touchPill === "email"
                  ? "[clip-path:inset(0_0_0_0_round_9999px)]"
                  : "[clip-path:inset(0_calc(100%-3rem)_0_0_round_9999px)]"
              }`}
              aria-hidden="true"
            />
            <div
              className={`icon absolute top-1/2 left-4 -translate-y-1/2 duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[0.4rem] group-focus-visible:translate-x-[0.4rem] ${
                touchPill === "email" ? "translate-x-[0.4rem]" : "translate-x-0"
              }`}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[#101010] size-6"
                aria-hidden="true"
              >
                <rect width="20" height="15" x="2" y="4.5" rx="1.5" />
                <path d="m22 6.5-10 7-10-7" />
              </svg>
            </div>
            <span
              className={`button-text group-hover:text-[#101010] group-focus-visible:text-[#101010] font-sans absolute top-2/4 left-2/4 ml-4 max-sm:ml-6 -translate-x-2/4 -translate-y-2/4 text-center text-lg max-sm:text-[clamp(0.84rem,4vw,1.0625rem)] font-medium tracking-tight whitespace-nowrap duration-500 ${
                touchPill === "email" ? "text-[#101010]" : "text-white"
              }`}
            >
              {email}
            </span>
          </motion.a>

          {/* WhatsApp Pill (exact MotionButton structure + mobile touch hover parity) */}
          <motion.a
            href="https://wa.me/918319471976"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Chat on WhatsApp at ${phone}`}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            whileTap={{ scale: 0.98 }}
            onTouchStart={() => triggerTouchPill("whatsapp")}
            className={`bg-[#101010] group relative h-auto w-full ${standalone ? "md:max-lg:w-full lg:w-[260px]" : "sm:w-[240px] md:max-lg:w-[230px] md:w-[260px]"} cursor-pointer rounded-full border border-[#1e1e1e] p-1 outline-none shrink-0`}
          >
            <span
              className={`circle bg-white m-0 block h-12 w-full rounded-full transition-[clip-path] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:[clip-path:inset(0_0_0_0_round_9999px)] group-focus-visible:[clip-path:inset(0_0_0_0_round_9999px)] ${
                touchPill === "whatsapp"
                  ? "[clip-path:inset(0_0_0_0_round_9999px)]"
                  : "[clip-path:inset(0_calc(100%-3rem)_0_0_round_9999px)]"
              }`}
              aria-hidden="true"
            />
            <div
              className={`icon absolute top-1/2 left-4 -translate-y-1/2 duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[0.4rem] group-focus-visible:translate-x-[0.4rem] ${
                touchPill === "whatsapp" ? "translate-x-[0.4rem]" : "translate-x-0"
              }`}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="text-[#101010] size-6"
                aria-hidden="true"
              >
                <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-.984-.328-1.703-.641-3-1.297-4.953-4.328-5.109-4.531-.141-.203-1.219-1.625-1.219-3.094 0-1.469.766-2.188 1.031-2.484.266-.297.594-.375.797-.375.203 0 .391.016.563.016.172 0 .406-.063.641.484.234.563.797 1.953.875 2.109.078.141.125.313.016.516-.094.203-.156.328-.297.5-.156.172-.313.391-.453.516-.156.156-.313.313-.141.625.172.297.781 1.297 1.672 2.094 1.156 1.031 2.125 1.344 2.438 1.5.297.156.484.125.656-.078.188-.203.766-.891.969-1.203.203-.297.406-.25.688-.156.281.109 1.797.844 2.109 1 .297.156.5.234.578.359.078.141.078.797-.172 1.5z" />
              </svg>
            </div>
            <span
              className={`button-text group-hover:text-[#101010] group-focus-visible:text-[#101010] font-sans absolute top-2/4 left-2/4 ml-4 max-sm:ml-6 -translate-x-2/4 -translate-y-2/4 text-center text-lg max-sm:text-[clamp(0.84rem,4vw,1.0625rem)] font-medium tracking-tight whitespace-nowrap duration-500 ${
                touchPill === "whatsapp" ? "text-[#101010]" : "text-white"
              }`}
            >
              {phone}
            </span>
          </motion.a>
        </motion.div>

        {/* =========================================================
            RIGHT SIDE: SOCIAL LINKS (Instagram & LinkedIn)
            - Two horizontal rows
            - Thin subtle grey dividers (#242424)
            - Left-aligned text (~18px), right-aligned northeast arrow
            ========================================================= */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className={`w-full ${standalone ? "lg:w-auto lg:ml-auto lg:flex-row lg:items-center lg:gap-8 xl:gap-10" : "md:w-auto md:ml-auto"} flex flex-col items-stretch shrink-0`}
          role="list"
          aria-label="Social media links"
        >
          {socialLinks.map((item, idx) => {
            return (
              <motion.a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                onTouchStart={() => triggerTouchSocial(item.label)}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.45, delay: 0.06 * idx, ease: [0.16, 1, 0.3, 1] }}
                style={
                  {
                    "--underline-height": "1.5px",
                    "--transition-duration": "0.5s",
                    "--link-text-color": "rgba(255, 255, 255, 0.85)",
                    "--link-hover-color": "#ffffff",
                  } as React.CSSProperties
                }
                className={`group flex items-center max-md:min-h-[52px] min-h-[48px] w-full justify-between gap-4 ${standalone ? "md:max-lg:min-h-[52px] md:max-lg:py-3.5 lg:w-auto lg:justify-start lg:gap-2" : ""} max-md:py-3.5 py-3 sm:py-3.5 ${standalone ? "" : "lg:min-h-[40px] lg:py-2"} px-1 hover:text-(--link-hover-color) focus-visible:text-(--link-hover-color) transition-colors duration-300 select-none cursor-pointer active:scale-[0.985] ${
                  touchSocial === item.label ? "text-(--link-hover-color)" : "text-(--link-text-color)"
                }`}
                role="listitem"
                aria-label={item.label}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`shrink-0 [&>svg]:size-[22px] transition-transform duration-200 group-hover:scale-110 ${
                      touchSocial === item.label ? "scale-110" : ""
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span
                    className={`btn-link-line relative inline-block w-fit font-sans max-md:text-[21px] max-sm:text-[19px] text-[19px] sm:text-[21px] lg:text-[22px] font-normal tracking-[-0.01em] after:absolute after:left-0 after:bottom-[-2%] after:h-[var(--underline-height)] after:w-full after:bg-current after:content-[''] after:transition-transform after:duration-[var(--transition-duration)] after:ease-[cubic-bezier(0.62,0.05,0.01,0.99)] motion-reduce:after:transition-none motion-safe:group-hover:after:origin-left motion-safe:group-hover:after:scale-x-100 motion-safe:group-focus-visible:after:origin-left motion-safe:group-focus-visible:after:scale-x-100 ${
                      touchSocial === item.label
                        ? "motion-safe:after:origin-left motion-safe:after:scale-x-100"
                        : "after:origin-right after:scale-x-0"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
                <ArrowRight
                  className={`max-md:size-5 size-5 shrink-0 transition-transform duration-[var(--transition-duration)] motion-safe:group-hover:-rotate-45 motion-safe:group-focus-visible:-rotate-45 motion-reduce:rotate-0 motion-reduce:transition-none ${
                    touchSocial === item.label ? "motion-safe:-rotate-45" : ""
                  }`}
                  aria-hidden="true"
                />
              </motion.a>
            );
          })}
        </motion.div>
      </div>

      {/* =========================================================
          FOOTER COPYRIGHT LEVEL
          - Bottom-left aligned with contact buttons
          - JINSON © 2026 ALL RIGHTS RESERVED
          - Clean, subtle styling blending into the page background
          ========================================================= */}
      {showCopyright && (
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className={`w-full flex items-center justify-between pt-2 pb-4 max-md:text-[13px] max-md:tracking-[0.14em] max-md:text-neutral text-xs font-mono tracking-[0.16em] uppercase text-neutral/70 ${pushCopyrightBottomOnTablet ? "md:max-lg:mt-auto" : ""}`}
        >
          <div>JINSON © 2026 ALL RIGHTS RESERVED</div>
        </motion.div>
      )}
    </div>
  );
}
