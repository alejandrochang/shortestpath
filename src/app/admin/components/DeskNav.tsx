"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

const SECTIONS = ["Requests", "Clients", "Leads"];

export default function DeskNav() {
  const active = useSelectedLayoutSegment();

  return (
    <nav aria-label="Request desk" className="flex gap-x-5">
      {SECTIONS.map((label) => {
        const segment = label.toLowerCase();
        return (
          <Link
            key={segment}
            href={`/${segment}`}
            aria-current={active === segment ? "page" : undefined}
            className={`border-b-2 pb-0.5 pt-[5px] font-medium hover:border-ink ${
              active === segment ? "border-ink" : "border-transparent"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
