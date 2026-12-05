import { PosStaggerGroup, PosStaggerItem } from "@/components/motion/PosStageTransition";

const ROLES = [
  {
    role: 'Franchise HQ',
    subtitle: 'Executive & Brand Operations',
    capabilities: [
      'Brand-wide pricing & catalog control',
      'Automated royalty roll-ups across branches',
      'Cross-branch sales & labor analytics',
    ],
  },
  {
    role: 'Branch Managers',
    subtitle: 'Local Store Leadership',
    capabilities: [
      'Local inventory & stock transfer approvals',
      'Weekly shift scheduling & roster coverage',
      'End-of-day cash drawer reconciliation',
    ],
  },
  {
    role: 'Cashiers & Staff',
    subtitle: 'Frontline Terminal Team',
    capabilities: [
      'Fast, distraction-free billing mode',
      'Personal shift schedules & PIN clock-ins',
      'Live tip & commission tracking per shift',
    ],
  },
];

export function RoleCards() {
  return (
    <section
      id="roles"
      className="border-b border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-[-0.02em] text-slate-900 dark:text-white">
            Purpose-built permissions for every role
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Every team member sees only the tools, branches, and financial data their
            role requires.
          </p>
        </div>

        <PosStaggerGroup className="mt-12 grid divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800 md:grid-cols-3 md:divide-x md:divide-y-0">
          {ROLES.map((item) => (
            <PosStaggerItem key={item.role} className="py-6 md:px-6 md:first:pl-0 md:last:pr-0">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {item.role}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-blue-600 dark:text-blue-400">
                {item.subtitle}
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                {item.capabilities.map((cap) => (
                  <li key={cap}>{cap}</li>
                ))}
              </ul>
            </PosStaggerItem>
          ))}
        </PosStaggerGroup>
      </div>
    </section>
  );
}
