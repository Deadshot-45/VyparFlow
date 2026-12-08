'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { flushSync } from 'react-dom';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setMode: (mode: ThemeMode, origin?: Element | null) => void;
  toggleTheme: (origin?: Element | null) => void;
}

const STORAGE_KEY = 'vyaparflow-theme';
const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyThemeClass(resolved: ResolvedTheme) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', resolved === 'dark');
}

interface ViewTransitionLike {
  ready: Promise<void>;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

function wipeFromOrigin(origin: Element | null | undefined, change: () => void) {
  const doc = document as DocumentWithViewTransition;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!origin || !doc.startViewTransition || reducedMotion) {
    change();
    return;
  }

  const rect = origin.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const end = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const transition = doc.startViewTransition(() => {
    flushSync(change);
  });

  transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${end}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 620,
        easing: 'cubic-bezier(.65, 0, .35, 1)',
        pseudoElement: '::view-transition-new(root)',
      }
    );
  });
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light');

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
    const initialMode: ThemeMode =
      saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
    setModeState(initialMode);

    const resolved = initialMode === 'system' ? getSystemTheme() : initialMode;
    setResolvedTheme(resolved);
    applyThemeClass(resolved);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => {
      const resolved = mode === 'system' ? (media.matches ? 'dark' : 'light') : mode;
      setResolvedTheme(resolved);
      applyThemeClass(resolved);
    };

    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [mode]);

  const setMode = useCallback((nextMode: ThemeMode, origin?: Element | null) => {
    const nextResolved = nextMode === 'system' ? getSystemTheme() : nextMode;
    wipeFromOrigin(origin, () => {
      setModeState(nextMode);
      setResolvedTheme(nextResolved);
      window.localStorage.setItem(STORAGE_KEY, nextMode);
      applyThemeClass(nextResolved);
    });
  }, []);

  const toggleTheme = useCallback(
    (origin?: Element | null) => {
      setMode(resolvedTheme === 'dark' ? 'light' : 'dark', origin);
    },
    [resolvedTheme, setMode]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, resolvedTheme, setMode, toggleTheme }),
    [mode, resolvedTheme, setMode, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
