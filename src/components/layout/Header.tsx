"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();

  const handleSmoothScrollTop = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (pathname === href) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <header className="pointer-events-none fixed top-0 left-1/2 z-50 w-full max-w-480 -translate-x-1/2 p-4 mix-blend-difference">
      <div className="flex w-full items-start justify-between">
        {/* UNIVERSAL HEADER BRAND (Mobile design applied across Mobile, Tablet & Desktop) */}
        <div className="pointer-events-auto flex shrink-0 items-start">
          <Link
            className="pointer-events-auto flex w-fit flex-col items-start gap-0.5 select-none"
            href="/"
            onClick={(e) => handleSmoothScrollTop(e, "/")}
          >
            <span className="font-sans text-[clamp(0.825rem,4.1vw,1.125rem)] md:text-[clamp(1.05rem,1.25vw,1.35rem)] lg:text-[clamp(1.2rem,1.45vw,1.7rem)] font-bold uppercase tracking-tight text-foreground leading-[1.15] pt-3 whitespace-nowrap">
              FULL STACK DEVELOPER
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
