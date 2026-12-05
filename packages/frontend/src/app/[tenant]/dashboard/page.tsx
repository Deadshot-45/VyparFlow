'use client';

import { useEffect, useState } from 'react';
import type { PublicUser } from '@vyaparflow/shared-types';
import { useAuth } from '@/lib/auth-context';
import { useTenant } from '@/lib/tenant-context';
import { ApiClientError } from '@/lib/api-client';

interface PaginatedUsers {
  items: PublicUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function TenantDashboardPage() {
  const { user, apiClient, tenantSlug } = useAuth();
  const tenant = useTenant();
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadUsers() {
      try {
        const data = await apiClient.get<PaginatedUsers>('/users');
        if (active) {
          setUsers(data.items ?? []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : 'Failed to load workspace members'
          );
        }
      } finally {
        if (active) {
          setLoadingUsers(false);
        }
      }
    }

    loadUsers();

    return () => {
      active = false;
    };
  }, [apiClient]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back{user ? `, ${user.firstName}` : ''}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Managing workspace <span className="font-medium">{tenant.name}</span> ({tenantSlug})
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Workspace Status
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {tenant.status}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Your Role
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {user?.role ?? '—'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Team Members
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {loadingUsers ? '—' : users.length}
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Workspace Members
          </h2>
        </div>

        {error && (
          <div className="m-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loadingUsers ? (
          <div className="p-6 text-sm text-slate-500">Loading members...</div>
        ) : users.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">No members found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.map((member) => (
                  <tr key={member.id}>
                    <td className="px-6 py-3 font-medium text-slate-900">
                      {member.firstName} {member.lastName}
                    </td>
                    <td className="px-6 py-3 text-slate-600">{member.email}</td>
                    <td className="px-6 py-3 text-slate-600">{member.role}</td>
                    <td className="px-6 py-3">
                      <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        {member.status}
                      </span>
                    </td>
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
