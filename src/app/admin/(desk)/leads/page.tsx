import { notInArray } from "drizzle-orm";
import { requireAdmin } from "@/auth";
import { db } from "@/db";
import { leads } from "@/db/schema";
import EmptyDesk from "../../components/EmptyDesk";

export default async function LeadsPage() {
  await requireAdmin();
  const active = await db().$count(leads, notInArray(leads.status, ["Not now", "Became a client"]));

  return (
    <EmptyDesk
      title={`${active} active ${active === 1 ? "lead" : "leads"}`}
      message="Companies you want to contact will appear here."
    />
  );
}
