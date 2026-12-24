import Link from "next/link";
import { requireAdmin } from "@/auth";
import { getClient } from "@/lib/clients";
import { addDays, today } from "@/lib/dates";
import { PRIORITIES, REQUEST_TYPES } from "@/lib/requests";
import { Field, SelectField } from "../../../components/Field";
import SubmitButton from "../../../components/SubmitButton";
import { addRequest } from "../actions";

export default async function NewRequestPage({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  await requireAdmin();
  const { client: clientId } = await searchParams;
  const client = typeof clientId === "string" ? await getClient(clientId) : null;

  return (
    <main className="desk pb-16 pt-6">
      <Link href="/requests" className="text-link">
        All requests
      </Link>
      <h1 className="mt-4 text-title font-medium">New request</h1>
      <form action={addRequest} className="mt-6 grid gap-5 rounded-xl bg-white p-6 sm:grid-cols-2 sm:p-8">
        <Field label="Company" name="company" defaultValue={client?.company} required />
        <Field label="Contact name" name="contactName" defaultValue={client?.contactName} required />
        <Field label="Contact email" name="email" type="email" defaultValue={client?.email} required />
        <SelectField label="Type" name="type" options={REQUEST_TYPES} />
        <div className="sm:col-span-2">
          <Field label="Request" name="title" placeholder="What do they need?" required />
        </div>
        <Field label="Next step" name="nextStep" />
        <Field label="Due" name="dueOn" type="date" defaultValue={addDays(today(), 1)} />
        <SelectField label="Priority" name="priority" options={PRIORITIES} defaultValue="Normal" />
        <p className="text-[15px] text-graphite sm:col-span-2">
          If the email belongs to an existing client, the request is added to that client.
        </p>
        <div>
          <SubmitButton>Add request</SubmitButton>
        </div>
      </form>
    </main>
  );
}
