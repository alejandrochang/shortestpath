import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/auth";
import { formatDay } from "@/lib/dates";
import { EDITABLE_STATUSES, getLead, LOG_KINDS } from "@/lib/leads";
import DeleteButton from "../../../components/DeleteButton";
import { SelectField } from "../../../components/Field";
import History from "../../../components/History";
import LeadFields from "../../../components/LeadFields";
import SubmitButton from "../../../components/SubmitButton";
import { addLeadActivity, becameClient, deleteLead, updateLead } from "../actions";

export default async function LeadPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const found = await getLead((await params).id);
  if (!found) notFound();
  const { lead, history } = found;
  const { saved } = await searchParams;
  const mailto = lead.email && `mailto:${encodeURIComponent(lead.email)}${lead.opener ? `?body=${encodeURIComponent(lead.opener)}` : ""}`;

  return (
    <main className="desk pb-16 pt-6">
      <Link href="/leads" className="text-link">
        All leads
      </Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 text-title font-medium [overflow-wrap:anywhere]">{lead.company}</h1>
        {lead.clientId ? (
          <Link href={`/clients/${lead.clientId}`} className="button-orange">
            Open the client
          </Link>
        ) : lead.contactName && lead.email ? (
          <form action={becameClient.bind(null, lead.id)}>
            <SubmitButton>Became a client</SubmitButton>
          </form>
        ) : (
          <p className="text-graphite">To make this a client, add a contact name and email.</p>
        )}
      </div>
      <p className="mt-2 text-graphite">
        {[
          lead.status,
          lead.city,
          lead.lastContactOn ? `last contact ${formatDay(lead.lastContactOn)}` : "not contacted yet",
          lead.followUps > 0 && `${lead.followUps} ${lead.followUps === 1 ? "follow-up" : "follow-ups"} sent`,
        ]
          .filter(Boolean)
          .join(", ")}
      </p>

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-[1fr_400px]">
        <div className="grid gap-4">
          <section className="rounded-xl bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <h2 className="text-xl font-semibold">{lead.contactName ?? "No contact yet"}</h2>
                <p className="mt-1">{lead.contactRole}</p>
                <p>{lead.email}</p>
              </div>
              {mailto && (
                <a href={mailto} className="button-ink">
                  Write an email
                </a>
              )}
            </div>
            {(lead.signal || lead.signalUrl) && (
              <div className="mt-5 [overflow-wrap:anywhere]">
                <h3 className="font-semibold">Why now</h3>
                <p>{lead.signal}</p>
                {lead.signalUrl && (
                  <a href={lead.signalUrl} target="_blank" rel="noopener noreferrer" className="text-link mt-1">
                    See the job post
                  </a>
                )}
              </div>
            )}
            {lead.opener && (
              <div className="mt-5">
                <h3 className="font-semibold">Opener</h3>
                <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{lead.opener}</p>
              </div>
            )}
          </section>

          <section className="rounded-xl bg-white p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Notes and history</h2>
            <form key={history.length} action={addLeadActivity.bind(null, lead.id)} className="mt-4">
              <SelectField label="What happened?" name="kind" options={LOG_KINDS} />
              <textarea
                name="body"
                maxLength={5000}
                rows={3}
                aria-label="Details"
                placeholder="Details"
                className="field mt-3 block h-auto w-full py-3"
              />
              <p className="mt-2 text-[15px] text-graphite">
                Logging a message, reply or conversation also updates the status and next step.
              </p>
              <div className="mt-3">
                <SubmitButton className="button-ink">Add to history</SubmitButton>
              </div>
            </form>
            <History entries={history} />
          </section>
        </div>

        <div className="grid gap-4">
          <form
            key={JSON.stringify(lead)}
            action={updateLead.bind(null, lead.id)}
            className="grid gap-5 rounded-xl bg-ink p-6 text-white"
          >
            {!lead.clientId && (
              <SelectField label="Status" name="status" options={EDITABLE_STATUSES} defaultValue={lead.status} />
            )}
            <LeadFields lead={lead} />
            <SubmitButton>Save changes</SubmitButton>
            {saved && <p role="status">Changes saved.</p>}
          </form>
          <DeleteButton
            action={deleteLead.bind(null, lead.id)}
            question={`Delete ${lead.company} and its history? This can't be undone.`}
          >
            Delete lead
          </DeleteButton>
        </div>
      </div>
    </main>
  );
}
