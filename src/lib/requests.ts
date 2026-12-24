import "server-only";
import { and, asc, count, desc, eq, gte, ilike, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { PROBLEMS } from "@/app/site";
import { db } from "@/db";
import { activity, clients, priority, requests, requestStatus } from "@/db/schema";
import { addDays, today } from "./dates";

export const REQUEST_TYPES = [
  ...PROBLEMS.map(({ label }) => label),
  "Something is broken",
  "Change to a live system",
];
export const STATUSES = requestStatus.enumValues;
export const PRIORITIES = priority.enumValues;
export const SORTS = { due: "Due first", newest: "Newest first", priority: "Priority first" };

const EMAILS_PER_DAY = 3;
const WEBSITE_REQUESTS_PER_HOUR = 30;
const WEBSITE = "Website";

export class TooManyRequestsError extends Error {}

interface NewRequest {
  company: string;
  contactName: string;
  email: string;
  type: string;
  title: string;
  teamSize?: string;
  priority?: (typeof PRIORITIES)[number];
  nextStep: string;
  dueOn: string | null;
  createdBy: string;
}

type Transaction = Parameters<Parameters<ReturnType<typeof db>["transaction"]>[0]>[0];

async function insertRequest(tx: Transaction, input: NewRequest) {
  const email = input.email.toLowerCase();
  await tx
    .insert(clients)
    .values({ company: input.company, contactName: input.contactName, email })
    .onConflictDoNothing();
  const [client] = await tx.select().from(clients).where(eq(sql`lower(${clients.email})`, email));

  const [request] = await tx
    .insert(requests)
    .values({
      clientId: client.id,
      title: input.title,
      type: input.type,
      teamSize: input.teamSize,
      priority: input.priority,
      nextStep: input.nextStep,
      dueOn: input.dueOn,
    })
    .returning({ id: requests.id, number: requests.number });

  // A visitor can type anything, so an existing client is never overwritten.
  const differs = client.company !== input.company || client.contactName !== input.contactName;
  await tx.insert(activity).values({
    requestId: request.id,
    createdBy: input.createdBy,
    body: differs
      ? `Request received. The sender gave the name ${input.contactName} and the company ${input.company}.`
      : "Request received.",
  });
  return request.number;
}

export function createRequest(input: NewRequest) {
  return db().transaction((tx) => insertRequest(tx, input));
}

export function createWebsiteRequest(input: {
  name: string;
  email: string;
  company: string;
  teamSize: string;
  problem: string;
}) {
  return db().transaction(async (tx) => {
    // One at a time, so simultaneous submissions can't slip past the limits.
    await tx.execute(sql`select pg_advisory_xact_lock(7201)`);
    const fromWebsite = eq(activity.createdBy, WEBSITE);
    const [{ lastHour }] = await tx
      .select({ lastHour: count() })
      .from(activity)
      .where(and(fromWebsite, gte(activity.createdAt, sql`now() - interval '1 hour'`)));
    const [{ sameEmail }] = await tx
      .select({ sameEmail: count() })
      .from(requests)
      .innerJoin(clients, eq(clients.id, requests.clientId))
      .innerJoin(activity, and(eq(activity.requestId, requests.id), fromWebsite))
      .where(
        and(
          eq(sql`lower(${clients.email})`, input.email.toLowerCase()),
          gte(requests.receivedAt, sql`now() - interval '1 day'`)
        )
      );
    if (sameEmail >= EMAILS_PER_DAY || lastHour >= WEBSITE_REQUESTS_PER_HOUR) {
      throw new TooManyRequestsError();
    }

    return insertRequest(tx, {
      company: input.company,
      contactName: input.name,
      email: input.email,
      type: input.problem,
      title: input.problem,
      teamSize: input.teamSize,
      nextStep: `Reply to ${input.name}`,
      dueOn: addDays(today(), 1),
      createdBy: WEBSITE,
    });
  });
}

export interface RequestFilters {
  status: string;
  q: string;
  type: string;
  sort: keyof typeof SORTS;
}

type SearchParams = Record<string, string | string[] | undefined>;

export function parseFilters(params: SearchParams): RequestFilters {
  const get = (key: string) => (typeof params[key] === "string" ? (params[key] as string).trim() : "");
  const sort = get("sort");
  return {
    status: STATUSES.find((s) => s === get("status")) ?? "",
    q: get("q").slice(0, 100),
    type: REQUEST_TYPES.find((t) => t === get("type")) ?? "",
    sort: sort in SORTS ? (sort as keyof typeof SORTS) : "due",
  };
}

const isOpen = ne(requests.status, "Closed");

export function listRequests({ status, q, type, sort }: RequestFilters) {
  const where: (SQL | undefined)[] = [
    status ? eq(requests.status, status as (typeof STATUSES)[number]) : isOpen,
    type ? eq(requests.type, type) : undefined,
  ];
  if (q) {
    const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    where.push(
      or(
        ilike(requests.title, pattern),
        ilike(requests.nextStep, pattern),
        ilike(clients.company, pattern),
        ilike(clients.contactName, pattern),
        ilike(clients.email, pattern),
        ilike(sql`'SP-' || ${requests.number}`, pattern)
      )
    );
  }
  const due = sql`${requests.dueOn} asc nulls last`;
  const newest = desc(requests.receivedAt);
  const order = {
    due: [due, asc(requests.priority), newest],
    newest: [newest],
    priority: [asc(requests.priority), due, newest],
  }[sort];

  return db()
    .select({
      number: requests.number,
      title: requests.title,
      type: requests.type,
      status: requests.status,
      priority: requests.priority,
      nextStep: requests.nextStep,
      dueOn: requests.dueOn,
      teamSize: requests.teamSize,
      receivedAt: requests.receivedAt,
      company: clients.company,
      contactName: clients.contactName,
      email: clients.email,
    })
    .from(requests)
    .innerJoin(clients, eq(clients.id, requests.clientId))
    .where(and(...where))
    .orderBy(...order);
}

export async function countRequests() {
  const [rows, dueNow] = await Promise.all([
    db().select({ status: requests.status, total: count() }).from(requests).groupBy(requests.status),
    db().$count(requests, and(isOpen, lte(requests.dueOn, today()))),
  ]);
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<(typeof STATUSES)[number], number>;
  for (const { status, total } of rows) byStatus[status] = total;
  const open = STATUSES.reduce((sum, s) => (s === "Closed" ? sum : sum + byStatus[s]), 0);
  return { byStatus, open, dueNow };
}

export async function getRequest(number: number) {
  const [row] = await db()
    .select({ request: requests, client: clients })
    .from(requests)
    .innerJoin(clients, eq(clients.id, requests.clientId))
    .where(eq(requests.number, number));
  if (!row) return null;
  const history = await db()
    .select()
    .from(activity)
    .where(eq(activity.requestId, row.request.id))
    .orderBy(desc(activity.createdAt));
  return { ...row, history };
}
