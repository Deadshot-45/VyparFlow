import { ArrowRight } from 'lucide-react';
import { BookDemoButton } from './DemoModal';

export function ClosingCta() {
  return (
    <section className="bg-white py-20 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-[-0.02em] text-slate-900 dark:text-white">
            Join the Founding Franchise Partner Program
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Get priority white-glove onboarding and locked-in early partner pricing for
            your first 5 franchise branches.
          </p>
        </div>

        <BookDemoButton className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-500">
          Book a Live Demo
          <ArrowRight className="h-4 w-4" />
        </BookDemoButton>
      </div>
    </section>
  );
}
