"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/method", label: "Method" },
  { href: "/services", label: "Services" },
  { href: "/book", label: "Book a call" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="gutter flex flex-wrap items-center justify-between gap-x-8 gap-y-4 pb-5 pt-[22px]">
      <Link href="/" className="flex items-center gap-[13px] text-lg font-semibold tracking-[-0.01em]">
        <Logo className="h-8 w-[43px]" />
        Shortest Path
      </Link>
      <nav aria-label="Main" className="flex gap-x-5 sm:gap-x-[26px]">
        {LINKS.map(({ href, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`border-b-2 pb-0.5 pt-[5px] font-medium hover:border-ink ${
                active ? "border-ink" : "border-transparent"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
