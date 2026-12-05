# Layout & Wireframe Audit

## 1. Existing Layout Analysis
- **Framework**: Next.js 15 App Router + React 19 + Tailwind CSS v4 (`@theme` tokens in `src/styles/globals.css`) + Framer Motion + Lenis.
- **Routes**: `/` & `/about` (`AboutPageContent`), `/projects` (`ProjectsPage`), `/projects/ignition-finance`, `/projects/leonardo-berselli-portfolio`, `/contacts` (`ContactsPage`).
- **Grid & Container System**: `max-w-480` outer container with `px-4` gutters and a responsive 4 / 6 / 8 / 10 / 12-column grid (`grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12`).
- **Typography Scale**: Fluid `clamp()` tokens (`--text-type-header`, `--text-type-title`, `--text-type-subheading`, `--text-type-body-1`, `--text-type-body-2`) using Clash Display, Neue Haas Grotesk, PP Neue Montreal, and PP Neue Montreal Mono.

## 2. Identified Layout & Responsive Issues
1. **`/projects` Tablet Fixed-Height Overflow (`src/app/projects/page.tsx`)**:
   - `ProjectCard` uses `col-span-12 lg:col-span-6`, so on Tablet (`768px–1023px`) the two project cards stack vertically (~1,200px total height).
   - The parent `<section>` had a hardcoded `h-[1051.8px] pb-[450px]` and `md:max-lg:mb-[800px]` compensating hack, causing the cards to overflow the section container and forcing artificial spacing.
2. **`/projects` Mobile `'26` Horizontal Offset (`src/app/projects/page.tsx`)**:
   - `<span className="ml-[280px] max-md:ml-[263px] ...">'26</span>` uses a hardcoded `263px` left margin on mobile, which pushes `'26` too close to or past the right edge on `320px–375px` viewports.
3. **Typography & Grid Consistency**:
   - `FormtectureAboutHero.tsx`, `HowIWorkSection.tsx`, and `FormtectureContactBlock.tsx` were audited and already had brittle negative margins (`md:max-lg:mr-[-122px]`, `mr-[-200px]`) and magic offsets (`lg:mt-[672px]`) replaced with flex/grid alignment (`lg:self-end`, `lg:col-span-7 xl:col-span-6`).

## 3. Recommendations
- Replace `max-md:ml-[263px]` on `'26` in `src/app/projects/page.tsx` with `max-md:ml-auto max-md:self-end` so `'26` aligns cleanly to the right edge across all mobile widths (`320px` to `430px+`).
- Replace the tablet fixed-height + `800px` margin hack on `#projects-list-heading` section in `src/app/projects/page.tsx` with natural flow height (`md:max-lg:h-auto md:max-lg:mt-[-260px] md:max-lg:pb-32 md:max-lg:mb-0`) so `DotGridBackground` wraps both stacked cards cleanly down to `ContactsSection`.
