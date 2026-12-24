"use client";

import Link from "next/link";
import { useState } from "react";
import { PROCESSES, type Process } from "./processes";

const STAGES = ["Quantify", "Atomize", "Standardize", "Automate"] as const;
type Stage = (typeof STAGES)[number];

interface Row {
  name: string;
  value: string;
  /** Bar length as a share of the longest bar, from 0 to 1. */
  bar?: number;
  /** Lighter bar behind it, for the hours before automation. */
  barBefore?: number;
  highlight?: boolean;
  note?: string;
}

interface View {
  title: string;
  caption: string;
  rows: Row[];
  headline: string;
  lead: string;
  detail: string;
  next?: string;
}

const hours = (n: number) => `${n} ${n === 1 ? "hour" : "hours"}`;
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

function getView(process: Process, stage: Stage): View {
  const { steps, tasks, bottleneck } = process;
  const before = sum(tasks.map((t) => t.hours));
  const after = sum(tasks.map((t) => t.hoursAfter));
  const longestStep = Math.max(...steps.map((s) => s.hours));
  const longestTask = tasks.reduce((a, b) => (b.hours > a.hours ? b : a));
  const judgmentCount = tasks.filter((t) => t.tool === "Person").length;

  switch (stage) {
    case "Quantify":
      return {
        title: process.title,
        caption: "Team hours a week",
        rows: steps.map((s) => ({
          name: s.name,
          value: hours(s.hours),
          bar: s.hours / longestStep,
          highlight: s.name === bottleneck,
        })),
        headline: `${before} of ${sum(steps.map((s) => s.hours))} hours sit in one step`,
        lead: `We measure the whole process before anyone suggests a fix. Here the bottleneck is "${bottleneck.toLowerCase()}".`,
        detail:
          "Time, volume, errors and waiting, taken from your systems and from the people who do the work.",
        next: "Atomize the bottleneck",
      };
    case "Atomize":
      return {
        title: bottleneck,
        caption: "Team hours a week",
        rows: tasks.map((t) => ({
          name: t.name,
          value: hours(t.hours),
          bar: t.hours / longestTask.hours,
          highlight: t === longestTask,
        })),
        headline: `One slow step is really ${tasks.length} small tasks`,
        lead: `"${longestTask.name}" takes ${longestTask.hours} of the ${before} hours. Only ${judgmentCount} of the ${tasks.length} tasks needs a person's judgment.`,
        detail:
          "Small tasks can be tested, priced and finished one at a time, starting with the one that pays back most.",
        next: "Standardize the tasks",
      };
    case "Standardize":
      return {
        title: bottleneck,
        caption: "One rule for each task",
        rows: tasks.map((t) => ({ name: t.name, value: "", note: t.rule })),
        headline: "One agreed way to do each task",
        lead: "We compare how different people do the work, then settle on one rule and its exceptions.",
        detail:
          "Written in plain language with your team. This often saves time before any code is written.",
        next: "Automate the tasks",
      };
    case "Automate":
      return {
        title: bottleneck,
        caption: "Hours a week, before and after",
        rows: tasks.map((t) => ({
          name: t.name,
          value: `${t.tool}, ${t.hours} to ${t.hoursAfter}`,
          bar: t.hoursAfter / longestTask.hours,
          barBefore: t.hours / longestTask.hours,
          highlight: true,
        })),
        headline: `${before} hours a week become ${after}`,
        lead: "Each task gets the simplest tool that does it well. Uncertain cases still go to a person.",
        detail:
          "We compare the result with the first measurement, then look for the next bottleneck.",
      };
  }
}

export default function ProcessExplorer() {
  const [processIndex, setProcessIndex] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const view = getView(PROCESSES[processIndex], STAGES[stageIndex]);

  return (
    <div className="rounded-xl bg-ink p-3 text-white sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="group" aria-label="Example process" className="flex flex-wrap gap-1.5">
          {PROCESSES.map(({ tab }, i) => (
            <button
              key={tab}
              type="button"
              aria-pressed={i === processIndex}
              onClick={() => {
                setProcessIndex(i);
                setStageIndex(0);
              }}
              className={`min-h-11 rounded-md border px-4 font-medium transition-colors ${
                i === processIndex
                  ? "border-white bg-white text-ink"
                  : "border-slate/70 hover:bg-graphite"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <p className="text-sm text-mist">Example of processes.</p>
      </div>

      <div role="group" aria-label="Step of the method" className="mt-3.5 grid grid-cols-2 gap-1.5 lg:grid-cols-4">
        {STAGES.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === stageIndex}
            onClick={() => setStageIndex(i)}
            className={`min-h-[60px] rounded-md px-3.5 text-left text-lg font-semibold tracking-[-0.02em] transition-colors sm:text-xl ${
              i === stageIndex ? "bg-orange text-ink" : "bg-graphite hover:bg-slate hover:text-ink"
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="mt-3.5 grid gap-3.5 lg:grid-cols-2">
        <div className="rounded bg-paper p-5 text-ink sm:p-7">
          <div className="flex items-baseline justify-between gap-4 border-b-2 border-ink pb-4">
            <h2 className="text-[21px] font-semibold leading-[30px] tracking-[-0.025em]">{view.title}</h2>
            <p className="text-right text-[13px] text-graphite">{view.caption}</p>
          </div>
          <ul>
            {view.rows.map((row) => (
              <li key={row.name} className="h-[58.75px] border-b border-steel pt-2.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate font-medium">{row.name}</span>
                  <span className="shrink-0 text-[13px] font-semibold sm:text-sm">{row.value}</span>
                </div>
                {row.note && <p className="truncate text-sm text-graphite">{row.note}</p>}
                {row.bar !== undefined && (
                  <div className="relative mt-[7px] h-2" aria-hidden="true">
                    {row.barBefore !== undefined && (
                      <div className="absolute h-2 bg-steel" style={{ width: `${row.barBefore * 100}%` }} />
                    )}
                    <div
                      className={`absolute h-2 transition-[width] duration-300 ${row.highlight ? "bg-orange" : "bg-ink"}`}
                      style={{ width: `${row.bar * 100}%` }}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col items-start rounded bg-panel p-5 sm:p-7" aria-live="polite">
          <h2 className="text-[clamp(2rem,3.75vw,3rem)] font-medium leading-[1.06] tracking-[-0.045em]">
            {view.headline}
          </h2>
          <p className="mt-4 text-lg leading-7">{view.lead}</p>
          <p className="mb-8 mt-4 max-w-[480px] leading-[25px] text-mist">{view.detail}</p>
          {view.next ? (
            <button
              type="button"
              onClick={() => setStageIndex(stageIndex + 1)}
              className="button-orange mt-auto"
            >
              {view.next}
            </button>
          ) : (
            <Link href="/book" className="button-orange mt-auto">
              Book a call
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
