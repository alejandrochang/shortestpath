import type { NextRequest } from "next/server";
import { requireAdmin } from "@/auth";
import { csvDownload } from "@/lib/csv";
import { listLeads, parseLeadFilters } from "@/lib/leads";

/** Downloads the rows that match the current filters. */
export async function GET(request: NextRequest) {
  await requireAdmin();
  const rows = await listLeads(parseLeadFilters(Object.fromEntries(request.nextUrl.searchParams)));
  return csvDownload(
    "leads",
    ["Company", "City", "Industry", "Employees", "Contact", "Role", "Email", "Signal", "Signal link", "Source",
      "Opener", "Status", "Next step", "Due", "Last contact", "Follow-ups"],
    rows.map((l) => [
      l.company, l.city, l.industry, l.employees, l.contactName, l.contactRole, l.email, l.signal, l.signalUrl,
      l.source, l.opener, l.status, l.nextStep, l.dueOn, l.lastContactOn, l.followUps,
    ])
  );
}
