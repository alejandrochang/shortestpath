import Link from "next/link";
import { formatDay } from "@/lib/dates";
import type { getLeadProgress } from "@/lib/weekly";

type Props = Pick<Awaited<ReturnType<typeof getLeadProgress>>, "monday" | "sunday" | "goals" | "followUpsDue">;

export default function WeeklyProgress({ monday, sunday, goals, followUpsDue }: Props) {
  return (
    <section aria-labelledby="this-week" className="mt-6 rounded-xl bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="this-week" className="text-xl font-semibold">
          This week, {formatDay(monday)} to {formatDay(sunday)}
        </h2>
        <Link href="/leads?status=Contacted" className="text-link">
          {followUpsDue || "No"} {followUpsDue === 1 ? "follow-up" : "follow-ups"} due by Sunday
        </Link>
      </div>
      <dl className="mt-4 grid gap-x-8 gap-y-4 md:grid-cols-3">
        {goals.map(({ label, done, goal }) => (
          <div key={label}>
            <div className="flex items-baseline justify-between gap-4">
              <dt>{label}</dt>
              <dd className="font-semibold">
                {done} of {goal}
              </dd>
            </div>
            <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded bg-mist">
              <div className="h-full rounded-r bg-orange" style={{ width: `${Math.min(100, (done / goal) * 100)}%` }} />
            </div>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-[15px] text-graphite">
        Messages count the first one you log to each lead. Follow-ups don&apos;t count toward the goals.
      </p>
    </section>
  );
}
