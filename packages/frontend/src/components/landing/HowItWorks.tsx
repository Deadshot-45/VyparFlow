import { PosStaggerGroup, PosStaggerItem } from "@/components/motion/PosStageTransition";

const STEPS = [
  {
    title: 'Spin up an isolated tenant workspace',
    description:
      'Provision a dedicated franchisee or branch workspace from your HQ master template—complete with catalog, tax rules, and permissions.',
  },
  {
    title: 'Assign staff roles & link POS terminals',
    description:
      'Invite branch managers and cashiers, assign shift schedules, and pair local POS registers remotely in minutes.',
  },
  {
    title: 'Go live & monitor from HQ',
    description:
      'Start billing immediately—even offline—while HQ tracks real-time branch sales, stock transfers, and shift attendance.',
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-b border-slate-200 bg-slate-50/70 py-20 dark:border-slate-800 dark:bg-slate-900/40"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-[-0.02em] text-slate-900 dark:text-white">
            Launch a new franchise branch in 3 steps
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Standardize every new outlet opening with repeatable templates instead of
            manual setup.
          </p>
        </div>

        <PosStaggerGroup className="mt-12 grid gap-8 md:grid-cols-3">
          {STEPS.map((step, idx) => (
            <PosStaggerItem
              key={step.title}
              className="border-t border-slate-300 pt-5 dark:border-slate-700"
            >
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Step {idx + 1}
              </p>
              <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {step.description}
              </p>
            </PosStaggerItem>
          ))}
        </PosStaggerGroup>
      </div>
    </section>
  );
}
