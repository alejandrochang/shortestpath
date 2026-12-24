import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/auth";
import { getClient, listClientRequests, STAGES } from "@/lib/clients";
import { formatDate } from "@/lib/dates";
import DueDate from "../../../components/DueDate";
import { Field, SelectField } from "../../../components/Field";
import StatusLabel from "../../../components/StatusLabel";
import SubmitButton from "../../../components/SubmitButton";
import { updateClient } from "../actions";

export default async function ClientPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const client = await getClient((await params).id);
  if (!client) notFound();
  const [requests, { saved }] = await Promise.all([listClientRequests(client.id), searchParams]);

  return (
    <main className="desk pb-16 pt-6">
      <Link href="/clients" className="text-link">
        All clients
      </Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 text-title font-medium [overflow-wrap:anywhere]">{client.company}</h1>
        <Link href={`/requests/new?client=${client.id}`} className="button-orange">
          New request
        </Link>
      </div>
      <p className="mt-2 text-graphite">Added {formatDate(client.createdAt)}</p>

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-[1fr_400px]">
        <div className="grid gap-4">
          <section className="flex flex-wrap items-start justify-between gap-4 rounded-xl bg-white p-6 sm:p-8">
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <h2 className="text-xl font-semibold">{client.contactName}</h2>
              <p className="mt-1">{client.contactRole}</p>
              <p>{client.email}</p>
            </div>
            <a href={`mailto:${encodeURIComponent(client.email)}`} className="button-ink">
              Send an email
            </a>
          </section>

          <section className="rounded-xl bg-white p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Requests</h2>
            {requests.length === 0 && <p className="mt-4">No requests yet.</p>}
            <ul className="mt-4">
              {requests.map((request) => (
                <li
                  key={request.id}
                  className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 border-t border-steel py-3.5"
                >
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <Link href={`/requests/${request.number}`} className="font-semibold hover:underline">
                      {request.title}
                    </Link>
                    <p className="text-[15px] text-graphite">
                      SP-{request.number}, received {formatDate(request.receivedAt)}
                    </p>
                    {request.nextStep && request.status !== "Closed" && (
                      <p className="mt-1 text-[15px]">
                        {request.nextStep} <DueDate day={request.dueOn} />
                      </p>
                    )}
                  </div>
                  <StatusLabel status={request.status} />
                </li>
              ))}
            </ul>
          </section>
        </div>

        <form
          key={JSON.stringify(client)}
          action={updateClient.bind(null, client.id)}
          className="grid gap-5 rounded-xl bg-ink p-6 text-white"
        >
          <SelectField label="Stage" name="stage" options={STAGES} defaultValue={client.stage} />
          <Field label="Company" name="company" defaultValue={client.company} required />
          <Field label="Contact name" name="contactName" defaultValue={client.contactName} required />
          <Field label="Role" name="contactRole" defaultValue={client.contactRole ?? ""} />
          <Field label="Email" name="email" type="email" defaultValue={client.email} required />
          <Field label="Industry" name="industry" defaultValue={client.industry ?? ""} />
          <Field label="People at the company" name="employees" type="number" min={0} max={999999999} defaultValue={client.employees ?? ""} />
          <SubmitButton>Save changes</SubmitButton>
          {saved && (
            <p role="status">
              {saved === "except-email"
                ? "Another client already uses that email. Everything else was saved."
                : "Changes saved."}
            </p>
          )}
        </form>
      </div>
    </main>
  );
}
