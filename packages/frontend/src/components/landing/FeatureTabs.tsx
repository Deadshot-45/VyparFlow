"use client";

import { useState } from "react";
import {
  ArrowLeftRight,
  Award,
  Calculator,
  CalendarClock,
  Fingerprint,
  MonitorSmartphone,
  Users,
  WifiOff,
  Zap,
} from "lucide-react";
import { Pos3DCard } from "@/components/motion/Pos3DCard";
import { PosStageTransition } from "@/components/motion/PosStageTransition";

type FeatureTabKey = "pos" | "hr";

const POS_FEATURES = [
  {
    icon: Zap,
    title: "Lightning-Fast Checkout",
    description:
      "Keyboard-first and touch-ready billing screens built for high-volume peak-hour queues.",
  },
  {
    icon: WifiOff,
    title: "Offline Queue Sync",
    description:
      "Keep ringing up orders when branch internet drops; transactions sync automatically on reconnect.",
  },
  {
    icon: ArrowLeftRight,
    title: "Inter-Branch Stock Transfers",
    description:
      "Move inventory between nearby franchise outlets with manager approvals and full audit trails.",
  },
  {
    icon: Award,
    title: "Unified Multi-Store Loyalty",
    description:
      "Customers earn and redeem loyalty points seamlessly across every branch in your franchise network.",
  },
];

const HR_FEATURES = [
  {
    icon: Fingerprint,
    title: "POS Register Clock-In",
    description:
      "Staff clock in via PIN or biometric verification right on the POS terminal before opening a shift.",
  },
  {
    icon: Users,
    title: "Multi-Branch Floating Rosters",
    description:
      "Schedule employees across multiple nearby outlets under a single unified staff profile.",
  },
  {
    icon: CalendarClock,
    title: "Real-Time Shift & Break Tracking",
    description:
      "Track scheduled vs. actual hours across every branch from one live attendance view.",
  },
  {
    icon: Calculator,
    title: "Automated Overtime & Commissions",
    description:
      "Calculate shift overtime, tips, and cashier sales commissions automatically for payroll export.",
  },
];

export function FeatureTabs() {
  const [activeTab, setActiveTab] = useState<FeatureTabKey>("pos");
  const items = activeTab === "pos" ? POS_FEATURES : HR_FEATURES;

  return (
    <section
      id="features"
      className="border-b border-slate-200 bg-slate-50/70 py-20 dark:border-slate-800 dark:bg-slate-900/40"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-[-0.02em] text-slate-900 dark:text-white">
              Two core engines, one unified terminal
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
              Switch between Point of Sale and Workforce Management to see how
              VyparFlow connects revenue directly to shift labor.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Platform modules"
            className="inline-flex rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "pos"}
              onClick={() => setActiveTab("pos")}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === "pos"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <MonitorSmartphone className="h-4 w-4" />
              Smart Franchise POS
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "hr"}
              onClick={() => setActiveTab("hr")}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === "hr"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <Users className="h-4 w-4" />
              Built-In Franchise HR
            </button>
          </div>
        </div>

        <PosStageTransition stageKey={activeTab}>
          <dl className="mt-10 grid gap-x-12 gap-y-8 border-t border-slate-200 pt-8 dark:border-slate-800 sm:grid-cols-2">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Pos3DCard key={item.title} maxTiltDeg={3} liftPx={4}>
                  <div className="rounded-xl p-2 transition-colors hover:bg-white/80 dark:hover:bg-slate-900/60">
                    <dt className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                      <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      {item.title}
                    </dt>
                    <dd className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.description}
                    </dd>
                  </div>
                </Pos3DCard>
              );
            })}
          </dl>
        </PosStageTransition>
      </div>
    </section>
  );
}
