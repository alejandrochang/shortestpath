import Link from "next/link";

export default function CallToAction() {
  return (
    <section className="gutter flex flex-col items-start justify-between gap-8 bg-orange py-20 md:flex-row md:items-end">
      <div>
        <h2 className="text-[clamp(2.25rem,4.4vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.045em]">
          Where does work get stuck?
        </h2>
        <p className="mt-4 max-w-[590px] text-[19px] leading-[1.55]">
          Describe the slowest process in your company. In 30 minutes we&apos;ll
          tell you what we would measure first, and whether it&apos;s worth
          fixing.
        </p>
      </div>
      <Link href="/book" className="button-ink shrink-0">
        Book a call
      </Link>
    </section>
  );
}
