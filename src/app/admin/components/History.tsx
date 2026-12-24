import type { activity } from "@/db/schema";
import { formatDateTime } from "@/lib/dates";

export default function History({ entries }: { entries: (typeof activity.$inferSelect)[] }) {
  return (
    <ol className="mt-6">
      {entries.map((entry) => (
        <li key={entry.id} className="border-t border-steel py-3.5">
          <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
            {entry.kind !== "Note" && entry.body !== `${entry.kind}.` && (
              <strong className="font-semibold">{entry.kind === "Status change" ? "Status" : entry.kind}: </strong>
            )}
            {entry.body}
          </p>
          <p className="mt-0.5 text-[15px] text-graphite">
            {entry.createdBy}, {formatDateTime(entry.createdAt)}
          </p>
        </li>
      ))}
    </ol>
  );
}
