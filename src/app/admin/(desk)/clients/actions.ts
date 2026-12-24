"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, ne, sql } from "drizzle-orm";
import { requireAdmin } from "@/auth";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { STAGES } from "@/lib/clients";
import { choice, email, required, text, wholeNumber } from "@/lib/forms";

export async function updateClient(id: string, form: FormData) {
  await requireAdmin();
  const newEmail = email(form, "email");
  const changes = {
    company: required(form, "company"),
    contactName: required(form, "contactName"),
    contactRole: text(form, "contactRole") || null,
    industry: text(form, "industry") || null,
    employees: wholeNumber(form, "employees"),
    stage: choice(form, "stage", STAGES),
  };

  // Bookings are matched to clients by email, so two clients can't share one.
  // The other changes are still saved, so nothing has to be typed again.
  const emailTaken = await db().$count(
    clients,
    and(eq(sql`lower(${clients.email})`, newEmail.toLowerCase()), ne(clients.id, id))
  );
  const updated = await db()
    .update(clients)
    .set(emailTaken ? changes : { ...changes, email: newEmail })
    .where(eq(clients.id, id))
    .returning({ id: clients.id });
  if (!updated.length) throw new Error("Client not found");

  revalidatePath("/admin", "layout");
  redirect(`/clients/${id}?saved=${emailTaken ? "except-email" : "all"}`);
}
