import type { NextRequest } from "next/server";
import { requireAdmin } from "@/auth";
import { listClients, parseClientFilters } from "@/lib/clients";
import { csvDownload } from "@/lib/csv";

/** Downloads the rows that match the current filters. */
export async function GET(request: NextRequest) {
  await requireAdmin();
  const rows = await listClients(parseClientFilters(Object.fromEntries(request.nextUrl.searchParams)));
  return csvDownload(
    "clients",
    ["Company", "Contact", "Role", "Email", "Industry", "People", "Stage", "Open requests"],
    rows.map((c) => [
      c.company, c.contactName, c.contactRole, c.email, c.industry, c.employees, c.stage, c.openRequests,
    ])
  );
}
