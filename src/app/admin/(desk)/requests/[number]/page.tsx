import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/auth";
import { formatDateTime } from "@/lib/dates";
import { getRequest, PRIORITIES, REQUEST_TYPES, STATUSES } from "@/lib/requests";
import { Field, SelectField } from "../../../components/Field";
import SubmitButton from "../../../components/SubmitButton";
import { addNote, updateRequest } from "../actions";

export default async function RequestPage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const { number } = await params;
  const found = /^\d{1,9}$/.test(number) ? await getRequest(Number(number)) : null;
  if (!found) notFound();
  const { request, client, history } = found;
  const { saved } = await searchParams;
  const subject = encodeURIComponent(`Your call request (SP-${request.number})`);

  return (
    <main className="desk pb-16 pt-6">
      <Link href="/requests" className="text-link">
        All requests
      </Link>
      <h1 className="mt-4 text-title font-medium [overflow-wrap:anywhere]">{request.title}</h1>
      <p className="mt-2 text-graphite">
        SP-{request.number}, received {formatDateTime(request.receivedAt)}
      </p>

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-[1fr_400px]">
        <div className="grid gap-4">
          <section className="rounded-xl bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <h2 className="text-xl font-semibold">
                  <Link href={`/clients/${client.id}`} className="hover:underline">
                    {client.company}
                  </Link>
                </h2>
                <p className="mt-1">
                  {client.contactName}
                  {client.contactRole && `, ${client.contactRole}`}
                </p>
                <p>{client.email}</p>
                <p className="mt-1 text-graphite">
                  {client.stage}
                  {request.teamSize && `, people working on this: ${request.teamSize}`}
                </p>
              </div>
              <a href={`mailto:${encodeURIComponent(client.email)}?subject=${subject}`} className="button-ink">
                Reply by email
              </a>
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Notes and history</h2>
            <form key={history.length} action={addNote.bind(null, request.number)} className="mt-4">
              <textarea
                name="body"
                required
                maxLength={5000}
                rows={3}
                aria-label="New note"
                placeholder="What happened?"
                className="field block h-auto w-full py-3"
              />
              <div className="mt-3">
                <SubmitButton className="button-ink">Add note</SubmitButton>
              </div>
            </form>
            <ol className="mt-6">
              {history.map((entry) => (
                <li key={entry.id} className="border-t border-steel py-3.5">
                  <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {entry.kind === "Status change" && <strong className="font-semibold">Status: </strong>}
                    {entry.body}
                  </p>
                  <p className="mt-0.5 text-[15px] text-graphite">
                    {entry.createdBy}, {formatDateTime(entry.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <form
          key={JSON.stringify(request)}
          action={updateRequest.bind(null, request.number)}
          className="grid gap-5 rounded-xl bg-ink p-6 text-white"
        >
          <SelectField label="Status" name="status" options={STATUSES} defaultValue={request.status} />
          <SelectField label="Priority" name="priority" options={PRIORITIES} defaultValue={request.priority} />
          <Field label="Next step" name="nextStep" defaultValue={request.nextStep ?? ""} />
          <Field label="Due" name="dueOn" type="date" defaultValue={request.dueOn ?? ""} />
          <SelectField label="Type" name="type" options={REQUEST_TYPES} defaultValue={request.type} />
          <Field label="Request" name="title" defaultValue={request.title} required />
          <SubmitButton>Save changes</SubmitButton>
          {saved && <p role="status">Changes saved.</p>}
        </form>
      </div>
    </main>
  );
}
