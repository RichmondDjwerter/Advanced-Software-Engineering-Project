"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/historical-records", label: "Historical Records" },
];

// Navigation bar component
export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[#dce8f2]/90 bg-white/85 shadow-[0_3px_18px_rgba(32,72,110,0.035)] backdrop-blur-xl">
      <nav
        className="mx-auto flex w-full max-w-[1680px] items-center justify-between px-5 py-3.5 sm:px-8 lg:px-12 xl:px-16"
        aria-label="Main navigation"
      >
        <Link
          href="/"
          className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <Image
            className="h-auto w-[116px] sm:w-[128px]"
            src="/ultron/logo.png"
            alt="Ultron"
            width={787}
            height={119}
            priority
          />
        </Link>
        <div className="flex items-center gap-1 text-sm font-medium text-slate-600">
          {links.map(({ href, label }) => {
            // The detail pages belong to Historical Records.
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2.5 transition-colors hover:bg-blue-50 hover:text-blue-800",
                  active && "bg-blue-50 text-blue-800 shadow-sm",
                )}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
