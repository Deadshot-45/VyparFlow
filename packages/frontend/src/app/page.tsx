'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function HomePage() {
  const router = useRouter();
  const [slug, setSlug] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const normalized = slug.trim().toLowerCase();
    if (!/^[a-z0-9-]{2,50}$/.test(normalized)) {
      setError('Enter a valid workspace slug (2-50 lowercase letters, numbers, or hyphens).');
      return;
    }
    setError('');
    router.push(`/${normalized}/login`);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">VyaparFlow</h1>
          <p className="mt-2 text-sm text-slate-600">
            Enter your workspace slug to sign in, or create a new organization.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="tenant-slug" className="block text-sm font-medium text-slate-700">
              Workspace Slug
            </label>
            <div className="mt-1 flex rounded-lg shadow-sm">
              <span className="inline-flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-500">
                vyaparflow.app/
              </span>
              <input
                id="tenant-slug"
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="acme-corp"
                className="block w-full rounded-r-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
          >
            Continue to Workspace
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-6 text-center text-sm text-slate-600">
          New to VyaparFlow?{' '}
          <Link href="/acme/register" className="font-medium text-indigo-600 hover:text-indigo-500">
            Create an organization
          </Link>
        </div>
      </div>
    </main>
  );
}
