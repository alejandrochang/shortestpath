const DOTS: Record<string, string> = {
  New: "bg-orange",
  "In progress": "bg-ink",
  "Waiting on client": "border-2 border-ink",
  Closed: "bg-steel",
  "To contact": "bg-orange",
  Contacted: "border-2 border-ink",
  Replied: "bg-ink",
};

export default function StatusLabel({ status }: { status: string }) {
  return (
    <span className="flex items-center gap-2 whitespace-nowrap">
      <span className={`h-4 w-4 shrink-0 rounded-full ${DOTS[status] ?? "bg-steel"}`} aria-hidden="true" />
      {status}
    </span>
  );
}
