import { formatDay, today } from "@/lib/dates";

export default function DueDate({ day, closed }: { day: string | null; closed?: boolean }) {
  if (!day) return null;
  const now = today();
  if (closed || day > now) return <span className="text-graphite">{formatDay(day)}</span>;
  return (
    <span className="font-semibold text-rust">{day === now ? "Today" : `Overdue, ${formatDay(day)}`}</span>
  );
}
