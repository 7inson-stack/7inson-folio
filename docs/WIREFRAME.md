# Website Wireframe — Existing & Improved Architecture

## 1. Existing Website Wireframe (All Routes)

### Global Chrome (All Routes)
```text
+-------------------------------------------------------------------------+
| FIXED HEADER (z-50, max-w-480, p-4, mix-blend-difference)               |
| [JINSON SAMUEL / Full Stack Developer]       [PROJECTS] [ABOUT] [CONTACTS] |
+-------------------------------------------------------------------------+
| BACKGROUND CANVAS LAYERS:                                               |
|  - DotGridBackground (RootLayout fixed z-0; StickyPageLayout light z-0) |
|  - CursorDotTrail (fixed z-9999, pointer-events: none)                  |
|  - PreloaderWrapper (BarPreloaderDOT, fixed z-50+, exits y: -100%)      |
+-------------------------------------------------------------------------+
```

### Route: `/` and `/about` (`AboutPageContent.tsx`)
```text
Desktop (lg: >=1024px) & Tablet (md: 768px-1023px):
+-------------------------------------------------------------------------+
| StickyPageLayout (theme="light", sticky z-0, top: calc(100dvh - h))    |
|  [1] FormtectureAboutHero (min-h-[max(92vh,46rem)])                     |
|      - Row 1: ParticleTextHeading ("JINSON SAMUEL")                     |
|      - Row 2: [Left: Hey. + Bio + Meta + EXPLORE STACK CTA]             |
|               [Right: FULL STACK DEVELOPER + Portrait (PROFILE_2.jpeg)] |
|  [2] #tech-stack-section (min-h-screen, gap-20, pt-12, md:pb-64)        |
|      - TechStackSection: [TECH STACK] 3-col Row 1 + 7-col Row 2         |
|      - HowIWorkSection:  [HOW I WORK] [Studio Image | Video Panel]      |
|                          [Paragraph (col-span-6/7)] | [Obsess..Ship]    |
+-------------------------------------------------------------------------+
| ContactsSection (z-10, min-h-dvh, GridTrails #FF4500)                   |
|  - Say Hello.                                                           |
|  - [Email Button] [Phone Button]             | [Instagram ↗ / LinkedIn ↗]|
|  - JINSON © 2026 ALL RIGHTS RESERVED                                    |
+-------------------------------------------------------------------------+

Mobile (<768px):
+-------------------------------------------------------------------------+
| StickyPageLayout (theme="light", sticky z-0, top: calc(100dvh - h))    |
|  [1] FormtectureAboutHero (min-h-svh, justify-center)                   |
|      - Bio + Hey. + CTA -> ParticleTextHeading -> Role + Portrait       |
|  [2] #tech-stack-section (min-h-svh, py-16, pb-10)                      |
|      - TechStackSection (scroll-linked mobile grid)                     |
|      - HowIWorkSection (Video Panel + Paragraph)                        |
+-------------------------------------------------------------------------+
| ContactsSection (z-10, min-h-svh, justify-center, slides up over About) |
+-------------------------------------------------------------------------+
```

### Route: `/projects` (`src/app/projects/page.tsx`)
```text
Existing (with Tablet overflow issue):
+-------------------------------------------------------------------------+
| Hero: "Projects '26" (min-h-screen / max-md:min-h-svh)                  |
|   Issue: max-md:ml-[263px] on "'26" overflows 320px-375px screens       |
+-------------------------------------------------------------------------+
| Selected Works (mt-[-650px], fixed h-[1051.8px], pb-[450px])            |
|   Issue: On Tablet (<lg), 2 stacked ProjectCards (~1200px) overflow     |
|          h-[1051.8px], requiring a brittle md:max-lg:mt-[800px] hack    |
|          on ContactsSection and md:max-lg:mb-[800px]                    |
+-------------------------------------------------------------------------+
| ContactsSection (z-10, min-h-dvh, GridTrails #FF4500)                   |
+-------------------------------------------------------------------------+
```

---

## 2. Improved Proposed Wireframe (`/projects` Tablet & Mobile Fix)

```text
Mobile (<768px):
+-------------------------------------------------------------------------+
| Hero: "Projects" (left) / "'26" (max-md:ml-auto self-end, no overflow)  |
+-------------------------------------------------------------------------+
| Selected Works (h-auto, min-h-svh, justify-center, py-16)               |
|  - Card 1 (col-span-12)                                                 |
|  - Card 2 (col-span-12)                                                 |
+-------------------------------------------------------------------------+
| ContactsSection (z-10, min-h-svh, justify-center, GridTrails)           |
+-------------------------------------------------------------------------+

Tablet (768px-1023px):
+-------------------------------------------------------------------------+
| Hero: "Projects '26" (min-h-screen, justify-center)                     |
+-------------------------------------------------------------------------+
| Selected Works (md:max-lg:mt-[-260px] md:max-lg:h-auto md:max-lg:pb-32) |
|  - Card 1 (col-span-12) — natural flow height, zero fixed-height clip   |
|  - Card 2 (col-span-12) — DotGridBackground stretches cleanly to bottom |
+-------------------------------------------------------------------------+
| ContactsSection (z-10, md:max-lg:mt-0, min-h-dvh, GridTrails)           |
+-------------------------------------------------------------------------+

Desktop (>=1024px):
+-------------------------------------------------------------------------+
| Hero: "Projects '26" -> Selected Works (2-col lg:col-span-6 side-by-side)|
| -> DotGridBackground (lg:mb-[300px]) -> ContactsSection (z-10, GridTrails)|
+-------------------------------------------------------------------------+
```
