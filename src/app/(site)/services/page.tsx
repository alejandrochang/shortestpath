import type { Metadata } from "next";
import CallToAction from "../../components/CallToAction";

export const metadata: Metadata = {
  title: "Services | Shortest Path Consulting",
  description: "Audit, Build and Run: what each one includes, how long it takes and what it costs.",
};

const SERVICES = [
  {
    name: "Audit",
    scope: "Quantify and Atomize",
    terms: "From $7,500. 2-4 weeks, fixed price",
    text: "Find out what is slowing you down and what fixing it would be worth.",
    includes: ["The cost of each step in one process", "The bottleneck, broken into tasks", "A trial of the riskiest task on your real data", "A fixed quote for the build, or a reason not to build"],
  },
  {
    name: "Build",
    scope: "Standardize and Automate",
    terms: "From $40,000. 6 to 10 weeks, fixed scope",
    text: "Your team uses it on real work during the project, so nothing at launch is new to them.",
    includes: ["One agreed rule for every task, written with your team", "Automations and integrations for the routine tasks", "AI pipelines where the input varies, with a review step", "All code, prompts and tests, documented"],
  },
  {
    name: "Run",
    scope: "Ongoing support, if you want it",
    terms: "Priced after the build, based on what you need",
    text: "Keep the engineer who built your system, without a full-time hire. Cancel anytime, and the system stays yours and keeps running.",
    includes: ["Regular checks on accuracy and speed", "Fixes when a system, form or model changes", "A monthly report against the original baseline", "Time set aside for the next bottleneck"],
  },
];

const PROMISES = [
  { title: "Measured before and after", text: "The baseline from the first week is the yardstick for the whole project." },
  { title: "Data terms in writing first", text: "Where your data is stored, who can see it and when it is deleted, settled before we start." },
  { title: "Built in your environment", text: "The finished system runs in your accounts, under your access rules." },
];

export default function Services() {
  return (
    <main>
      <section className="gutter pb-16 pt-8 lg:pb-[88px]">
        <h1 className="text-display font-medium">
          Start with one process{" "}
          <br className="max-sm:hidden" />
          and one number
        </h1>
        <div className="mt-10 grid gap-4">
          {SERVICES.map(({ name, scope, terms, text, includes }) => (
            <article key={name} className="grid gap-x-14 gap-y-8 rounded-xl bg-white p-6 md:grid-cols-2 md:p-[38px]">
              <div>
                <h2 className="text-title font-medium">{name}</h2>
                <p className="mt-3 text-[22px] font-medium leading-7 tracking-[-0.02em]">{scope}</p>
                <p className="mt-3 font-semibold leading-[25px] tracking-[-0.01em]">{terms}</p>
                <p className="mt-[18px] max-w-[430px] leading-[25px]">{text}</p>
              </div>
              <ul className="self-start border-t border-steel">
                {includes.map((item) => (
                  <li key={item} className="border-b border-steel py-[11px] leading-[25px]">
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="gutter bg-ink py-20 text-white">
        <h2 className="text-title font-medium">What stays true on every project</h2>
        <div className="mt-9 grid gap-x-8 gap-y-8 md:grid-cols-3">
          {PROMISES.map(({ title, text }) => (
            <div key={title} className="border-t-2 border-orange pt-4">
              <h3 className="text-xl font-semibold tracking-[-0.02em]">{title}</h3>
              <p className="mt-1.5 leading-[25px] text-mist">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <CallToAction />
    </main>
  );
}
