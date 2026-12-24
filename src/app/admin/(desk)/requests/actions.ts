"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/auth";
import { db } from "@/db";
import { activity, requests } from "@/db/schema";
import { choice, day, email, required, text } from "@/lib/forms";
import { createRequest, PRIORITIES, REQUEST_TYPES, STATUSES } from "@/lib/requests";

export async function addRequest(form: FormData) {
  const { email: createdBy } = await requireAdmin();
  const number = await createRequest({
    company: required(form, "company"),
    contactName: required(form, "contactName"),
    email: email(form, "email"),
    type: choice(form, "type", REQUEST_TYPES),
    title: required(form, "title"),
    priority: choice(form, "priority", PRIORITIES),
    nextStep: text(form, "nextStep"),
    dueOn: day(form, "dueOn"),
    createdBy,
  });
  redirect(`/requests/${number}`);
}

export async function updateRequest(number: number, form: FormData) {
  const { email: createdBy } = await requireAdmin();
  const changes = {
    title: required(form, "title"),
    type: choice(form, "type", REQUEST_TYPES),
    status: choice(form, "status", STATUSES),
    priority: choice(form, "priority", PRIORITIES),
    nextStep: text(form, "nextStep"),
    dueOn: day(form, "dueOn"),
  };
  await db().transaction(async (tx) => {
    const [before] = await tx.select().from(requests).where(eq(requests.number, number)).for("update");
    if (!before) throw new Error("Request not found");
    await tx.update(requests).set(changes).where(eq(requests.id, before.id));
    if (before.status !== changes.status) {
      await tx.insert(activity).values({
        requestId: before.id,
        kind: "Status change",
        body: `${before.status} to ${changes.status}`,
        createdBy,
      });
    }
  });
  revalidatePath("/admin", "layout");
  redirect(`/requests/${number}?saved=1`);
}

export async function addNote(number: number, form: FormData) {
  const { email: createdBy } = await requireAdmin();
  const body = text(form, "body", 5000);
  if (!body) return;
  const [request] = await db().select({ id: requests.id }).from(requests).where(eq(requests.number, number));
  if (!request) throw new Error("Request not found");
  await db().insert(activity).values({ requestId: request.id, body, createdBy });
  revalidatePath("/admin", "layout");
  redirect(`/requests/${number}`);
}
