"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/auth";
import { db } from "@/db";
import { activity, leads } from "@/db/schema";
import { choice, day, email, required, text, webAddress, wholeNumber } from "@/lib/forms";
import { readLeads } from "@/lib/lead-import";
import { addLeads, convertLead, EDITABLE_STATUSES, LEAD_SOURCES, LOG_KINDS, logLead } from "@/lib/leads";

const MAX_ROWS = 2000;

function readLead(form: FormData) {
  return {
    company: required(form, "company"),
    city: text(form, "city") || null,
    industry: text(form, "industry") || null,
    employees: wholeNumber(form, "employees"),
    contactName: text(form, "contactName") || null,
    contactRole: text(form, "contactRole") || null,
    email: text(form, "email") ? email(form, "email") : null,
    signal: text(form, "signal") || null,
    signalUrl: webAddress(form, "signalUrl"),
    source: choice(form, "source", LEAD_SOURCES),
    opener: text(form, "opener", 5000) || null,
    nextStep: text(form, "nextStep") || null,
    dueOn: day(form, "dueOn"),
  };
}

export async function addLead(form: FormData) {
  const { email: createdBy } = await requireAdmin();
  const lead = readLead(form);
  const { ids } = await addLeads([lead], createdBy);
  revalidatePath("/admin", "layout");
  redirect(ids.length ? `/leads/${ids[0]}` : `/leads?q=${encodeURIComponent(lead.company)}&existing=1`);
}

export async function updateLead(id: string, form: FormData) {
  const { email: createdBy } = await requireAdmin();
  const changes = readLead(form);
  await db().transaction(async (tx) => {
    const [before] = await tx.select().from(leads).where(eq(leads.id, id)).for("update");
    if (!before) throw new Error("Lead not found");
    const status = before.clientId ? before.status : choice(form, "status", EDITABLE_STATUSES);
    await tx.update(leads).set({ ...changes, status }).where(eq(leads.id, id));
    if (before.status !== status) {
      await tx.insert(activity).values({
        leadId: id,
        kind: "Status change",
        body: `${before.status} to ${status}`,
        createdBy,
      });
    }
  });
  revalidatePath("/admin", "layout");
  redirect(`/leads/${id}?saved=1`);
}

export async function addLeadActivity(id: string, form: FormData) {
  const { email: createdBy } = await requireAdmin();
  const kind = choice(form, "kind", LOG_KINDS);
  const body = text(form, "body", 5000);
  if (kind === "Note" && !body) return;
  await logLead(id, kind, body, createdBy);
  revalidatePath("/admin", "layout");
  redirect(`/leads/${id}`);
}

export async function becameClient(id: string) {
  const { email: createdBy } = await requireAdmin();
  const clientId = await convertLead(id, createdBy);
  revalidatePath("/admin", "layout");
  redirect(`/clients/${clientId}`);
}

export async function deleteLead(id: string) {
  await requireAdmin();
  await db().delete(leads).where(eq(leads.id, id));
  revalidatePath("/admin", "layout");
  redirect("/leads");
}

export interface ImportResult {
  error?: string;
  added: number;
  duplicates: number;
  withoutCompany: number;
  sample: { company: string; contactName?: string | null; contactRole?: string | null; city?: string | null }[];
}

/** With save set to false, reports what would happen and changes nothing. */
export async function importLeads(form: FormData, save: boolean): Promise<ImportResult> {
  const { email: createdBy } = await requireAdmin();
  const failed = (error: string) => ({ error, added: 0, duplicates: 0, withoutCompany: 0, sample: [] });
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return failed("Choose a CSV file.");

  const { hasCompanyColumn, leads: rows } = readLeads(await file.text());
  if (!hasCompanyColumn) return failed("This file has no Company column. Is it a CSV export?");
  if (rows.length > MAX_ROWS) return failed(`This file has more than ${MAX_ROWS} rows. Please split it.`);

  const source = choice(form, "source", LEAD_SOURCES);
  const signal = text(form, "signal") || null;
  const named = rows.flatMap((row) =>
    row.company
      ? { ...row, company: row.company, signal: row.signal ?? signal, source, nextStep: "Send first message" }
      : []
  );
  const { fresh } = await addLeads(named, createdBy, { save });
  if (save) revalidatePath("/admin", "layout");
  return {
    added: fresh.length,
    duplicates: named.length - fresh.length,
    withoutCompany: rows.length - named.length,
    sample: fresh.slice(0, 5).map(({ company, contactName, contactRole, city }) => ({ company, contactName, contactRole, city })),
  };
}
