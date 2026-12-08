# VyaparFlow / NexaPOS — Design Tokens

This document captures the visual, typography, layout, elevation, and motion tokens currently implemented in `@vyaparflow/frontend`.

---

## 1. Color System

Tailwind CSS `darkMode: 'class'` is enabled in [tailwind.config.ts](packages/frontend/tailwind.config.ts), toggled via `.dark` on `<html>` in [theme-context.tsx](packages/frontend/src/lib/theme-context.tsx).

### Surfaces & Neutrals

| Token / Usage                 | Light Mode                     | Dark Mode                      | Source                                                                              |
| :---------------------------- | :----------------------------- | :----------------------------- | :---------------------------------------------------------------------------------- |
| Marketing Background          | `#FFFFFF` (`bg-white`)         | `#020617` (`bg-slate-950`)     | [globals.css](packages/frontend/src/app/globals.css)                                |
| Marketing Subtle Section      | `#F8FAFC` (`bg-slate-50/70`)   | `#0F172A` (`bg-slate-900/40`)  | `packages/frontend/src/components/landing/*`                                        |
| Dashboard Shell Background    | `#F8FAFC` (`bg-slate-50`)      | `#090F0D` (`bg-[#090F0D]`)     | [dashboard/layout.tsx](packages/frontend/src/app/%5Btenant%5D/dashboard/layout.tsx) |
| Dashboard Card / Rail Surface | `#FFFFFF` (`bg-white`)         | `#0D1512` (`bg-[#0D1512]`)     | [dashboard/layout.tsx](packages/frontend/src/app/%5Btenant%5D/dashboard/layout.tsx) |
| Hairline Border               | `#E2E8F0` (`border-slate-200`) | `#1E293B` (`border-slate-800`) | Global components                                                                   |

### Text Hierarchy

| Token / Usage          | Light Mode                   | Dark Mode                                                   |
| :--------------------- | :--------------------------- | :---------------------------------------------------------- |
| Primary Heading / Body | `#0F172A` (`text-slate-900`) | `#FFFFFF` / `#F1F5F9` (`text-white` / `text-slate-100`)     |
| Secondary Body         | `#475569` (`text-slate-600`) | `#CBD5E1` / `#94A3B8` (`text-slate-300` / `text-slate-400`) |
| Muted / Caption        | `#64748B` (`text-slate-500`) | `#94A3B8` (`text-slate-400`)                                |

### Brand & Semantic Accents

| Surface / Context                             | Primary Accent                                                   | Subtle Tint                                                            | Text Accent                                                      |
| :-------------------------------------------- | :--------------------------------------------------------------- | :--------------------------------------------------------------------- | :--------------------------------------------------------------- |
| **Landing / Marketing (Blue & White)**        | `#2563EB` (`bg-blue-600`, hover `bg-blue-500`)                   | `#EFF6FF` (`bg-blue-50`)                                               | `text-blue-600` / `dark:text-blue-400`                           |
| **Dashboard Operations & Charts**             | `#059669` / `#10B981` (`bg-emerald-600`, `#10B981` chart stroke) | `#ECFDF5` (`bg-emerald-50`)                                            | `text-emerald-700` / `dark:text-emerald-400`                     |
| **Tenant Auth Pages (`/login`, `/register`)** | `#4F46E5` (`bg-indigo-600`)                                      | `#EEF2FF` (`bg-indigo-50`)                                             | `text-indigo-600` / `dark:text-indigo-400`                       |
| **Selection Highlight**                       | `#E0E7FF` bg / `#1E1B4B` text                                    | `#312E81` bg / `#E0E7FF` text (dark)                                   | [globals.css](packages/frontend/src/app/globals.css)             |
| **Toast — Success**                           | `border-emerald-200 bg-emerald-50 text-emerald-900`              | `dark:border-emerald-800 dark:bg-emerald-950/90 dark:text-emerald-100` | [toast-context.tsx](packages/frontend/src/lib/toast-context.tsx) |
| **Toast — Error**                             | `border-red-200 bg-red-50 text-red-900`                          | `dark:border-red-800 dark:bg-red-950/90 dark:text-red-100`             | [toast-context.tsx](packages/frontend/src/lib/toast-context.tsx) |
| **Toast — Info**                              | `border-slate-200 bg-white text-slate-900`                       | `dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100`          | [toast-context.tsx](packages/frontend/src/lib/toast-context.tsx) |

