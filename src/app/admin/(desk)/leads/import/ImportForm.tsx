"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { Field, SelectField } from "../../../components/Field";
import { importLeads, type ImportResult } from "../actions";

// Next.js refuses larger submissions.
const MAX_BYTES = 950_000;

const people = (total: number) => `${total} ${total === 1 ? "lead" : "leads"}`;

export default function ImportForm({ sources }: { sources: readonly string[] }) {
  const form = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<(ImportResult & { saved: boolean }) | null>(null);
  const [error, setError] = useState("");

  function run(save: boolean) {
    if (!form.current?.reportValidity()) return;
    const data = new FormData(form.current);
    const file = data.get("file");
    setError("");
    if (!save) setResult(null);
    if (file instanceof File && file.size > MAX_BYTES) {
      setError("This file is too large. Please split it into files under 900 KB.");
      return;
    }
    startTransition(async () => {
      try {
        const next = await importLeads(data, save);
        if (next.error) setError(next.error);
        else setResult({ ...next, saved: save });
      } catch {
        setError(save ? "Something went wrong. Check your lead list before trying again." : "The file couldn't be read. Please try again.");
      }
    });
  }

  return (
    <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
      <form
        ref={form}
        onSubmit={(e) => {
          e.preventDefault();
          run(false);
        }}
        onChange={() => {
          setResult(null);
          setError("");
        }}
        className="grid gap-5 rounded-xl bg-white p-6 sm:p-8"
      >
        <label className="block font-semibold">
          CSV file
          <input type="file" name="file" accept=".csv,text/csv" required className="mt-1.5 block w-full font-normal" />
        </label>
        <SelectField label="Source" name="source" options={sources} defaultValue="Outbound" />
        <Field label="Why now, for rows that don't say" name="signal" placeholder="Hiring claims examiners" />
        <div>
          <button type="submit" disabled={pending} className="button-ink disabled:opacity-70">
            {pending ? "Working..." : "Check the file"}
          </button>
        </div>
      </form>

      <div role="status">
        {error && <p className="rounded-xl bg-white p-6 sm:p-8">{error}</p>}
        {result && (
          <section className="rounded-xl bg-ink p-6 text-white sm:p-8">
            <h2 className="text-xl font-semibold">
              {result.saved ? `${people(result.added)} added` : `${people(result.added)} to add`}
            </h2>
            <ul className="mt-3 grid gap-1">
              {result.duplicates > 0 && <li>{result.duplicates} skipped, already a lead or client, or repeated in the file</li>}
              {result.withoutCompany > 0 && <li>{result.withoutCompany} skipped, no company name</li>}
            </ul>
            {!result.saved && (
              <>
                <ul className="mt-4">
                  {result.sample.map((lead, index) => (
                    <li key={index} className="border-t border-graphite py-2.5 [overflow-wrap:anywhere]">
                      <strong className="font-semibold">{lead.company}</strong>
                      <p className="text-[15px] text-steel">
                        {[lead.contactName, lead.contactRole, lead.city].filter(Boolean).join(", ")}
                      </p>
                    </li>
                  ))}
                </ul>
                {result.added > result.sample.length && <p>And {result.added - result.sample.length} more</p>}
                {result.added > 0 && (
                  <button type="button" disabled={pending} onClick={() => run(true)} className="button-orange mt-5 disabled:opacity-70">
                    {pending ? "Adding..." : `Add ${people(result.added)}`}
                  </button>
                )}
              </>
            )}
            {result.saved && (
              <Link href="/leads?sort=newest" className="button-orange mt-5">
                See your leads
              </Link>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
