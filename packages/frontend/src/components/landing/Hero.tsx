import { ArrowRight } from "lucide-react";
import { BookDemoButton } from "./DemoModal";
import { HeroOrbitalShowcase } from "./HeroOrbitalShowcase";

export function Hero() {
  return (
    <section className="overflow-hidden border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
        <div className="lg:col-span-6">
          <h1 className="text-4xl font-bold tracking-[-0.025em] text-slate-900 dark:text-white sm:text-5xl">
            Run every franchise branch’s sales, inventory, and staff from one
            unified platform.
          </h1>

          <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            VyparFlow is a multi-tenant Point of Sale and HR management platform
            for multi-branch franchises—linking offline-first billing, shift
            scheduling, terminal clock-ins, and automated payroll across every
            outlet. Currently onboarding Founding Franchise Partners.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <BookDemoButton className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500">
              Book a Live Demo
              <ArrowRight className="h-4 w-4" />
            </BookDemoButton>
            <a
              href="#command-center"
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Explore Architecture
            </a>
          </div>
        </div>

        {/* Center card with orbiting satellite cards */}
        <div className="lg:col-span-6">
          <HeroOrbitalShowcase />
        </div>
      </div>
    </section>
  );
}
