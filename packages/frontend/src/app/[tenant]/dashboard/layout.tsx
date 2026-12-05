'use client';

import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/lib/auth-context';
import { useTenant } from '@/lib/tenant-context';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, tenantSlug, logout } = useAuth();
  const tenant = useTenant();

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 md:flex-row">
        <aside className="w-full border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:w-64 md:border-b-0 md:border-r">
          <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6 dark:border-slate-800">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">VyaparFlow</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tenant.status === 'NOT_FOUND' ? tenantSlug : tenant.name}
              </p>
            </div>
          </div>

          <nav className="space-y-1 p-4">
            <Link
              href={`/${tenantSlug}/dashboard`}
              className="block rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
            >
              Overview
            </Link>
          </nav>
        </aside>

        <div className="flex flex-1 flex-col">
          <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Tenant:{' '}
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {tenantSlug}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              {user && (
                <div className="text-right text-xs">
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">{user.role}</p>
                </div>
              )}
              <button
                type="button"
                onClick={logout}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Sign out
              </button>
            </div>
          </header>

          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
