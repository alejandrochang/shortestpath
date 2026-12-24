import "server-only";
import { and, asc, count, desc, eq, ilike, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { clients, clientStage, requests } from "@/db/schema";
import { containing, readParam, type SearchParams } from "./search";

export const STAGES = clientStage.enumValues;

export function parseClientFilters(params: SearchParams) {
  return {
    stage: STAGES.find((stage) => stage === readParam(params, "stage")) ?? "",
    q: readParam(params, "q"),
  } as const;
}

export function listClients({ stage, q }: ReturnType<typeof parseClientFilters>) {
  const pattern = containing(q);
  return db()
    .select({
      id: clients.id,
      company: clients.company,
      contactName: clients.contactName,
      contactRole: clients.contactRole,
      email: clients.email,
      industry: clients.industry,
      employees: clients.employees,
      stage: clients.stage,
      openRequests: count(requests.id),
    })
    .from(clients)
    .leftJoin(requests, and(eq(requests.clientId, clients.id), ne(requests.status, "Closed")))
    .where(
      and(
        stage ? eq(clients.stage, stage) : undefined,
        q
          ? or(
              ilike(clients.company, pattern),
              ilike(clients.contactName, pattern),
              ilike(clients.contactRole, pattern),
              ilike(clients.email, pattern),
              ilike(clients.industry, pattern)
            )
          : undefined
      )
    )
    .groupBy(clients.id)
    .orderBy(asc(sql`lower(${clients.company})`), asc(clients.contactName));
}

export async function countClients() {
  const rows = await db().select({ stage: clients.stage, total: count() }).from(clients).groupBy(clients.stage);
  const byStage = Object.fromEntries(STAGES.map((stage) => [stage, 0])) as Record<(typeof STAGES)[number], number>;
  for (const { stage, total } of rows) byStage[stage] = total;
  return { byStage, all: rows.reduce((sum, { total }) => sum + total, 0) };
}

export async function getClient(id: string) {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return null;
  const [client] = await db().select().from(clients).where(eq(clients.id, id));
  return client ?? null;
}

/** Open requests first, then the newest. */
export function listClientRequests(clientId: string) {
  return db()
    .select()
    .from(requests)
    .where(eq(requests.clientId, clientId))
    .orderBy(sql`${requests.status} = 'Closed'`, desc(requests.receivedAt));
}
