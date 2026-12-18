import { Minus, Plus } from "lucide-react";

export const QUESTIONS = [
  {
    question: "Is the calculator free?",
    answer: "Yes. Meterline pays for it, and hopes teams with large bills will talk to them about committed capacity.",
  },
  {
    question: "Do I need an account?",
    answer: "No. There is nothing to sign up for, and you are never asked for an email before you see your results.",
  },
  {
    question: "How accurate are the estimates?",
    answer:
      "The arithmetic is exact for the numbers you enter, at published list prices. Your real bill can differ because models count tokens differently, reasoning models write extra tokens, and you may have a negotiated rate.",
  },
  {
    question: "How do you select alternative models?",
    answer:
      "Each model is placed in a quality tier for each type of task, using public benchmark scores. We only compare models in a tier you would accept. A benchmark is a guide, so test on your own data before switching.",
  },
  {
    question: "Is my workload data stored?",
    answer:
      "What you type into the form stays in your browser and is not sent to us unless you make a shareable report. If you use plain-English entry, that description goes to our server and to Anthropic's Claude to fill in the form, and we do not store it. We store a report only when you press \u201cGenerate shareable report\u201d: it holds figures and models, plus workload names only if you tick the box, and never your description. If you use the Meterline contact form, we store what you enter there to pass it to Meterline.",
  },
  {
    question: "What is prompt caching?",
    answer:
      "Many requests start with the same text, such as a system prompt. With caching, the provider keeps that part ready and charges much less to read it again. Some providers do this automatically, and others need a code change.",
  },
  {
    question: "What is batch pricing?",
    answer:
      "Some providers charge half price if you can wait up to 24 hours for the answer. It suits overnight jobs such as tagging or summarising, but not live chat.",
  },
];

/** The FAQ, written as numbered notes at the foot of the invoice. */
export function Disclosures() {
  return (
    <div className="border-t border-ink">
      {QUESTIONS.map(({ question, answer }, index) => (
        <details key={question} className="group border-b border-rule">
          <summary className="grid cursor-pointer list-none grid-cols-[4.5rem_1fr_auto] items-baseline gap-3 py-4">
            <span className="font-mono text-xs text-ink-soft">Note {String(index + 1).padStart(2, "0")}</span>
            <span className="font-medium">{question}</span>
            <Plus className="size-4 self-center group-open:hidden" strokeWidth={1.35} aria-hidden="true" />
            <Minus className="hidden size-4 self-center group-open:block" strokeWidth={1.35} aria-hidden="true" />
          </summary>
          <p className="max-w-[68ch] pb-5 pl-0 text-[0.9375rem] leading-relaxed text-ink-soft sm:pl-[5.25rem]">{answer}</p>
        </details>
      ))}
    </div>
  );
}
