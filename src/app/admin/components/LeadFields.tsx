import type { leads } from "@/db/schema";
import { LEAD_SOURCES } from "@/lib/leads";
import { Field, SelectField, TextAreaField } from "./Field";

type Lead = Partial<typeof leads.$inferSelect>;

/** The fields shared by the new lead and edit lead forms. */
export default function LeadFields({ lead = {} }: { lead?: Lead }) {
  return (
    <>
      <Field label="Next step" name="nextStep" defaultValue={lead.nextStep ?? ""} />
      <Field label="Due" name="dueOn" type="date" defaultValue={lead.dueOn ?? ""} />
      <Field label="Company" name="company" defaultValue={lead.company} required />
      <Field label="City" name="city" defaultValue={lead.city ?? ""} />
      <Field label="Contact name" name="contactName" defaultValue={lead.contactName ?? ""} />
      <Field label="Role" name="contactRole" defaultValue={lead.contactRole ?? ""} />
      <Field label="Email" name="email" type="email" defaultValue={lead.email ?? ""} />
      <SelectField label="Source" name="source" options={LEAD_SOURCES} defaultValue={lead.source ?? "Outbound"} />
      <Field label="Industry" name="industry" defaultValue={lead.industry ?? ""} />
      <Field label="People at the company" name="employees" type="number" min={0} max={999999999} defaultValue={lead.employees ?? ""} />
      <Field label="Why now" name="signal" placeholder="Hiring claims examiners" defaultValue={lead.signal ?? ""} />
      <Field
        label="Link to the job post"
        name="signalUrl"
        type="url"
        pattern="https?://.+"
        title="A link that starts with https://"
        maxLength={2000}
        defaultValue={lead.signalUrl ?? ""}
      />
      <TextAreaField label="Opener" name="opener" rows={5} maxLength={5000} defaultValue={lead.opener ?? ""} />
    </>
  );
}
