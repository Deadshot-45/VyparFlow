'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  CreateUserSchema,
  MovementType,
  UserRole,
  type ProductDto,
  type PublicUser,
  type StockMovementDto,
} from '@vyaparflow/shared-types';
import { Download, Plus, X } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useTenant } from '@/lib/tenant-context';
import { useToast } from '@/lib/toast-context';
import { ApiClientError } from '@/lib/api-client';
import { Pos3DCard } from '@/components/motion/Pos3DCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface PaginatedUsers {
  items: PublicUser[];
  total: number;
}

interface PaginatedCatalog {
  items: ProductDto[];
}

interface PaginatedMovements {
  items: StockMovementDto[];
}

interface LowStockItem {
  id: string;
  name: string;
  currentStock: number;
  minStock: number;
}

const ROLE_OPTIONS: UserRole[] = [
  UserRole.OWNER,
  UserRole.ADMIN,
  UserRole.MEMBER,
  UserRole.VIEWER,
];

const RANGE_OPTIONS = ['30 days', '90 days', 'This year'] as const;
type RangeOption = (typeof RANGE_OPTIONS)[number];

const MOVEMENT_FILTERS = ['ALL', MovementType.INBOUND, MovementType.OUTBOUND, MovementType.ADJUSTMENT] as const;
type MovementFilter = (typeof MOVEMENT_FILTERS)[number];

function getRangeCutoff(range: RangeOption): Date {
  const now = new Date();
  if (range === '30 days') {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }
  if (range === '90 days') {
    return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  }
  return new Date(now.getFullYear(), 0, 1);
}

function buildSmoothPath(
  values: number[],
  width: number,
  height: number,
  maxVal: number
): string {
  if (values.length === 0) return '';
  if (values.length === 1) {
    const y = height - (values[0] / Math.max(maxVal, 1)) * (height - 20) - 10;
    return `M 0 ${y} L ${width} ${y}`;
  }
  const stepX = width / (values.length - 1);
  const points = values.map((v, i) => ({
    x: i * stepX,
    y: height - (v / Math.max(maxVal, 1)) * (height - 20) - 10,
  }));

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cx = (prev.x + curr.x) / 2;
    d += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
  }
  return d;
}

