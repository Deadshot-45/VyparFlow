'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  CreateUserSchema,
  UserRole,
  type PublicUser,
} from '@vyaparflow/shared-types';
import { useAuth } from '@/lib/auth-context';
import { useTenant } from '@/lib/tenant-context';
import { useToast } from '@/lib/toast-context';
import { ApiClientError } from '@/lib/api-client';
import { Pos3DCard } from '@/components/motion/Pos3DCard';

interface PaginatedUsers {
  items: PublicUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const ROLE_OPTIONS: UserRole[] = [
  UserRole.OWNER,
  UserRole.ADMIN,
  UserRole.MEMBER,
  UserRole.VIEWER,
];

export default function TenantDashboardPage() {
  const { user, apiClient, tenantSlug } = useAuth();
  const tenant = useTenant();
  const toast = useToast();

  const [users, setUsers] = useState<PublicUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState('');

  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteFirstName, setInviteFirstName] = useState('');
  const [inviteLastName, setInviteLastName] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>(UserRole.MEMBER);
  const [submitting, setSubmitting] = useState(false);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const canManageUsers = user?.role === 'OWNER' || user?.role === 'ADMIN';

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    setError('');
    try {
      const data = await apiClient.get<PaginatedUsers>('/users');
      setUsers(data.items ?? []);
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load workspace members';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoadingUsers(false);
    }
  }, [apiClient, toast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Welcome back{user ? `, ${user.firstName}` : ''}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Managing workspace <span className="font-medium">{tenant.name}</span> ({tenantSlug})
          </p>
        </div>

        {canManageUsers && (
          <button
            type="button"
            onClick={() => setShowInvite((v) => !v)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
          >
            {showInvite ? 'Cancel' : 'Add Member'}
          </button>
        )}
      </div>

      {showInvite && canManageUsers && (
        <form
          onSubmit={handleInvite}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-base font-semibold text-slate-900">Add Workspace Member</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              value={inviteFirstName}
              onChange={(e) => setInviteFirstName(e.target.value)}
              placeholder="First name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <input
              type="text"
              required
              value={inviteLastName}
              onChange={(e) => setInviteLastName(e.target.value)}
              placeholder="Last name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="member@company.com"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as UserRole)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {ROLE_OPTIONS.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
            >
              {submitting ? 'Adding...' : 'Create Member'}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Pos3DCard maxTiltDeg={3} liftPx={4}>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Workspace Status
            </p>
            <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
              {tenant.status}
            </p>
          </div>
        </Pos3DCard>
        <Pos3DCard maxTiltDeg={3} liftPx={4}>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Your Role
            </p>
            <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
              {user?.role ?? '—'}
            </p>
          </div>
        </Pos3DCard>
        <Pos3DCard maxTiltDeg={3} liftPx={4}>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Team Members
            </p>
            <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
              {loadingUsers ? '—' : users.length}
            </p>
          </div>
        </Pos3DCard>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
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
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-xs font-medium uppercase text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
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
                    <td className="px-6 py-3 text-slate-600 dark:text-slate-400">{member.email}</td>
                    <td className="px-6 py-3 text-slate-600 dark:text-slate-400">
                      {canManageUsers && member.id !== user?.id ? (
                        <select
                          aria-label={`Role for ${member.email}`}
                          value={member.role}
                          disabled={busyUserId === member.id}
                          onChange={(e) =>
                            handleRoleChange(member.id, e.target.value as UserRole)
                          }
                          className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        >
                          {ROLE_OPTIONS.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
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
