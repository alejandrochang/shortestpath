"use client";

import { useState, type CSSProperties } from "react";
import Ruler from "./Ruler";

const ZONES = [
  { name: "Automation", width: 35, color: "bg-steel" },
  { name: "AI pipeline", width: 40, color: "bg-mist" },
  { name: "Person", width: 25, color: "bg-steel" },
];

// Each result applies below its limit. 35 and 75 match the zone edges above.
const RESULTS = [
  {
    below: 18,
    title: "A simple script",
    text: "The steps never change. For example: copy new orders from one system to another every hour.",
  },
  {
    below: 35,
    title: "Automation with clear rules",
    text: "There are a few cases, and each has a known answer. For example: send invoices over a set amount for approval.",
  },
  {
    below: 55,
    title: "An AI pipeline",
    text: "The wording, source or process changes, but the output always has the same structure. For example: pull the same fields from an invoice, message or email, or turn unstructured data into clean records your systems can use.",
  },
  {
    below: 75,
    title: "An AI pipeline, with a person checking",
    text: "The input varies but the goal is clear. For example: read a customer email, work out what they need and draft the reply. Messy, unpredictable input becomes something a person can review and use.",
  },
  {
    below: Infinity,
    title: "Informed decision making",
    text: "The decision depends on experience. For example: settle a disputed claim, with every document already gathered.",
  },
];

export default function JudgmentSlider() {
  const [value, setValue] = useState(62);
  const result = RESULTS.find((r) => value < r.below)!;

  return (
    <div>
      <div className="relative">
        <div className="flex h-16" aria-hidden="true">
          {ZONES.map(({ name, width, color }) => (
            <div
              key={name}
              className={`flex items-center pl-2 text-sm font-semibold sm:pl-3 sm:text-base ${color}`}
              style={{ width: `${width}%` }}
            >
              {name}
            </div>
          ))}
        </div>
        <Ruler />
        <div
          className="absolute -top-3 bottom-0 w-1 -translate-x-1/2 bg-orange"
          style={{ left: `${value}%` }}
          aria-hidden="true"
        />
      </div>
      <div className="mt-3 flex justify-between font-semibold" aria-hidden="true">
        <span>No judgment needed</span>
        <span>Expert judgment</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        aria-label="Amount of judgment the task needs"
        aria-valuetext={result.title}
        className="judgment-slider mt-2.5 block"
        style={{ "--value": `${value}%` } as CSSProperties}
      />
      <div className="mt-6 grid gap-x-14 gap-y-3 md:min-h-[92px] md:grid-cols-2">
        <h3 className="text-subtitle font-medium">{result.title}</h3>
        <p className="leading-[25px]">{result.text}</p>
      </div>
    </div>
  );
}
