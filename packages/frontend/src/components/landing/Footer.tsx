import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="text-base font-bold text-slate-900 dark:text-white">
              VyparFlow
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Multi-tenant Point of Sale & HR platform for multi-branch
              franchises.
            </p>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              Early access:{" "}
              <a
                href="mailto:founders@VyparFlow.io"
                className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                founders@VyparFlow.io
              </a>
            </p>
          </div>

          <nav className="flex flex-wrap gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
            <a
              href="#command-center"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Command Center
            </a>
            <a
              href="#features"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Features
            </a>
            <a
              href="#roles"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Roles
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              How It Works
            </a>
            <a
              href="#faq"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              FAQ
            </a>
            <Link
              href="/acme-corp/login"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Workspace Login
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center">
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            Built with tenant-scoped Row-Level Security & httpOnly JWT rotation.
          </p>
          <p>© {new Date().getFullYear()} VyparFlow. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
