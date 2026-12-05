"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: "What happens if a branch loses internet during peak hours?",
    answer:
      "VyparFlow queues bills locally on the terminal in offline-first mode so cashiers never stop checking out customers. Once connectivity returns, queued receipts and stock deductions sync automatically in order.",
  },
  {
    question: "How is data separated between HQ and individual franchisees?",
    answer:
      "Each franchisee operates inside an isolated tenant workspace with tenant_id scoping and PostgreSQL Row-Level Security. HQ receives aggregated royalty and sales roll-ups without exposing private franchisee records across tenants.",
  },
  {
    question:
      "Can employees work shifts across multiple branches under one profile?",
    answer:
      "Yes. Floating staff profiles allow managers to schedule an employee across multiple outlets, track clock-ins per terminal, and consolidate overtime and commissions into a single payroll summary.",
  },
  {
    question: "What perks do Founding Franchise Partners receive?",
    answer:
      "Founding Franchise Partners receive priority white-glove onboarding, direct access to our product engineering team during rollout, and locked-in early partner pricing for their first 5 branches.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="border-b border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-[-0.02em] text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Answers for franchise operators evaluating VyparFlow before launch.
          </p>
        </div>

        <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question} className="py-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm font-semibold text-slate-900 dark:text-white sm:text-base">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-400 ${
                      isOpen
                        ? "rotate-180 text-indigo-600 dark:text-indigo-400"
                        : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="animate-panel-reveal mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
