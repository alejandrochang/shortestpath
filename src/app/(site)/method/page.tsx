import type { Metadata } from "next";
import CallToAction from "../../components/CallToAction";
import Ruler from "../../components/Ruler";

export const metadata: Metadata = {
  title: "Method | Shortest Path Consulting",
  description: "Quantify, Atomize, Standardize, Automate: how we find and clear a bottleneck.",
};

const STEPS = [
  {
    name: "Quantify",
    question: "Where does the time and money really go?",
    work: ["Follow real work from start to finish", "Count hours, volume, errors and waiting", "Put a yearly cost on each step"],
    results: ["A cost map of the process", "The bottleneck, with a number on it", "A baseline to judge results against"],
  },
  {
    name: "Atomize",
    question: "What is the bottleneck made of?",
    work: ["Split the slow step into its smallest tasks", "Mark which tasks need judgment", "Test the hardest task on real examples"],
    results: ["A task list with the time for each", "A ranking by payback and difficulty", "A scope small enough to finish"],
  },
  {
    name: "Standardize",
    question: "What is the one right way to do it?",
    work: ["Compare how different people do each task", "Agree on one rule and its exceptions", "Remove tasks nobody needs"],
    results: ["Written rules in plain language", "One set of inputs, names and formats", "Time saved before any code is written"],
  },
  {
    name: "Automate",
    question: "What is the simplest tool that does it well?",
    work: ["Build scripts, integrations and AI pipelines", "Send uncertain cases to a person", "Compare the results with the baseline"],
    results: ["A working system in your environment", "The code, tests and documentation", "A report of hours before and after"],
  },
];

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="border-b border-slate pb-3 text-[17px] font-semibold leading-[22px] tracking-[-0.02em]">{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item} className="border-b border-slate py-[11px] leading-[25px]">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Method() {
  return (
    <main>
      <section className="gutter grid items-end gap-x-14 gap-y-5 pb-[72px] pt-8 md:grid-cols-2">
        <h1 className="text-display font-medium">QASA, step by step</h1>
        <p className="text-lg leading-7">
          Quantify, Atomize, Standardize, Automate. The same four steps work on a
          claims desk, a dispatch floor or a finance team, because a bottleneck
          behaves the same way in all of them.
        </p>
      </section>

      {STEPS.map(({ name, question, work, results }, i) => (
        <section key={name} className={`gutter py-16 lg:pb-[72px] ${i % 2 === 0 ? "bg-white" : ""}`}>
          <div className="h-2 bg-orange" style={{ width: `${(i + 1) * 25}%` }} />
          <Ruler />
          <div className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
            <div className="md:col-span-2 lg:col-span-1">
              <h2 className="text-display font-medium">{name}</h2>
              <p className="mt-4 max-w-[330px] text-xl leading-7">{question}</p>
            </div>
            <List title="What we do" items={work} />
            <List title="What you keep" items={results} />
          </div>
        </section>
      ))}

      <section className="gutter grid gap-x-14 gap-y-5 bg-ink py-20 text-white md:grid-cols-2">
        <h2 className="text-title font-medium">Then we start again</h2>
        <p className="text-lg leading-7">
          Clear one bottleneck and the next slowest step becomes visible. We
          measure again and repeat, for as long as the savings are worth more
          than the work.
        </p>
      </section>

      <CallToAction />
    </main>
  );
}
