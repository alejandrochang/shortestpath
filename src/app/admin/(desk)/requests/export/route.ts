import type { NextRequest } from "next/server";
import { requireAdmin } from "@/auth";
import { csvDownload } from "@/lib/csv";
import { listRequests, parseFilters } from "@/lib/requests";

/** Downloads the rows that match the current filters. */
export async function GET(request: NextRequest) {
  await requireAdmin();
  const rows = await listRequests(parseFilters(Object.fromEntries(request.nextUrl.searchParams)));
  return csvDownload(
    "requests",
    ["Number", "Request", "Type", "Company", "Contact", "Email", "People", "Status", "Priority", "Next step", "Due", "Received"],
    rows.map((r) => [
      `SP-${r.number}`, r.title, r.type, r.company, r.contactName, r.email, r.teamSize,
      r.status, r.priority, r.nextStep, r.dueOn, r.receivedAt.toISOString(),
    ])
  );
}
