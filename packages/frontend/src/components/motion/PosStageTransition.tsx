'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const SPRING_TRANSITION = {
  type: 'spring' as const,
  stiffness: 200,
  damping: 26,
};

export interface PosStageTransitionProps {
  stageKey: string;
  children: React.ReactNode;
  className?: string;
}

export function PosStageTransition({
  stageKey,
  children,
  className = '',
}: PosStageTransitionProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: '1200px' }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={stageKey}
          initial={{ opacity: 0, y: 12, rotateX: 3, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, rotateX: -2, scale: 0.99 }}
          transition={SPRING_TRANSITION}
          style={{ transformStyle: 'preserve-3d' }}
          className={className}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function PosStaggerGroup({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.06,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function PosStaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: SPRING_TRANSITION,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
