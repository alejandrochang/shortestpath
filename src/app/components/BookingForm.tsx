"use client";

import { useState, type FormEvent } from "react";
import { PROBLEMS, SITE } from "../site";

const FIELDS = [
  { name: "name", label: "Your name", type: "text", autoComplete: "name" },
  { name: "email", label: "Work email", type: "email", autoComplete: "email" },
  { name: "company", label: "Company", type: "text", autoComplete: "organization" },
  { name: "teamSize", label: "How many people work on this?", type: "text", autoComplete: "off" },
];

type Status = "idle" | "sending" | "sent" | "limit" | "error";

const MESSAGES: Partial<Record<Status, string>> = {
  sent: "Thank you. We'll reply by email to set a time.",
  limit: `We can't take another request right now. Please email ${SITE.email} instead.`,
  error: "Your request wasn't sent. Please try again.",
};

export default function BookingForm() {
  const [problem, setProblem] = useState(PROBLEMS[0].label);
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (response.status === 429) return setStatus("limit");
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-x-16 gap-y-10 lg:grid-cols-2">
      <div>
        <h1 className="text-display font-medium">
          What slows
          <br />
          you down?
        </h1>
        <p className="mt-6 max-w-[510px] text-lg leading-7">
          Pick the closest match. We&apos;ll spend 30 minutes on it and tell you
          what we would measure first.
        </p>
        <fieldset className="mt-8 grid gap-2">
          <legend className="sr-only">What slows you down?</legend>
          {PROBLEMS.map(({ label, hint }) => (
            <label
              key={label}
              className="flex min-h-16 cursor-pointer flex-wrap items-center justify-between gap-x-4 rounded-md border-2 border-slate px-[18px] py-2 hover:border-ink has-[:checked]:border-orange has-[:checked]:bg-white has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
            >
              <input
                type="radio"
                name="problem"
                value={label}
                checked={problem === label}
                onChange={() => setProblem(label)}
                className="sr-only"
              />
              <span className="font-semibold tracking-[-0.01em]">{label}</span>
              <span className="text-sm">{hint}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="flex flex-col rounded-xl bg-ink p-6 text-white sm:p-[38px]">
        <h2 className="text-[22px] font-medium leading-9 tracking-[-0.02em]">{problem}</h2>
        {FIELDS.map(({ name, label, type, autoComplete }) => (
          <label key={name} className="mt-[18px] block font-semibold leading-[25px] tracking-[-0.01em]">
            {label}
            <input
              name={name}
              type={type}
              autoComplete={autoComplete}
              required
              maxLength={200}
              className="mt-1.5 block h-[50px] w-full rounded-md border border-slate bg-white px-3.5 font-normal text-ink"
            />
          </label>
        ))}
        <input name="leaveBlank" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button type="submit" disabled={status === "sending"} className="button-orange mt-[18px] min-h-[54px] disabled:opacity-70">
          {status === "sending" ? "Sending..." : "Request a call"}
        </button>
        <p role="status" className={MESSAGES[status] ? "mt-4" : "sr-only"}>
          {MESSAGES[status]}
        </p>
      </div>
    </form>
  );
}
