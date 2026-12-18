"use client";

import { motion } from "framer-motion";
import StickyPageLayout from "@/components/layout/StickyPageLayout";
import ProjectCard from "@/components/common/ProjectCard";
import ContactsSection from "@/components/common/ContactsSection";
import HeroTitleInView from "@/components/common/HeroTitleInView";
import { entranceVariants, listVariants, motionTokens } from "@/lib/animations";

export default function ProjectsPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="bg-foreground flex w-full flex-1 flex-col overflow-x-clip px-4 focus:outline-none"
      aria-label="Projects page main content"
    >
      <StickyPageLayout theme="light" contacts={<ContactsSection className="mt-0" />}>
        <section className="flex w-full flex-col justify-center max-md:pt-24 max-md:pb-8 md:pt-36 md:pb-16 lg:pt-44 lg:pb-20">
          <HeroTitleInView
            as="h1"
            className="max-md:text-[clamp(4.25rem,17vw,5.75rem)] text-[clamp(3.8rem,9vw,6.3rem)] text-background relative z-10 flex w-full flex-col leading-[0.95] tracking-tight md:flex-row md:items-baseline md:justify-between md:leading-[0.85]"
            ariaLabel="Projects 26"
          >
            <span className="inline-block overflow-hidden text-left pb-[0.18em] -mb-[0.18em]">
              <motion.span
                className="inline-block"
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              >
                Projects
              </motion.span>
            </span>
            <motion.span
              className="max-md:ml-auto max-md:self-end max-md:mt-[-0.22em] inline-block text-left md:text-right"
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.span
                className="text-accent inline-block"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              >
                &apos;
              </motion.span>
              26
            </motion.span>
          </HeroTitleInView>
        </section>

        <section
          className="relative z-10 max-md:pb-14 md:pb-32 lg:pb-48 flex w-full flex-col"
          aria-labelledby="projects-list-heading"
        >
          <motion.h2
            className="text-caption md:text-body uppercase text-neutral-dark"
            id="projects-list-heading"
            variants={entranceVariants(motionTokens.delay.long, motionTokens.distance.base)}
            initial="initial"
            animate="visible"
          >
            SELECTED WORKS
          </motion.h2>

          <motion.div
            className="mt-3 grid w-full grid-cols-12 gap-4"
            variants={listVariants(motionTokens.delay.longer, motionTokens.stagger.loose)}
            initial="initial"
            animate="visible"
          >
            <ProjectCard
              id="leonardo-berselli-portfolio"
              title="Leonardo Berselli's Portfolio"
              href="/projects/leonardo-berselli-portfolio"
              imageSrc="/projects/leonardo-berselli-portfolio/leonardo-berselli-portfolio.webp"
              videoSrc="/projects/leonardo-berselli-portfolio/leonardo-berselli-showcase.mp4"
              tags={["Next.js", "Tailwind", "Motion", "WebGL"]}
            />
            <ProjectCard
              id="ignition-finance"
              title="Ignition Finance"
              href="/projects/ignition-finance"
              imageSrc="/projects/ignition-finance/ignition-finance.webp"
              videoSrc="/projects/ignition-finance/ignition-finance-showcase.mp4"
              tags={["UI/UX DESIGN", "Kotlin", "Jetpack Compose", "Firebase"]}
            />
          </motion.div>
        </section>
      </StickyPageLayout>
    </main>
  );
}
