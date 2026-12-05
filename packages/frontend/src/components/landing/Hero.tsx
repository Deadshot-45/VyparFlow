import {
  ArrowRight,
  Building2,
  Clock,
  CreditCard,
  MonitorSmartphone,
} from "lucide-react";
import { BookDemoButton } from "./DemoModal";

const SAMPLE_BRANCHES = [
  { name: "Indiranagar", register: "POS-01", sync: "Synced" },
  { name: "Koramangala", register: "POS-02", sync: "Synced" },
  { name: "Whitefield", register: "POS-01", sync: "Offline queue (2)" },
];

export function Hero() {
  return (
    <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
        <div className="lg:col-span-6">
          <h1 className="text-4xl font-bold tracking-[-0.025em] text-slate-900 dark:text-white sm:text-5xl">
            Run every franchise branch’s sales, inventory, and staff from one
            unified platform.
          </h1>

          <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            VyparFlow pairs multi-tenant Point of Sale with built-in HR—linking
            shift scheduling, terminal clock-ins, and automated payroll across
            every outlet. Currently onboarding Founding Franchise Partners.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <BookDemoButton className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-500">
              Book a Live Demo
              <ArrowRight className="h-4 w-4" />
            </BookDemoButton>
            <a
              href="#command-center"
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Explore Architecture
            </a>
          </div>
        </div>

        {/* Flat, hairline-structured HQ Master + POS Shift preview */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  HQ Master Console (Illustrative)
                </span>
              </div>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                /hq-console
              </span>
            </div>

            <div className="grid grid-cols-3 divide-x divide-slate-200 border-b border-slate-200 text-xs dark:divide-slate-800 dark:border-slate-800">
              <div className="p-3.5">
                <p className="text-slate-500 dark:text-slate-400">
                  Roll-up scope
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                  All branches
                </p>
              </div>
              <div className="p-3.5">
                <p className="text-slate-500 dark:text-slate-400">
                  Catalog updates
                </p>
                <p className="mt-1 font-semibold text-emerald-700 dark:text-emerald-400">
                  1-click push
                </p>
              </div>
              <div className="p-3.5">
                <p className="text-slate-500 dark:text-slate-400">
                  Data boundary
                </p>
                <p className="mt-1 font-semibold text-indigo-700 dark:text-indigo-400">
                  Tenant RLS
                </p>
              </div>
            </div>

            <table className="min-w-full divide-y divide-slate-200 text-left text-xs dark:divide-slate-800">
              <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Branch</th>
                  <th className="px-4 py-2.5 font-medium">Register</th>
                  <th className="px-4 py-2.5 text-right font-medium">
                    Sync state
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {SAMPLE_BRANCHES.map((branch) => (
                  <tr key={branch.name}>
                    <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                      {branch.name}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-slate-600 dark:text-slate-400">
                      {branch.register}
                    </td>
                    <td className="px-4 py-2.5 text-right text-emerald-700 dark:text-emerald-400">
                      {branch.sync}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-950/60">
              <span className="inline-flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100">
                <MonitorSmartphone className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                POS-01 · PIN Verified · Offline Queue Ready
              </span>
              <span className="inline-flex items-center gap-3 text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Shift Active
                </span>
                <span className="inline-flex items-center gap-1">
                  <CreditCard className="h-3.5 w-3.5" />
                  Billing Ready
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
