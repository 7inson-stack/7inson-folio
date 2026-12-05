"use client";

import { MotionConfig } from "framer-motion";
import StickyPageLayout from "@/components/layout/StickyPageLayout";
import ContactsSection from "@/components/common/ContactsSection";
import FormtectureAboutHero from "@/components/about/FormtectureAboutHero";
import TechStackSection from "@/components/about/TechStackSection";
import HowIWorkSection from "@/components/about/HowIWorkSection";

export default function AboutPageContent() {
  return (
    <MotionConfig reducedMotion="user">
      <main
      id="main-content"
      tabIndex={-1}
      className="bg-foreground flex w-full flex-1 flex-col justify-start gap-0 overflow-x-clip px-4 focus:outline-none"
      aria-label="About page main content"
    >
      <StickyPageLayout theme="light" contacts={<ContactsSection className="md:max-lg:mt-0" />}>
        {/* Formtecture-Inspired About Hero Section */}
        <FormtectureAboutHero />

        {/* Tech Stack & How I Work Section */}
        <section
          id="tech-stack-section"
          className="flex min-h-screen max-md:min-h-svh w-full flex-col justify-center gap-20 pt-12 pb-10 max-md:py-16 md:pb-64"
        >
          {/* Tech Stack */}
          <TechStackSection />

          {/* How I Work */}
          <HowIWorkSection />
        </section>
      </StickyPageLayout>
    </main>
    </MotionConfig>
  );
}
