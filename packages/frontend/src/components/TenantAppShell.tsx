'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowDownToLine,
  BarChart3,
  Bell,
  History,
  LayoutGrid,
  LogOut,
  Package,
  Search,
  Boxes,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/lib/auth-context';
import { useTenant } from '@/lib/tenant-context';

export function TenantAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, tenantSlug, logout } = useAuth();
  const tenant = useTenant();

  const initials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
    : 'VF';

  const navItems = [
    { href: `/${tenantSlug}/dashboard`, label: 'Overview', icon: LayoutGrid },
    { href: `/${tenantSlug}/catalog`, label: 'Catalog', icon: Package },
    { href: `/${tenantSlug}/inventory`, label: 'Inventory', icon: Boxes },
    {
      href: `/${tenantSlug}/inventory/inbound`,
      label: 'Inbound Stock',
      icon: ArrowDownToLine,
    },
    { href: `/${tenantSlug}/inventory/ledger`, label: 'Stock Ledger', icon: History },
  ];

  const topTabs = [
    { href: `/${tenantSlug}/dashboard`, label: 'Overview' },
    { href: `/${tenantSlug}/catalog`, label: 'Catalog' },
    { href: `/${tenantSlug}/inventory`, label: 'Inventory' },
    { href: `/${tenantSlug}/inventory/ledger`, label: 'Ledger' },
  ];

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090F0D] dark:text-slate-100">
        <aside className="hidden w-16 shrink-0 flex-col items-center justify-between border-r border-slate-200/80 bg-white py-4 dark:border-slate-800/80 dark:bg-[#0D1512] md:flex">
          <div className="flex flex-col items-center gap-4">
            <Link
              href={`/${tenantSlug}/dashboard`}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-sm font-bold text-white shadow-sm"
              title={tenant.status === 'NOT_FOUND' ? tenantSlug : tenant.name}
            >
              {tenantSlug.slice(0, 2).toUpperCase()}
            </Link>

            <div className="my-1">
              <ThemeToggle />
            </div>

            <nav aria-label="Workspace navigation" className="flex flex-col items-center gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    aria-label={item.label}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </Link>
                );
              })}
            </nav>
          </div>

          <button
            type="button"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-4 dark:border-slate-800/80 dark:bg-[#0D1512] sm:px-6">
            <div className="flex items-center gap-4">
              <div className="md:hidden">
                <ThemeToggle />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {tenant.status === 'NOT_FOUND' ? tenantSlug : tenant.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  /{tenantSlug}
                </p>
              </div>

              <nav className="ml-4 hidden items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-900/70 lg:flex">
                {topTabs.map((tab) => {
                  const isActive = pathname === tab.href;
                  return (
                    <Link
                      key={tab.href}
                      href={tab.href}
                      className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400 sm:flex">
                <Search className="h-3.5 w-3.5" />
                <span>Search</span>
                <kbd className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-300">
                  ⌘K
                </kbd>
              </div>

              <button
                type="button"
                aria-label="Reports"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <BarChart3 className="h-4 w-4" />
              </button>

              <button
                type="button"
                aria-label="Notifications"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Bell className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 dark:border-slate-800 dark:bg-slate-900/70">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                  {initials}
                </span>
                {user && (
                  <div className="hidden text-left text-xs sm:block">
                    <p className="font-semibold leading-tight text-slate-900 dark:text-white">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-[10px] leading-tight text-slate-500 dark:text-slate-400">
                      {user.role}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
              >
                Sign out
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
