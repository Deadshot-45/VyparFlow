"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeftRight,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  KeyRound,
  MonitorSmartphone,
  ShieldCheck,
  WifiOff,
} from "lucide-react";
import { Pos3DCard } from "@/components/motion/Pos3DCard";

interface OrbitCardItem {
  id: string;
  title: string;
  line1: string;
  status: string;
  icon: React.ComponentType<{ className?: string }>;
  angleDeg: number;
}

const ORBIT_CARDS: OrbitCardItem[] = [
  {
    id: "catalog",
    title: "HQ Catalog",
    line1: "50+ branches",
    status: "1-click push",
    icon: Building2,
    angleDeg: -90,
  },
  {
    id: "terminal-login",
    title: "Terminal Login",
    line1: "POS-01 · Cashier",
    status: "PIN verified",
    icon: KeyRound,
    angleDeg: -30,
  },
  {
    id: "attendance",
    title: "Attendance",
    line1: "Register clock-in",
    status: "Shift active",
    icon: Clock,
    angleDeg: 30,
  },
  {
    id: "payroll",
    title: "Shift Payroll",
    line1: "Overtime & tips",
    status: "Auto-synced",
    icon: CreditCard,
    angleDeg: 90,
  },
  {
    id: "offline-sync",
    title: "Offline Queue",
    line1: "Local bills saved",
    status: "Zero downtime",
    icon: WifiOff,
    angleDeg: 150,
  },
  {
    id: "stock",
    title: "Stock Transfer",
    line1: "Branch to branch",
    status: "Approved",
    icon: ArrowLeftRight,
    angleDeg: 210,
  },
];

const ORBIT_DURATION_SEC = 42;
const ORBIT_RADIUS_PX = 215;

export function HeroOrbitalShowcase() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative mx-auto flex w-full max-w-[540px] flex-col items-center justify-center sm:h-[500px]">
      {/* Subtle concentric orbit rings (visible on sm+) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden items-center justify-center sm:flex"
      >
        <div className="h-[320px] w-[320px] rounded-full border border-slate-200/70 dark:border-slate-800/70" />
        <div className="absolute h-[430px] w-[430px] rounded-full border border-slate-200/60 dark:border-slate-800/60" />
      </div>

      {/* Rotating orbital ring of small cards (sm+) */}
      <motion.div
        aria-hidden="true"
        animate={shouldReduceMotion ? undefined : { rotate: 360 }}
        transition={
          shouldReduceMotion
            ? undefined
            : {
                repeat: Infinity,
                ease: "linear",
                duration: ORBIT_DURATION_SEC,
              }
        }
        className="pointer-events-none absolute inset-0 hidden items-center justify-center sm:flex"
      >
        {ORBIT_CARDS.map((card) => {
          const Icon = card.icon;
          const rad = (card.angleDeg * Math.PI) / 180;
          const x = Math.round(Math.cos(rad) * ORBIT_RADIUS_PX);
          const y = Math.round(Math.sin(rad) * ORBIT_RADIUS_PX);

          return (
            <div
              key={card.id}
              style={{
                transform: `translate(${x}px, ${y}px)`,
              }}
              className="absolute"
            >
              <motion.div
                animate={shouldReduceMotion ? undefined : { rotate: -360 }}
                transition={
                  shouldReduceMotion
                    ? undefined
                    : {
                        repeat: Infinity,
                        ease: "linear",
                        duration: ORBIT_DURATION_SEC,
                      }
                }
                className="w-36 rounded-xl border border-slate-200/90 bg-white/95 p-3 shadow-lg shadow-slate-900/5 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95"
              >
                <div className="flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                  <p className="truncate text-[11px] font-semibold text-slate-900 dark:text-white">
                    {card.title}
                  </p>
                </div>
                <p className="mt-1 truncate text-[10px] text-slate-500 dark:text-slate-400">
                  {card.line1}
                </p>
                <p className="mt-1 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                  {card.status}
                </p>
              </motion.div>
            </div>
          );
        })}
      </motion.div>

      {/* Medium-sized center card */}
      <div className="relative z-10 w-full max-w-[290px]">
        <Pos3DCard maxTiltDeg={4} liftPx={6}>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
                  <MonitorSmartphone className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    VyparFlow
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    HQ Master Console
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                Sync
              </span>
            </div>

            <p className="mt-3 text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Franchise Overview
            </p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Branch & Shift Hub
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Roll-up Scope
                </p>
                <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                  All Outlets
                </p>
              </div>
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Isolation
                </p>
                <p className="mt-0.5 font-semibold text-blue-600 dark:text-blue-400">
                  Tenant RLS
                </p>
              </div>
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  POS Mode
                </p>
                <p className="mt-0.5 font-semibold text-blue-600 dark:text-blue-400">
                  Offline-First
                </p>
              </div>
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  HR Link
                </p>
                <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                  Shift Clock-in
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-600 dark:border-slate-800 dark:text-slate-300">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                  Catalog pushed to outlets
                </span>
                <span className="font-mono text-[10px] text-blue-600 dark:text-blue-400">
                  Ready
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                  RBAC permissions active
                </span>
                <span className="font-mono text-[10px] text-slate-400">HQ</span>
              </div>
            </div>
          </div>
        </Pos3DCard>
      </div>

      {/* Compact mobile grid fallback */}
      <div className="mt-4 grid w-full grid-cols-2 gap-2.5 sm:hidden">
        {ORBIT_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {card.title}
                </p>
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {card.line1}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                {card.status}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
