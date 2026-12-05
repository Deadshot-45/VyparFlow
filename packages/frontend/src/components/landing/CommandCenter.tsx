import { Building2, Check, ShieldCheck } from "lucide-react";
import { Pos3DCard } from "@/components/motion/Pos3DCard";

const HQ_BENEFITS = [
  "Push menu, catalog, and tax updates across 50+ branches in one click.",
  "Keep individual franchisee workspaces securely isolated while rolling up royalties and sales to HQ.",
  "Enforce consistent brand pricing and compliance without restricting local store agility.",
];

const BRANCH_NODES = [
  { name: "Franchisee A · North Region", workspace: "/north-ops" },
  { name: "Franchisee B · West Region", workspace: "/west-ops" },
  { name: "Franchisee C · South Region", workspace: "/south-ops" },
];

export function CommandCenter() {
  return (
    <section
      id="command-center"
      className="border-b border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
        <div className="lg:col-span-6">
          <h2 className="text-3xl font-bold tracking-[-0.02em] text-slate-900 dark:text-white sm:text-4xl">
            The Unified Command Center for Franchise HQ
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Multi-branch operators need central control without cross-franchise
            data leaks. VyparFlow separates every franchisee into an isolated
            tenant workspace while giving HQ real-time visibility across the
            entire network.
          </p>

          <ul className="mt-6 space-y-3">
            {HQ_BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <span className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {benefit}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Flat hierarchy table */}
        <div className="lg:col-span-6">
          <Pos3DCard maxTiltDeg={4} liftPx={6}>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center gap-2.5">
                <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Franchise HQ Master Template
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Global Catalog · Tax Rules · Royalty Roll-up
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400">
                Master
              </span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {BRANCH_NODES.map((node) => (
                <div
                  key={node.workspace}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {node.name}
                    </p>
                    <p className="mt-0.5 font-mono text-slate-500 dark:text-slate-400">
                      {node.workspace}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-medium text-blue-700 dark:text-blue-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Isolated Tenant DB Scope
                  </span>
                </div>
              ))}
            </div>
            </div>
          </Pos3DCard>
        </div>
      </div>
    </section>
  );
}
