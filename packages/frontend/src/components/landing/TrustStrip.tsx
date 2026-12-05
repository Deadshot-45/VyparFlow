const READINESS_ITEMS = [
  {
    title: 'Multi-Tenant Data Isolation',
    description: 'Dedicated workspace per franchisee backed by row-level isolation.',
  },
  {
    title: 'Offline-First POS Sync',
    description: 'Zero billing downtime during peak-hour internet drops.',
  },
  {
    title: 'Role-Based Access Control',
    description: 'Scoped permissions for HQ, Branch Managers, and Cashiers.',
  },
  {
    title: 'Unified POS + HR Engine',
    description: 'Terminal clock-ins linked directly to shifts and payroll.',
  },
];

export function TrustStrip() {
  return (
    <section className="border-b border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
      <div className="mx-auto grid max-w-7xl divide-y divide-slate-200 px-4 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:divide-x lg:px-8 dark:divide-slate-800">
        {READINESS_ITEMS.map((item) => (
          <div key={item.title} className="py-6 sm:px-5 lg:first:pl-0 lg:last:pr-0">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {item.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
