import Link from "next/link";
import { requireAdmin } from "@/auth";
import { addDays, today } from "@/lib/dates";
import LeadFields from "../../../components/LeadFields";
import SubmitButton from "../../../components/SubmitButton";
import { addLead } from "../actions";

export default async function NewLeadPage() {
  await requireAdmin();

  return (
    <main className="desk pb-16 pt-6">
      <Link href="/leads" className="text-link">
        All leads
      </Link>
      <h1 className="mt-4 text-title font-medium">New lead</h1>
      <form action={addLead} className="mt-6 grid gap-5 rounded-xl bg-white p-6 sm:grid-cols-2 sm:p-8">
        <LeadFields lead={{ nextStep: "Send first message", dueOn: addDays(today(), 1) }} />
        <div className="sm:col-span-2">
          <SubmitButton>Add lead</SubmitButton>
        </div>
      </form>
    </main>
  );
}
