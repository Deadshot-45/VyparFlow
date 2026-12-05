'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Box } from 'lucide-react';

const Pos3DScene = dynamic(
  () => import('./Pos3DScene').then((mod) => mod.Pos3DScene),
  { ssr: false }
);

export function Pos3DStageToggle({ className = '' }: { className?: string }) {
  const shouldReduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(true);

  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Spatial 3D Stage
        </span>
        <button
          type="button"
          onClick={() => setEnabled((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Box className="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
          {enabled ? 'Hide 3D Canvas' : 'Show 3D Canvas'}
        </button>
      </div>

      {enabled && (
        <div className="mt-2 h-52 w-full overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white dark:border-slate-800 dark:from-slate-900 dark:to-slate-950">
          <Pos3DScene
            reducedMotion={Boolean(shouldReduceMotion)}
            className="h-full w-full"
          />
        </div>
      )}
    </div>
  );
}
