'use client';

import {
  createContext,
  FormEvent,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { CheckCircle2 } from 'lucide-react';
import { z } from 'zod';
import { useToast } from '@/lib/toast-context';
import { PosStageTransition } from '@/components/motion/PosStageTransition';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const DemoRequestSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.'),
  workEmail: z.string().trim().email('Please enter a valid work email.'),
  brandName: z.string().trim().min(2, 'Please enter your franchise brand name.'),
  branchCount: z.enum(['1-5', '6-20', '21-50', '50+']),
});

type BranchRange = z.infer<typeof DemoRequestSchema>['branchCount'];

interface DemoModalContextValue {
  openDemoModal: () => void;
  closeDemoModal: () => void;
}

const DemoModalContext = createContext<DemoModalContextValue | null>(null);

export function useDemoModal(): DemoModalContextValue {
  const ctx = useContext(DemoModalContext);
  if (!ctx) {
    throw new Error('useDemoModal must be used within a DemoModalProvider');
  }
  return ctx;
}

export function BookDemoButton({
  className = '',
  children = 'Book a Live Demo',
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
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [brandName, setBrandName] = useState('');
  const [branchCount, setBranchCount] = useState<BranchRange>('1-5');
  const [error, setError] = useState('');

  const openDemoModal = useCallback(() => {
    setError('');
    setSubmitted(false);
    setIsOpen(true);
  }, []);

  const closeDemoModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const parsed = DemoRequestSchema.safeParse({
      fullName,
      workEmail,
      brandName,
      branchCount,
    });

    if (!parsed.success) {
      const msg = parsed.error.errors[0]?.message || 'Please check your details.';
      setError(msg);
      toast.error(msg);
      return;
    }

    setSubmitted(true);
    toast.success('Demo request received. Our team will reach out shortly.');
  };

  const value = useMemo<DemoModalContextValue>(
    () => ({ openDemoModal, closeDemoModal }),
    [openDemoModal, closeDemoModal]
  );

  return (
    <DemoModalContext.Provider value={value}>
      {children}

      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) closeDemoModal();
        }}
      >
        <DialogContent className="max-w-md">
          <PosStageTransition stageKey={submitted ? 'confirmed' : 'form'}>
            {submitted ? (
              <div className="py-4 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-blue-600 dark:text-blue-400" />
                <DialogHeader className="mt-4 items-center text-center">
                  <DialogTitle>Demo Request Confirmed</DialogTitle>
                  <DialogDescription className="text-sm">
                    Thank you,{' '}
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {fullName}
                    </span>
                    . We have reserved a Founding Franchise Partner walkthrough for{' '}
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {brandName}
                    </span>{' '}
                    ({branchCount} branches) and will email{' '}
                    <span className="font-medium text-blue-600 dark:text-blue-400">
                      {workEmail}
                    </span>
                    .
                  </DialogDescription>
                </DialogHeader>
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
                <DialogHeader>
                  <DialogTitle>Book a Live Demo</DialogTitle>
                  <DialogDescription className="text-sm">
                    See how NexaPOS unifies multi-branch POS and HR for your franchise.
                  </DialogDescription>
                </DialogHeader>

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
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Number of Branches
                    </label>
                    <div className="mt-1">
                      <Select
                        value={branchCount}
                        onValueChange={(value) => setBranchCount(value as BranchRange)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1-5">1-5 branches</SelectItem>
                          <SelectItem value="6-20">6-20 branches</SelectItem>
                          <SelectItem value="21-50">21-50 branches</SelectItem>
                          <SelectItem value="50+">50+ branches</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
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
        </DialogContent>
      </Dialog>
    </DemoModalContext.Provider>
  );
}
