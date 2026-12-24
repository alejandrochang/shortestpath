import "server-only";
import { and, count, eq, lt, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { activity, leads } from "@/db/schema";
import { addDays, startOfWeek, TIME_ZONE, today } from "./dates";
import { FOLLOW_UPS, LEAD_SOURCES } from "./leads";

const GOALS = { network: 10, outbound: 15, partner: 2 };

/** Progress for the current week, Monday to Sunday, and replies by source for all time. */
export async function getLeadProgress() {
  const monday = startOfWeek(today());
  const sunday = addDays(monday, 6);
  const loggedOn = sql`(${activity.createdAt} at time zone ${sql.raw(`'${TIME_ZONE}'`)})::date`;

  const perLead = db()
    .select({
      source: leads.source,
      firstMessage: sql<string | null>`min(${loggedOn}) filter (where ${activity.kind} = 'Message sent')`.as("first_message"),
      replied: sql<boolean>`bool_or(${activity.kind} in ('Reply received', 'Conversation'))`.as("replied"),
      talks: sql<number>`count(*) filter (where ${activity.kind} = 'Conversation' and ${loggedOn} >= ${monday}::date)`.as("talks"),
    })
    .from(activity)
    .innerJoin(leads, eq(leads.id, activity.leadId))
    .groupBy(leads.id)
    .as("per_lead");

  const [rows, followUpsDue] = await Promise.all([
    db()
      .select({
        source: perLead.source,
        contacted: count(perLead.firstMessage),
        replied: sql<number>`count(*) filter (where ${perLead.firstMessage} is not null and ${perLead.replied})`.mapWith(Number),
        startedThisWeek: sql<number>`count(*) filter (where ${perLead.firstMessage} >= ${monday}::date)`.mapWith(Number),
        talksThisWeek: sql<number>`sum(${perLead.talks})`.mapWith(Number),
      })
      .from(perLead)
      .groupBy(perLead.source),
    db().$count(
      leads,
      and(eq(leads.status, "Contacted"), lt(leads.followUps, FOLLOW_UPS), lte(leads.dueOn, sunday))
    ),
  ]);

  const find = (source: (typeof LEAD_SOURCES)[number]) => rows.find((row) => row.source === source);
  return {
    monday,
    sunday,
    followUpsDue,
    goals: [
      { label: "Network messages", done: find("Network")?.startedThisWeek ?? 0, goal: GOALS.network },
      { label: "Outbound messages", done: find("Outbound")?.startedThisWeek ?? 0, goal: GOALS.outbound },
      { label: "Partner conversations", done: find("Partner")?.talksThisWeek ?? 0, goal: GOALS.partner },
    ],
    sources: LEAD_SOURCES.flatMap((source) => {
      const row = find(source);
      return row?.contacted ? [{ source, contacted: row.contacted, replied: row.replied }] : [];
    }),
  };
}
