'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ProductDto } from '@vyaparflow/shared-types';
import {
  ArrowDownToLine,
  BarChart3,
  Bell,
  Boxes,
  History,
  LayoutGrid,
  LogOut,
  Package,
  Search,
  X,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/lib/auth-context';
import { useTenant } from '@/lib/tenant-context';

interface LowStockAlert {
  id: string;
  name: string;
  unit: string;
  currentStock: number;
  minStock: number;
}

export function TenantAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading: authLoading, apiClient, tenantSlug, logout } = useAuth();
  const tenant = useTenant();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ProductDto[]>([]);
  const [searching, setSearching] = useState(false);

  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState<LowStockAlert[]>([]);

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

  // Keyboard shortcut: Cmd+K / Ctrl+K opens search palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
        setNotifOpen(false);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Load live low-stock alerts for the notifications bell
  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;
    apiClient
      .get<LowStockAlert[]>('/inventory/low-stock')
      .then((res) => {
        if (active) setAlerts(res ?? []);
      })
      .catch(() => {
        // Silently ignore if backend unreachable
      });
    return () => {
      active = false;
    };
  }, [authLoading, user, apiClient]);

  // Live catalog search inside Command Palette
  useEffect(() => {
    if (!searchOpen || !searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    let active = true;
    setSearching(true);
    const timer = setTimeout(() => {
      apiClient
        .get<{ items: ProductDto[] }>(
          `/catalog?q=${encodeURIComponent(searchQuery.trim())}&limit=5`
        )
        .then((res) => {
          if (active) setSearchResults(res.items ?? []);
        })
        .catch(() => {
          if (active) setSearchResults([]);
        })
        .finally(() => {
          if (active) setSearching(false);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchOpen, searchQuery, apiClient]);

  const filteredRoutes = navItems.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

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
          <header className="relative flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-4 dark:border-slate-800/80 dark:bg-[#0D1512] sm:px-6">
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
              {/* Working Search Trigger */}
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(true);
                  setNotifOpen(false);
                }}
                aria-label="Search workspace (Ctrl+K)"
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Search</span>
                <kbd className="hidden rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-300 sm:inline">
                  ⌘K
                </kbd>
              </button>

              {/* Working Reports Link */}
              <Link
                href={`/${tenantSlug}/dashboard`}
                aria-label="Reports & Overview"
                title="Reports & Overview"
                className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                  pathname === `/${tenantSlug}/dashboard`
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <BarChart3 className="h-4 w-4" />
              </Link>

              {/* Working Notifications Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setSearchOpen(false);
                  }}
                  aria-label="Notifications"
                  aria-expanded={notifOpen}
                  className="relative flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Bell className="h-4 w-4" />
                  {alerts.length > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                      {alerts.length}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="animate-panel-reveal absolute right-0 top-11 z-50 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-[#0D1512]">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-800">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        Low-Stock Alerts ({alerts.length})
                      </p>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-slate-400 hover:text-slate-600"
                      >
                        ✕
                      </button>
                    </div>

                    {alerts.length === 0 ? (
                      <p className="py-4 text-xs text-slate-500">
                        All products are adequately stocked.
                      </p>
                    ) : (
                      <ul className="mt-2 max-h-56 space-y-2 overflow-y-auto">
                        {alerts.map((a) => (
                          <li
                            key={a.id}
                            className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-900"
                          >
                            <span className="truncate font-medium text-slate-900 dark:text-white">
                              {a.name}
                            </span>
                            <span className="ml-2 shrink-0 font-semibold text-amber-600 dark:text-amber-400">
                              {a.currentStock}/{a.minStock} {a.unit}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-3 flex justify-between border-t border-slate-200 pt-2.5 text-xs dark:border-slate-800">
                      <Link
                        href={`/${tenantSlug}/inventory`}
                        onClick={() => setNotifOpen(false)}
                        className="font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                      >
                        View Inventory
                      </Link>
                      <Link
                        href={`/${tenantSlug}/inventory/inbound`}
                        onClick={() => setNotifOpen(false)}
                        className="font-medium text-slate-600 hover:underline dark:text-slate-300"
                      >
                        Receive Stock
                      </Link>
                    </div>
                  </div>
                )}
              </div>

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

      {/* Command Palette / Quick Search Modal */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick search"
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-4 pt-20 backdrop-blur-sm"
        >
          <div className="animate-panel-reveal w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0D1512]">
            <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pages, products, or SKUs..."
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-3 text-xs">
              <p className="px-2 py-1 font-semibold uppercase tracking-wider text-slate-400">
                Pages
              </p>
              <div className="mt-1 space-y-1">
                {filteredRoutes.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        router.push(item.href);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Icon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {searchQuery.trim() && (
                <div className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <p className="px-2 py-1 font-semibold uppercase tracking-wider text-slate-400">
                    Catalog Matches {searching ? '...' : ''}
                  </p>
                  {searchResults.length === 0 && !searching ? (
                    <p className="px-3 py-2 text-slate-500">No matching items.</p>
                  ) : (
                    <div className="mt-1 space-y-1">
                      {searchResults.map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchQuery('');
                            router.push(`/${tenantSlug}/catalog`);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <span className="font-medium text-slate-900 dark:text-white">
                            {prod.name}
                          </span>
                          <span className="font-mono text-slate-500">
                            {prod.sku || prod.type}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
}
