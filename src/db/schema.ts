import { sql } from "drizzle-orm";
import { check, date, index, integer, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

export const clientStage = pgEnum("client_stage", ["Prospect", "Audit", "Build", "Run"]);
export const requestStatus = pgEnum("request_status", ["New", "In progress", "Waiting on client", "Closed"]);
export const priority = pgEnum("priority", ["Urgent", "High", "Normal", "Low"]);
export const leadStatus = pgEnum("lead_status", ["To contact", "Contacted", "Replied", "Not now", "Became a client"]);
export const leadSource = pgEnum("lead_source", ["Network", "Outbound", "Partner", "Content", "Other"]);
export const activityKind = pgEnum("activity_kind", ["Note", "Status change", "Message sent", "Reply received", "Conversation"]);

const id = uuid().primaryKey().defaultRandom();
const createdAt = timestamp({ withTimezone: true }).notNull().defaultNow();

export const clients = pgTable(
  "clients",
  {
    id,
    company: text().notNull(),
    contactName: text().notNull(),
    contactRole: text(),
    email: text().notNull(),
    industry: text(),
    employees: integer(),
    stage: clientStage().notNull().default("Prospect"),
    createdAt,
  },
  (t) => [uniqueIndex("clients_email_unique").on(sql`lower(${t.email})`)]
);

export const requests = pgTable(
  "requests",
  {
    id,
    /** Shown as SP-101, SP-102 and so on. */
    number: integer().notNull().unique().generatedAlwaysAsIdentity({ startWith: 101 }),
    clientId: uuid().notNull().references(() => clients.id),
    title: text().notNull(),
    type: text().notNull(),
    /** People working on the process, as typed in the booking form. */
    teamSize: text(),
    status: requestStatus().notNull().default("New"),
    priority: priority().notNull().default("Normal"),
    nextStep: text(),
    dueOn: date(),
    receivedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("requests_client_id").on(t.clientId), index("requests_status_due_on").on(t.status, t.dueOn)]
);

export const leads = pgTable(
  "leads",
  {
    id,
    company: text().notNull(),
    city: text(),
    industry: text(),
    employees: integer(),
    contactName: text(),
    contactRole: text(),
    email: text(),
    /** Why now, such as an open job post for claims examiners. */
    signal: text(),
    signalUrl: text(),
    source: leadSource().notNull().default("Outbound"),
    opener: text(),
    status: leadStatus().notNull().default("To contact"),
    nextStep: text(),
    dueOn: date(),
    lastContactOn: date(),
    followUps: integer().notNull().default(0),
    clientId: uuid().references(() => clients.id),
    createdAt,
  },
  (t) => [index("leads_status_due_on").on(t.status, t.dueOn)]
);

export const activity = pgTable(
  "activity",
  {
    id,
    requestId: uuid().references(() => requests.id, { onDelete: "cascade" }),
    leadId: uuid().references(() => leads.id, { onDelete: "cascade" }),
    kind: activityKind().notNull().default("Note"),
    body: text().notNull(),
    createdBy: text().notNull(),
    createdAt,
  },
  (t) => [
    check("activity_has_one_parent", sql`num_nonnulls(${t.requestId}, ${t.leadId}) = 1`),
    index("activity_request_id").on(t.requestId, t.createdAt),
    index("activity_lead_id").on(t.leadId, t.createdAt),
  ]
);
