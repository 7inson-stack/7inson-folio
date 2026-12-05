"use client";

import { motion } from "framer-motion";
import GridTrails from "@/components/common/GridTrails";
import FormtectureContactBlock from "@/components/common/FormtectureContactBlock";

interface ContactsSectionProps {
  standalone?: boolean;
  className?: string;
}

export default function ContactsSection({ standalone = false, className = "" }: ContactsSectionProps) {
  const HeadingTag = standalone ? motion.h1 : motion.h2;

  return (
    <section
      id="project-contacts"
      className={`text-foreground relative flex flex-col overflow-hidden ${
        standalone
          ? "w-full bg-transparent max-md:min-h-svh max-md:justify-center"
          : "bg-background -mx-4 z-10 min-h-dvh max-md:min-h-svh max-md:justify-center px-4"
      } ${className}`}
    >
      <div
        className={`pointer-events-none ${standalone ? "fixed" : "absolute"} inset-0 z-0 overflow-hidden`}
        aria-hidden="true"
      >
        <GridTrails
          background="#0a0a0a"
          lineColor="#141414"
          accent="#FF4500"
          cellSize={110}
          cellShape={1}
          trailLength={2}
          glow={92}
          hover={100}
        />
      </div>
      <div className="relative mx-auto flex w-full max-w-480 flex-1 flex-col pt-20 pb-6 sm:pt-24 sm:pb-8 md:pt-24 md:pb-10 max-md:justify-center max-md:pt-24 max-md:pb-10">
        <div className={`relative z-10 flex flex-col gap-10 sm:gap-16 md:gap-20 px-2 sm:px-4 md:px-8 lg:px-12 ${standalone ? "md:pt-12 lg:pt-24" : ""}`}>
          <HeadingTag
            initial={{ opacity: 0, y: 48 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className={
              standalone
                ? "mt-0 mb-0 pb-0 max-md:text-[clamp(4.75rem,18vw,6.25rem)] text-[clamp(4.25rem,11vw,12rem)] text-foreground leading-[0.92] tracking-tight md:leading-[0.85]"
                : "text-display-xl max-md:text-[clamp(4.5rem,17vw,6rem)] text-foreground leading-[0.92] tracking-tight md:leading-[0.85]"
            }
            aria-label={standalone ? "Say Hello - Contact page heading" : "Say Hello - Contact section heading"}
          >
            Say <br className="md:hidden" />
            Hello<span className="text-accent" aria-hidden="true">.</span>
          </HeadingTag>

          {/* Contact Content: Two-column layout */}
          <div className="w-full">
            <FormtectureContactBlock
              email="7inson.5amuel@proton.me"
              phone="+91 8319471976"
              containerClassName={standalone ? "md:mt-16 lg:mt-24" : ""}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
