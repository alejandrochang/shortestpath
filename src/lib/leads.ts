import "server-only";
import { and, asc, count, desc, eq, ilike, inArray, lte, notInArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { activity, clients, leads, leadSource, leadStatus } from "@/db/schema";
import { BAY_AREA, BAY_AREA_CITIES } from "./areas";
import { addDays, today } from "./dates";
import { containing, readParam, type SearchParams } from "./search";

export const LEAD_STATUSES = leadStatus.enumValues;
export const LEAD_SOURCES = leadSource.enumValues;
/** "Became a client" is set only by the button that also creates the client. */
export const EDITABLE_STATUSES = LEAD_STATUSES.filter((status) => status !== "Became a client");
export const LEAD_SORTS = { due: "Due first", newest: "Newest first", company: "Company A to Z" };
export const LOG_KINDS = ["Note", "Message sent", "Reply received", "Conversation"] as const;

const DAYS_BETWEEN_MESSAGES = 7;
export const FOLLOW_UPS = 2;

type LeadStatus = (typeof LEAD_STATUSES)[number];
type NewLead = Omit<typeof leads.$inferInsert, "id" | "createdAt" | "status" | "clientId" | "followUps" | "lastContactOn">;

const isActive = notInArray(leads.status, ["Not now", "Became a client"]);
const lower = (value: string | null | undefined) => (value ?? "").trim().toLowerCase();

export function parseLeadFilters(params: SearchParams) {
  const sort = readParam(params, "sort");
  return {
    status: LEAD_STATUSES.find((status) => status === readParam(params, "status")) ?? "",
    q: readParam(params, "q"),
    city: readParam(params, "city"),
    sort: (sort in LEAD_SORTS ? sort : "due") as keyof typeof LEAD_SORTS,
  } as const;
}

export function listLeads({ status, q, city, sort }: ReturnType<typeof parseLeadFilters>) {
  const where: (SQL | undefined)[] = [status ? eq(leads.status, status) : isActive];
  if (city === BAY_AREA) {
    where.push(inArray(sql`lower(${leads.city})`, BAY_AREA_CITIES.map(lower)));
  } else if (city) {
    where.push(eq(sql`lower(${leads.city})`, lower(city)));
  }
  if (q) {
    const pattern = containing(q);
    const columns = [
      leads.company, leads.contactName, leads.contactRole, leads.email,
      leads.city, leads.industry, leads.signal, leads.nextStep,
    ];
    where.push(or(...columns.map((column) => ilike(column, pattern))));
  }
  const due = sql`${leads.dueOn} asc nulls last`;
  const company = asc(sql`lower(${leads.company})`);
  const newest = desc(leads.createdAt);
  const order = { due: [due, newest, company], newest: [newest, company], company: [company, newest] }[sort];
  return db().select().from(leads).where(and(...where)).orderBy(...order);
}

export async function countLeads() {
  const [rows, dueNow] = await Promise.all([
    db().select({ status: leads.status, total: count() }).from(leads).groupBy(leads.status),
    db().$count(leads, and(isActive, lte(leads.dueOn, today()))),
  ]);
  const byStatus = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as Record<LeadStatus, number>;
  for (const { status, total } of rows) byStatus[status] = total;
  return { byStatus, active: byStatus["To contact"] + byStatus.Contacted + byStatus.Replied, dueNow };
}

export async function listCities() {
  const rows = await db().selectDistinct({ city: leads.city }).from(leads).orderBy(asc(leads.city));
  return rows.flatMap(({ city }) => city ?? []);
}

export async function getLead(id: string) {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return null;
  const [lead] = await db().select().from(leads).where(eq(leads.id, id));
  if (!lead) return null;
  const history = await db().select().from(activity).where(eq(activity.leadId, id)).orderBy(desc(activity.createdAt));
  return { lead, history };
}

/**
 * Adds leads and skips ones we already have: the same email as a lead or
 * client, or the same person at the same company.
 */
export function addLeads(input: NewLead[], createdBy: string, { save = true } = {}) {
  return db().transaction(async (tx) => {
    // One at a time, so importing a file twice at once can't add it twice.
    await tx.execute(sql`select pg_advisory_xact_lock(7202)`);
    const existing = await tx
      .select({ company: leads.company, contactName: leads.contactName, email: leads.email })
      .from(leads);
    const clientEmails = await tx.select({ email: clients.email }).from(clients);
    const person = (lead: Pick<NewLead, "company" | "contactName">) => `${lower(lead.company)}\n${lower(lead.contactName)}`;
    const emails = new Set([...existing, ...clientEmails].map(({ email }) => lower(email)).filter(Boolean));
    const people = new Set(existing.map(person));

    const fresh = input.filter((lead) => {
      const email = lower(lead.email);
      if ((email && emails.has(email)) || people.has(person(lead))) return false;
      if (email) emails.add(email);
      people.add(person(lead));
      return true;
    });
    if (!save || !fresh.length) return { fresh, ids: [] };

    const rows = await tx.insert(leads).values(fresh).returning({ id: leads.id });
    await tx.insert(activity).values(rows.map(({ id }) => ({ leadId: id, body: "Lead added.", createdBy })));
    return { fresh, ids: rows.map(({ id }) => id) };
  });
}

/** Records what happened and plans the next step. */
export function logLead(id: string, kind: (typeof LOG_KINDS)[number], body: string, createdBy: string) {
  return db().transaction(async (tx) => {
    const [lead] = await tx.select().from(leads).where(eq(leads.id, id)).for("update");
    if (!lead) throw new Error("Lead not found");
    await tx.insert(activity).values({ leadId: id, kind, body: body || `${kind}.`, createdBy });
    if (kind === "Note") return;

    const now = today();
    if (lead.status === "Became a client") {
      await tx.update(leads).set({ lastContactOn: now }).where(eq(leads.id, id));
    } else if (kind === "Reply received") {
      await tx
        .update(leads)
        .set({ status: "Replied", lastContactOn: now, nextStep: "Offer two call times", dueOn: addDays(now, 1) })
        .where(eq(leads.id, id));
    } else if (kind === "Conversation") {
      await tx
        .update(leads)
        .set({ status: "Replied", lastContactOn: now, nextStep: "Follow up on the conversation", dueOn: addDays(now, 1) })
        .where(eq(leads.id, id));
    } else {
      // Messages after a reply are a conversation, not follow-ups.
      const replied = lead.status === "Replied";
      const followUps = lead.lastContactOn && !replied ? lead.followUps + 1 : lead.followUps;
      await tx
        .update(leads)
        .set({
          status: replied ? "Replied" : "Contacted",
          lastContactOn: now,
          followUps,
          nextStep: replied || followUps < FOLLOW_UPS ? "Follow up" : "Try someone else or mark Not now",
          dueOn: addDays(now, DAYS_BETWEEN_MESSAGES),
        })
        .where(eq(leads.id, id));
    }
  });
}

/** Creates the client, or links the one that already has this email. */
export function convertLead(id: string, createdBy: string) {
  return db().transaction(async (tx) => {
    const [lead] = await tx.select().from(leads).where(eq(leads.id, id)).for("update");
    if (!lead) throw new Error("Lead not found");
    if (lead.clientId) return lead.clientId;
    const { company, contactName, contactRole, email, industry, employees } = lead;
    if (!contactName || !email) throw new Error("A client needs a contact name and email");

    await tx
      .insert(clients)
      .values({ company, contactName, contactRole, email, industry, employees })
      .onConflictDoNothing();
    const [client] = await tx
      .select({ id: clients.id })
      .from(clients)
      .where(eq(sql`lower(${clients.email})`, email.toLowerCase()));
    await tx
      .update(leads)
      .set({ status: "Became a client", clientId: client.id, nextStep: null, dueOn: null })
      .where(eq(leads.id, id));
    await tx.insert(activity).values({
      leadId: id,
      kind: "Status change",
      body: `${lead.status} to Became a client`,
      createdBy,
    });
    return client.id;
  });
}