---

## 2. Typography

- **Font Stacks**: System sans-serif (`antialiased`) for UI and `font-mono` for slugs, routes, SKUs, and shortcuts (`⌘K`).
- **Scale & Tracking**:
  - Hero Display (`h1`): `text-4xl sm:text-5xl font-bold tracking-[-0.025em]`
  - Section Heading (`h2`): `text-2xl sm:text-3xl font-bold tracking-[-0.02em]`
  - Card / Panel Heading (`h3`): `text-base` to `text-lg font-semibold` / `font-bold`
  - Body Copy: `text-sm` to `text-base leading-relaxed` (`max-w-[58ch]` to `68ch`)
  - Numeric Data / KPIs: `tabular-nums` for aligned metrics and tables.

---

## 3. Spacing, Layout & Radii

- **Container Max Widths**: `max-w-7xl` (landing sections), `max-w-3xl` (FAQ), `max-w-md` (auth & demo modals).
- **Dashboard Shell**:
  - Left Icon Rail: `w-16` (`64px`) fixed on `md+`
  - Top Header Bar: `h-16` (`64px`)
- **Border Radii**:
  - Inputs & Buttons: `rounded-lg` (`8px`)
  - Pill Controls & Badges: `rounded-full`
  - Cards & Panels: `rounded-xl` (`12px`) to `rounded-2xl` (`16px`)

---

## 4. Elevation & Depth

- **Flat Hairline**: `border border-slate-200 dark:border-slate-800`
- **Soft Card Shadow**: `shadow-sm` and `shadow-xl shadow-slate-900/10` (center showcase card)
- **Modal Backdrop**: `bg-slate-950/60 backdrop-blur-sm`

---

## 5. Motion & 3D Tokens

All motion respects `prefers-reduced-motion: reduce`.

| Token / Effect                                | Configuration                                                                                           | Source                                                                                      |
| :-------------------------------------------- | :------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------ |
| **3D Card Spring (`Pos3DCard`)**              | `stiffness: 200`, `damping: 26`, `mass: 0.9`, `perspective: 1100px`, `maxTiltDeg: 3–4.5`, `liftPx: 4–8` | [Pos3DCard.tsx](packages/frontend/src/components/motion/Pos3DCard.tsx)                      |
| **Stage Transition (`PosStageTransition`)**   | `stiffness: 200`, `damping: 26`, `perspective: 1200px`, `y: 12 -> 0`, `rotateX: 3 -> 0`                 | [PosStageTransition.tsx](packages/frontend/src/components/motion/PosStageTransition.tsx)    |
| **Stagger Delay (`PosStaggerGroup`)**         | `staggerChildren: 0.06` (`60ms`)                                                                        | [PosStageTransition.tsx](packages/frontend/src/components/motion/PosStageTransition.tsx)    |
| **Orbital Hero Loop (`HeroOrbitalShowcase`)** | `duration: 42s`, `ease: 'linear'`, `ORBIT_RADIUS_PX: 215`                                               | [HeroOrbitalShowcase.tsx](packages/frontend/src/components/landing/HeroOrbitalShowcase.tsx) |
| **Panel Reveal CSS**                          | `300ms cubic-bezier(0.16, 1, 0.3, 1)`                                                                   | [globals.css](packages/frontend/src/app/globals.css)                                        |
| **Circular Theme Wipe**                       | `620ms cubic-bezier(.65, 0, .35, 1)` via `document.startViewTransition`                                 | [theme-context.tsx](packages/frontend/src/lib/theme-context.tsx)                            |
