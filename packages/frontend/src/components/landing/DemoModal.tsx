"use client";

import {
  createContext,
  FormEvent,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CheckCircle2, X } from "lucide-react";
import { z } from "zod";
import { useToast } from "@/lib/toast-context";
import { PosStageTransition } from "@/components/motion/PosStageTransition";

const DemoRequestSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name."),
  workEmail: z.string().trim().email("Please enter a valid work email."),
  brandName: z
    .string()
    .trim()
    .min(2, "Please enter your franchise brand name."),
  branchCount: z.enum(["1-5", "6-20", "21-50", "50+"]),
});

type BranchRange = z.infer<typeof DemoRequestSchema>["branchCount"];

interface DemoModalContextValue {
  openDemoModal: () => void;
  closeDemoModal: () => void;
}

const DemoModalContext = createContext<DemoModalContextValue | null>(null);

export function useDemoModal(): DemoModalContextValue {
  const ctx = useContext(DemoModalContext);
  if (!ctx) {
    throw new Error("useDemoModal must be used within a DemoModalProvider");
  }
  return ctx;
}

export function BookDemoButton({
  className = "",
  children = "Book a Live Demo",
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const { openDemoModal } = useDemoModal();
  return (
    <button type="button" onClick={openDemoModal} className={className}>
      {children}
    </button>
  );
}

export function DemoModalProvider({ children }: { children: React.ReactNode }) {
  const toast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fullName, setFullName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [brandName, setBrandName] = useState("");
  const [branchCount, setBranchCount] = useState<BranchRange>("1-5");
  const [error, setError] = useState("");

  const openDemoModal = useCallback(() => {
    setError("");
    setSubmitted(false);
    setIsOpen(true);
  }, []);

  const closeDemoModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeDemoModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeDemoModal]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const parsed = DemoRequestSchema.safeParse({
      fullName,
      workEmail,
      brandName,
      branchCount,
    });

    if (!parsed.success) {
      const msg =
        parsed.error.errors[0]?.message || "Please check your details.";
      setError(msg);
      toast.error(msg);
      return;
    }

    setSubmitted(true);
    toast.success("Demo request received. Our team will reach out shortly.");
  };

  const value = useMemo<DemoModalContextValue>(
    () => ({ openDemoModal, closeDemoModal }),
    [openDemoModal, closeDemoModal],
  );

  return (
    <DemoModalContext.Provider value={value}>
      {children}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <div className="animate-panel-reveal relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={closeDemoModal}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <PosStageTransition stageKey={submitted ? "confirmed" : "form"}>
              {submitted ? (
              <div className="py-4 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-blue-600 dark:text-blue-400" />
                <h2
                  id="demo-modal-title"
                  className="mt-4 text-xl font-bold text-slate-900 dark:text-white"
                >
                  Demo Request Confirmed
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  Thank you,{" "}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {fullName}
                  </span>
                  . We have reserved a Founding Franchise Partner walkthrough
                  for{" "}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {brandName}
                  </span>{" "}
                  ({branchCount} branches) and will email{" "}
                  <span className="font-medium text-blue-600 dark:text-blue-400">
                    {workEmail}
                  </span>
                  .
                </p>
                <button
                  type="button"
                  onClick={closeDemoModal}
                  className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div>
                  <h2
                    id="demo-modal-title"
                    className="text-xl font-bold text-slate-900 dark:text-white"
                  >
                    Book a Live Demo
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    See how VyparFlow unifies multi-branch POS and HR for your
                    franchise.
                  </p>
                </div>

                {error && (
                  <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/70 dark:text-red-200">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="demo-full-name"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Full Name
                    </label>
                    <input
                      id="demo-full-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Mehta"
                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="demo-work-email"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Work Email
                    </label>
                    <input
                      id="demo-work-email"
                      type="email"
                      required
                      value={workEmail}
                      onChange={(e) => setWorkEmail(e.target.value)}
                      placeholder="aarav@franchisebrand.com"
                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="demo-brand-name"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Franchise Brand Name
                    </label>
                    <input
                      id="demo-brand-name"
                      type="text"
                      required
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="Brew & Co. Franchises"
                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="demo-branch-count"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Number of Branches
                    </label>
                    <select
                      id="demo-branch-count"
                      value={branchCount}
                      onChange={(e) =>
                        setBranchCount(e.target.value as BranchRange)
                      }
                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      <option value="1-5">1-5 branches</option>
                      <option value="6-20">6-20 branches</option>
                      <option value="21-50">21-50 branches</option>
                      <option value="50+">50+ branches</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500"
                  >
                    Request Founding Partner Demo
                  </button>
                </form>
              </>
              )}
            </PosStageTransition>
          </div>
        </div>
      )}
    </DemoModalContext.Provider>
  );
}
