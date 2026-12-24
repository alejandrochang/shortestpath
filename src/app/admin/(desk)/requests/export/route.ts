import type { NextRequest } from "next/server";
import { requireAdmin } from "@/auth";
import { toCsv } from "@/lib/csv";
import { today } from "@/lib/dates";
import { listRequests, parseFilters } from "@/lib/requests";

/** Downloads the rows that match the current filters. */
export async function GET(request: NextRequest) {
  await requireAdmin();
  const rows = await listRequests(parseFilters(Object.fromEntries(request.nextUrl.searchParams)));
  const csv = toCsv(
    ["Number", "Request", "Type", "Company", "Contact", "Email", "People", "Status", "Priority", "Next step", "Due", "Received"],
    rows.map((r) => [
      `SP-${r.number}`, r.title, r.type, r.company, r.contactName, r.email, r.teamSize,
      r.status, r.priority, r.nextStep, r.dueOn, r.receivedAt.toISOString(),
    ])
  );
  // The first character tells Excel the file is UTF-8.
  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="requests-${today()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
