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
          ? "w-full bg-transparent max-md:min-h-svh max-md:justify-center md:max-lg:flex-1 md:max-lg:justify-center lg:flex-1 lg:justify-center"
          : "bg-background -mx-4 z-10 min-h-dvh max-md:min-h-svh max-md:justify-center md:min-h-0 px-4"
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
      <div className={`relative mx-auto flex w-full max-w-480 flex-1 flex-col pt-20 pb-6 sm:pt-24 sm:pb-8 md:pt-24 md:pb-10 max-md:justify-center max-md:pt-24 max-md:pb-12 ${standalone ? "md:max-lg:justify-center md:max-lg:pt-24 md:max-lg:pb-12 lg:justify-center lg:pt-20 lg:pb-10" : "md:flex-none md:max-lg:pt-14 md:max-lg:pb-8 lg:flex-none lg:pt-16 lg:pb-10"}`}>
        <div className={`relative z-10 flex flex-col gap-10 max-md:gap-8 sm:gap-16 md:gap-20 px-2 sm:px-4 md:px-8 lg:px-12 ${standalone ? "md:max-lg:gap-8 md:max-lg:pt-0 lg:pt-0 lg:gap-12" : "md:max-lg:gap-10 lg:gap-12"}`}>
          <HeadingTag
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: "some" }}
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.08 } },
            }}
            className={
              standalone
                ? "mt-0 mb-0 pb-0 max-md:text-[clamp(4.75rem,18vw,6.25rem)] md:max-lg:text-[clamp(5.25rem,13vw,7rem)] md:max-lg:leading-[0.92] text-[clamp(4.25rem,11vw,12rem)] text-foreground leading-[0.92] tracking-tight lg:leading-[0.85]"
                : "text-display-xl max-md:text-[clamp(4.5rem,17vw,6rem)] md:max-lg:text-[clamp(3.75rem,7vw,5.25rem)] lg:text-[clamp(4rem,6.5vw,6.25rem)] text-foreground leading-[0.92] tracking-tight md:leading-[0.85]"
            }
            aria-label={standalone ? "Say Hello - Contact page heading" : "Say Hello - Contact section heading"}
          >
            <span className="inline-block overflow-hidden align-bottom pb-[0.15em] -mb-[0.15em]">
              <motion.span
                className="inline-block"
                variants={{
                  hidden: { y: "100%", opacity: 0 },
                  visible: { y: "0%", opacity: 1, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
                }}
              >
                Say
              </motion.span>
            </span>{" "}
            <br className={standalone ? "lg:hidden" : "md:hidden"} />
            <span className="inline-block overflow-hidden align-bottom pb-[0.15em] -mb-[0.15em]">
              <motion.span
                className="inline-block"
                variants={{
                  hidden: { y: "100%", opacity: 0 },
                  visible: { y: "0%", opacity: 1, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
                }}
              >
                Hello
              </motion.span>
            </span>
            <motion.span
              className="text-accent inline-block"
              aria-hidden="true"
              variants={{
                hidden: { scale: 0, opacity: 0 },
                visible: { scale: 1, opacity: 1, transition: { duration: 0.45, delay: 0.25, ease: [0.16, 1, 0.3, 1] } },
              }}
            >
              .
            </motion.span>
          </HeadingTag>

          {/* Contact Content: Two-column layout */}
          <div className="w-full">
            <FormtectureContactBlock
              email="7inson.5amuel@proton.me"
              phone="+91 8319471976"
              containerClassName={standalone ? "md:max-lg:mt-0 lg:mt-8" : ""}
              standalone={standalone}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