export default function TenantDashboardPage() {
  const { user, isLoading: authLoading, apiClient, tenantSlug } = useAuth();
  const tenant = useTenant();
  const toast = useToast();

  const [users, setUsers] = useState<PublicUser[]>([]);
  const [catalog, setCatalog] = useState<ProductDto[]>([]);
  const [movements, setMovements] = useState<StockMovementDto[]>([]);
  const [lowStock, setLowStock] = useState<LowStockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [range, setRange] = useState<RangeOption>('30 days');
  const [movementFilter, setMovementFilter] = useState<MovementFilter>('ALL');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteFirstName, setInviteFirstName] = useState('');
  const [inviteLastName, setInviteLastName] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>(UserRole.MEMBER);
  const [submitting, setSubmitting] = useState(false);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const canManageUsers = user?.role === 'OWNER' || user?.role === 'ADMIN';

  const loadDashboardData = useCallback(async () => {
    setLoading(true);/*  */
    setError('');
    try {
      const [usersRes, catalogRes, movementsRes, lowStockRes] = await Promise.all([
        apiClient.get<PaginatedUsers>('/users'),
        apiClient.get<PaginatedCatalog>('/catalog?limit=100'),
        apiClient.get<PaginatedMovements>('/inventory/movements?limit=100'),
        apiClient.get<LowStockItem[]>('/inventory/low-stock'),
      ]);

      setUsers(usersRes.items ?? []);
      setCatalog(catalogRes.items ?? []);
      setMovements(movementsRes.items ?? []);
      setLowStock(lowStockRes ?? []);
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load workspace dashboard data';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [apiClient, toast]);

  useEffect(() => {
    if (!authLoading) {
      loadDashboardData();
    }
  }, [authLoading, loadDashboardData]);

  useEffect(() => {
    if (!showInvite) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowInvite(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showInvite]);

  // Real KPIs computed from API responses
  const metrics = useMemo(() => {
    const products = catalog.filter((item) => item.type === 'PRODUCT');
    const services = catalog.filter((item) => item.type === 'SERVICE');

    const stockCostValue = products.reduce(
      (sum, item) => sum + item.currentStock * item.buyPrice,
      0
    );
    const stockRetailValue = products.reduce(
      (sum, item) => sum + item.currentStock * item.sellPrice,
      0
    );
    const totalUnits = products.reduce((sum, item) => sum + item.currentStock, 0);

    const cutoff = getRangeCutoff(range);
    const inRangeMovements = movements.filter(
      (m) => new Date(m.createdAt) >= cutoff
    );

    return {
      productCount: products.length,
      serviceCount: services.length,
      stockCostValue,
      stockRetailValue,
      totalUnits,
      movementsCount: inRangeMovements.length,
      lowStockCount: lowStock.length,
      teamCount: users.length,
    };
  }, [catalog, movements, lowStock, users, range]);

  // Real chart series grouped by day from StockMovement API
  const chartData = useMemo(() => {
    const cutoff = getRangeCutoff(range);
    const filtered = movements.filter((m) => {
      const inRange = new Date(m.createdAt) >= cutoff;
      const matchesType = movementFilter === 'ALL' || m.type === movementFilter;
      return inRange && matchesType;
    });

    const dayTotals = new Map<string, number>();
    for (const m of filtered) {
      const dayKey = new Date(m.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      dayTotals.set(dayKey, (dayTotals.get(dayKey) ?? 0) + Math.abs(m.quantity));
    }

    const entries = Array.from(dayTotals.entries()).reverse();
    return {
      labels: entries.map(([label]) => label),
      values: entries.map(([, val]) => val),
    };
  }, [movements, range, movementFilter]);

  // Real category valuation breakdown from Catalog API
  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, { items: number; units: number; value: number }>();

    for (const item of catalog) {
      const key = item.category?.name ?? 'Uncategorized';
      const current = map.get(key) ?? { items: 0, units: 0, value: 0 };
      current.items += 1;
      if (item.type === 'PRODUCT') {
        current.units += item.currentStock;
        current.value += item.currentStock * item.buyPrice;
      }
      map.set(key, current);
    }

    const list = Array.from(map.entries())
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.value - a.value || b.items - a.items)
      .slice(0, 5);

    const maxVal = Math.max(...list.map((c) => c.value), 1);
    return list.map((c) => ({
      ...c,
      pct: Math.max(Math.round((c.value / maxVal) * 100), c.items > 0 ? 8 : 0),
    }));
  }, [catalog]);

  const chartWidth = 640;
  const chartHeight = 200;
  const maxChartVal = Math.max(...chartData.values, 1);

  const mainPath = useMemo(
    () => buildSmoothPath(chartData.values, chartWidth, chartHeight, maxChartVal),
    [chartData.values, maxChartVal]
  );
  const areaPath = useMemo(
    () =>
      mainPath ? `${mainPath} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z` : '',
    [mainPath]
  );

  const handleExportCsv = () => {
    const rows = [
      ['Name', 'SKU', 'Type', 'Stock', 'Buy Price', 'Sell Price'],
      ...catalog.map((p) => [
        p.name,
        p.sku ?? '',
        p.type,
        String(p.currentStock),
        String(p.buyPrice),
        String(p.sellPrice),
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tenantSlug}-inventory-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported live catalog & inventory CSV');
  };

  const handleInvite = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = CreateUserSchema.safeParse({
      email: inviteEmail,
      firstName: inviteFirstName,
      lastName: inviteLastName,
      role: inviteRole,
      sendInvitation: true,
    });

    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message || 'Please check member details.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiClient.post<PublicUser>('/users', parsed.data);
      setUsers((prev) => [created, ...prev]);
      setInviteEmail('');
      setInviteFirstName('');
      setInviteLastName('');
      setInviteRole(UserRole.MEMBER);
      setShowInvite(false);
      toast.success(`Added ${created.firstName} ${created.lastName} to workspace`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Failed to invite member'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (memberId: string, role: UserRole) => {
    setBusyUserId(memberId);
    try {
      const updated = await apiClient.post<PublicUser>(`/users/${memberId}/role`, {
        role,
      });
      setUsers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, role: updated.role } : m))
      );
      toast.success(`Updated role to ${updated.role}`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Failed to update role'
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDeleteUser = async (member: PublicUser) => {
    setBusyUserId(member.id);
    try {
      await apiClient.delete(`/users/${member.id}`);
      setUsers((prev) => prev.filter((m) => m.id !== member.id));
      toast.success(`Removed ${member.firstName} ${member.lastName}`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Failed to remove member'
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const kpiCards = [
    {
      label: 'Stock cost value',
      value: loading ? '—' : metrics.stockCostValue.toLocaleString(undefined, { maximumFractionDigits: 2 }),
      badge: `${metrics.totalUnits} units`,
    },
    {
      label: 'Retail stock value',
      value: loading ? '—' : metrics.stockRetailValue.toLocaleString(undefined, { maximumFractionDigits: 2 }),
      badge: `${metrics.productCount} products`,
    },
    {
      label: 'Catalog items',
      value: loading ? '—' : String(metrics.productCount + metrics.serviceCount),
      badge: `${metrics.serviceCount} services`,
    },
    {
      label: `Movements (${range})`,
      value: loading ? '—' : String(metrics.movementsCount),
      badge: 'Ledger',
    },
    {
      label: 'Low stock alerts',
      value: loading ? '—' : String(metrics.lowStockCount),
      badge: `${metrics.teamCount} team`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Workspace · {tenant.name} ({tenantSlug})
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Reports & Operations
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#0D1512]">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setRange(opt)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  range === opt
                    ? 'bg-slate-900 text-white dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-500"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>

          {canManageUsers && (
            <button
              type="button"
              onClick={() => setShowInvite(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0D1512] dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Member
            </button>
          )}
        </div>
      </div>

      {/* Live KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpiCards.map((kpi) => (
          <Pos3DCard key={kpi.label} maxTiltDeg={3} liftPx={4}>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800/80 dark:bg-[#0D1512]">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {kpi.label}
              </p>
              <p className="mt-2 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {kpi.value}
              </p>
              <div className="mt-2">
                <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                  {kpi.badge}
                </span>
              </div>
            </div>
          </Pos3DCard>
        ))}
      </div>

      {/* Live Stock Movement Chart + Category Valuation Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800/80 dark:bg-[#0D1512] lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Stock movement volume
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Units moved over {range.toLowerCase()} from live stock ledger
              </p>
            </div>

            <div className="flex flex-wrap gap-1">
              {MOVEMENT_FILTERS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setMovementFilter(opt)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    movementFilter === opt
                      ? 'bg-slate-900 text-white dark:bg-emerald-600'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800/70 dark:text-slate-300'
                  }`}
                >
                  {opt === 'ALL' ? 'All types' : opt}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-xs text-slate-500">
              Loading stock movements...
            </div>
          ) : chartData.values.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500">
              No stock movements recorded in {range.toLowerCase()} for this filter.
            </div>
          ) : (
            <div className="relative mt-6">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="h-56 w-full overflow-visible"
                onMouseLeave={() => setHoverIdx(null)}
              >
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {[0.25, 0.5, 0.75].map((ratio) => (
                  <line
                    key={ratio}
                    x1={0}
                    y1={chartHeight * ratio}
                    x2={chartWidth}
                    y2={chartHeight * ratio}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800"
                    strokeDasharray="3 3"
                  />
                ))}

                <path d={areaPath} fill="url(#revFill)" />
                <path
                  d={mainPath}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {chartData.values.map((val, idx) => {
                  const x =
                    chartData.values.length === 1
                      ? chartWidth / 2
                      : (idx * chartWidth) / (chartData.values.length - 1);
                  const y =
                    chartHeight -
                    (val / Math.max(maxChartVal, 1)) * (chartHeight - 20) -
                    10;
                  const isHovered = hoverIdx === idx;
                  return (
                    <g key={chartData.labels[idx]}>
                      <circle
                        cx={x}
                        cy={y}
                        r={isHovered ? 5 : 3.5}
                        fill="#10B981"
                      />
                      <rect
                        x={x - 20}
                        y={0}
                        width={40}
                        height={chartHeight}
                        fill="transparent"
                        onMouseEnter={() => setHoverIdx(idx)}
                      />
                    </g>
                  );
                })}
              </svg>

              {hoverIdx !== null && chartData.labels[hoverIdx] && (
                <div className="pointer-events-none absolute right-4 top-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900/95">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {chartData.labels[hoverIdx]}
                  </p>
                  <p className="mt-0.5 text-emerald-600 dark:text-emerald-400">
                    Units moved: {chartData.values[hoverIdx]}
                  </p>
                </div>
              )}

              <div className="mt-2 flex justify-between text-[11px] text-slate-400">
                {chartData.labels.map((label) => (
                  <span key={label}>{label}</span>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800/80 dark:bg-[#0D1512] lg:col-span-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Inventory by category
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Live stock valuation across categories
          </p>

          {loading ? (
            <div className="py-10 text-xs text-slate-500">Loading categories...</div>
          ) : categoryBreakdown.length === 0 ? (
            <div className="py-10 text-xs text-slate-500">No catalog items yet.</div>
          ) : (
            <ul className="mt-5 space-y-4">
              {categoryBreakdown.map((cat, idx) => (
                <li key={cat.name}>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                          idx === 0
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {cat.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {cat.items} items · {cat.units} units
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                      {cat.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      style={{ width: `${cat.pct}%` }}
                      className="h-full rounded-full bg-emerald-500"
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {showInvite && canManageUsers && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-member-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <div className="animate-panel-reveal relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#0D1512]">
            <button
              type="button"
              onClick={() => setShowInvite(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>

            <h2
              id="add-member-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Add Workspace Member
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Invite a teammate to {tenant.name}
            </p>

            <form onSubmit={handleInvite} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    First name
                  </label>
                  <input
                    type="text"
                    required
                    value={inviteFirstName}
                    onChange={(e) => setInviteFirstName(e.target.value)}
                    placeholder="First name"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Last name
                  </label>
                  <input
                    type="text"
                    required
                    value={inviteLastName}
                    onChange={(e) => setInviteLastName(e.target.value)}
                    placeholder="Last name"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Work email
                </label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="member@company.com"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Role
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as UserRole)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInvite(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
                >
                  {submitting ? 'Adding...' : 'Create Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Workspace Members Table */}
      <section className="rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800/80 dark:bg-[#0D1512]">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Workspace Members
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your role: {user?.role ?? '—'} · Status: {tenant.status}
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {loading ? '—' : `${users.length} total`}
          </span>
        </div>

        {error && (
          <div className="m-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="p-6 text-sm text-slate-500">Loading members...</div>
        ) : users.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">No members found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-xs font-medium uppercase text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Status</th>
                  {canManageUsers && <th className="px-6 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {users.map((member) => (
                  <tr key={member.id}>
                    <td className="px-6 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {member.firstName} {member.lastName}
                    </td>
                    <td className="px-6 py-3 text-slate-600 dark:text-slate-400">
                      {member.email}
                    </td>
                    <td className="px-6 py-3 text-slate-600 dark:text-slate-400">
                      {canManageUsers && member.id !== user?.id ? (
                        <Select
                          value={member.role}
                          disabled={busyUserId === member.id}
                          onValueChange={(value) =>
                            handleRoleChange(member.id, value as UserRole)
                          }
                        >
                          <SelectTrigger
                            aria-label={`Role for ${member.email}`}
                            className="h-8 w-28 text-xs"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ROLE_OPTIONS.map((role) => (
                              <SelectItem key={role} value={role}>
                                {role}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        member.role
                      )}
                    </td>
                    <td className="px-6 py-3">
                      <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        {member.status}
                      </span>
                    </td>
                    {canManageUsers && (
                      <td className="px-6 py-3 text-right">
                        {member.id !== user?.id && (
                          <button
                            type="button"
                            disabled={busyUserId === member.id}
                            onClick={() => handleDeleteUser(member)}
                            className="text-xs font-medium text-red-600 hover:text-red-500 disabled:opacity-50"
                          >
                            Remove
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
