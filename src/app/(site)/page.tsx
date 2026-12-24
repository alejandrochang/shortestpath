import Image from "next/image";
import Link from "next/link";
import CallToAction from "../components/CallToAction";
import JudgmentSlider from "../components/JudgmentSlider";
import ProcessExplorer from "../components/ProcessExplorer";
import { SITE } from "../site";

const QASA = [
  { step: "Quantify", text: "Measure where the time and money really go, and put a number on the bottleneck." },
  { step: "Atomize", text: "Break the bottleneck into small tasks, and mark which ones need judgment." },
  { step: "Standardize", text: "Agree on one right way to do each task, and drop the tasks nobody needs." },
  { step: "Automate", text: "Build the simplest tool that does each task well, and send unclear cases to a person." },
];

const INDUSTRIES = [
  { name: "Insurance", text: "Claims wait while someone builds the file by hand." },
  { name: "Logistics", text: "Dispatchers spend the day chasing late loads by phone." },
  { name: "Lending", text: "Applications stall while income gets checked line by line." },
  { name: "Healthcare administration", text: "Authorizations sit in a queue for missing details." },
  { name: "Software companies", text: "Every new customer needs a week of manual data cleanup." },
  { name: "Private equity portfolios", text: "Monthly reports arrive late, each in a different format." },
];

const OFFERS = [
  {
    name: "Audit",
    price: "From $7,500",
    terms: "Quantify and Atomize, 2-4 weeks",
    text: "We measure one process, find the bottleneck and break it into tasks.",
  },
  {
    name: "Build",
    price: "From $40,000",
    terms: "Standardize and Automate, 6 to 10 weeks",
    text: "We settle the rules with your team, then build the automations and AI pipelines.",
  },
  {
    name: "Run",
    price: "Priced after the build",
    terms: "Based on what you need, cancel anytime",
    text: "We keep it accurate, then take QASA to the next bottleneck.",
  },
];

export default function Home() {
  return (
    <main>
      <section className="gutter pt-8">
        <div className="mb-8 grid gap-x-14 gap-y-6 lg:grid-cols-[1fr_460px]">
          <h1 className="text-display font-medium">
            Find the bottleneck.
            <br />
            Fix the process.
            <br />
            Then automate it.
          </h1>
          <div className="max-w-[560px] pt-1">
            <p className="text-lg leading-7">
              We find what slows your company down, measure what it costs you, and
              start with the fix that pays back the most. Then we build the
              automations and AI pipelines to remove it.
            </p>
            <Link href="/book" className="button-orange mt-[18px]">
              Book a call
            </Link>
          </div>
        </div>
        <ProcessExplorer />
      </section>

      <section className="gutter py-16 lg:py-[88px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-title font-medium">
              Good solutions come
              <br />
              from good processes
            </h2>
            <p className="mt-4 text-lg leading-7">
              Our simple philosophy:
            </p>
          </div>
          <Link href="/method" className="text-link mb-0.5">
            How each step works
          </Link>
        </div>
        <div className="mt-10 grid gap-x-7 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {QASA.map(({ step, text }) => (
            <div key={step} className="border-t-2 border-ink pt-4">
              <h3 className="text-2xl font-semibold tracking-[-0.03em]">{step}</h3>
              <p className="mt-1.5 leading-[25px]">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="gutter bg-white py-16 lg:py-[88px]">
        <div className="mb-[42px] grid items-end gap-x-14 gap-y-4 md:grid-cols-2">
          <h2 className="text-title font-medium">AI only where it earns its place</h2>
          <p className="leading-[25px]">
            After years of workarounds, simple rules get buried in how people do
            the work. We find the steps that follow the same rule every time and
            turn them into automations you can predict. AI handles only what
            varies. Your team stops forcing work through by hand and gets back to
            what matters: human connection. Drag the slider to see
            examples of how we evaluate a task.
          </p>
        </div>
        <JudgmentSlider />
      </section>

      <section className="gutter py-16 lg:py-[88px]">
        <h2 className="text-title font-medium">
          Every industry has a step
          <br />
          where everything waits
        </h2>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIES.map(({ name, text }) => (
            <div key={name} className="rounded-xl bg-white p-[26px] pt-[22px] transition-colors duration-200 hover:bg-orange">
              <h3 className="text-xl font-semibold tracking-[-0.02em]">{name}</h3>
              <p className="mt-1.5 leading-[25px]">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="gutter bg-white py-16 lg:py-[88px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-title font-medium">Three ways to work with us</h2>
          <Link href="/services" className="text-link mb-2">
            See what&apos;s included
          </Link>
        </div>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {OFFERS.map(({ name, price, terms, text }) => (
            <div key={name} className="rounded-xl bg-mist p-7 pt-[26px]">
              <h3 className="text-xl font-medium tracking-[-0.02em]">{name}</h3>
              <p className="mt-2 text-subtitle font-medium">{price}</p>
              <p className="mt-2.5 font-semibold tracking-[-0.01em]">{terms}</p>
              <p className="mt-2.5 leading-[25px]">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="gutter grid items-start gap-x-14 gap-y-8 py-16 md:grid-cols-[200px_1fr] lg:py-[88px]">
        <Image
          src="/alejandro-chang.jpg"
          alt={SITE.founderName}
          width={200}
          height={200}
          className="rounded-xl"
        />
        <div className="max-w-[680px]">
          <h2 className="text-title font-medium">
            You work with the
            <br />
            person who builds it
          </h2>
          <p className="mt-4 leading-[25px]">
            {SITE.founderName} runs Shortest Path from Silicon Valley. He has
            extensive experience with AI infrastructure and processes, social
            media at companies such as TikTok, and fintech products that process
            billions of dollars in payments. He has also built software for healthcare and education.
          </p>
          <p className="mt-4 leading-[25px]">{SITE.founderHighlight}</p>
        </div>
      </section>

      <CallToAction />
    </main>
  );
}
