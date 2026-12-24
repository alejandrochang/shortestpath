import Link from "next/link";

interface Tab {
  label: string;
  href: string;
  total: number;
  active: boolean;
}

export default function Tabs({ label, tabs }: { label: string; tabs: Tab[] }) {
  return (
    <nav aria-label={label} className={`grid grid-cols-2 gap-1.5 ${tabs.length > 5 ? "md:grid-cols-3 lg:grid-cols-6" : "md:grid-cols-5"}`}>
      {tabs.map(({ label, href, total, active }) => (
        <Link
          key={label}
          href={href}
          aria-current={active ? "page" : undefined}
          className={`flex min-h-[60px] items-center justify-between gap-2 rounded px-3.5 font-semibold transition-colors ${
            active ? "bg-orange text-ink" : "bg-graphite hover:bg-slate hover:text-ink"
          }`}
        >
          {label} <span>{total}</span>
        </Link>
      ))}
    </nav>
  );
}
