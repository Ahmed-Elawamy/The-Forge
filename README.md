# EngineerOS

A personal operating system for a front-end engineer's learning journey —
built to be used daily, for the long haul, and to grow one feature at a time
without the codebase turning to mud.

This drop is the **core**: the app shell (sidebar, topbar, context panel,
mobile nav) plus three fully production-built pages — **Dashboard**,
**Roadmap**, and **Today's Plan**. Every other sidebar entry (Learning,
Projects, DSA, Algorithms, Architecture, Interview Prep, Notes,
Achievements, Statistics, Settings) is wired into routing and navigation
today as an on-brand placeholder, ready to be filled in next using the
same patterns.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000 — it redirects straight to `/dashboard`.

## Tech stack

- **Next.js 14 (App Router)** + **TypeScript**
- **Tailwind CSS** with a hand-tuned dark-mode design token system
- Hand-built **shadcn/ui-style primitives** on top of Radix (Button, Card,
  Badge, Progress, Tabs, Tooltip, Separator, ScrollArea) — no black-box
  component library, everything is in `src/components/ui` and easy to
  restyle
- **Framer Motion** for micro-interactions (accordions, checkmarks, taps)
- **Recharts** for the weekly activity chart
- **Lucide** icons throughout

## Architecture

```
app/                       Next.js routes only — thin pages that compose features
  (dashboard)/
    dashboard/page.tsx
    roadmap/page.tsx
    today/page.tsx
    learning/ projects/ dsa/ ... (placeholders, same shell)

src/
  components/
    ui/                    Generic, feature-agnostic primitives (Button, Card, ...)
    layout/                AppShell, Sidebar, Topbar, RightPanel, MobileNav
    shared/                Cross-feature building blocks (StatusBadge, DifficultyBadge, ComingSoon)
  features/
    dashboard/             Everything dashboard-only: types, mock data, components
    roadmap/                └─ same shape, isolated
    today/                  └─ same shape, isolated
  lib/
    constants/nav.ts        Single source of truth for sidebar/mobile nav
    repositories/           DataProvider abstraction (see below)
    hooks/                  usePersistentState, usePomodoro
    utils.ts                 cn(), formatting helpers
  types/shared.ts           Vocabulary shared by every progress-tracking feature
    (Stage / Module / Lesson / Difficulty / LessonStatus)
```

**Rule of thumb:** if a component, type, or piece of mock data is only used
by one feature, it lives inside that feature's folder. The moment two
features need it, it moves up into `src/components/shared` or
`src/types/shared.ts`. This keeps every feature folder deletable and
addable in isolation — the whole point of feature-based architecture at
this scale.

## Data layer — designed for a future backend

Nothing talks to `window.localStorage` directly. Every feature reads and
writes through `dataProvider` (`src/lib/repositories/dataProvider.ts`),
which implements a small `DataProvider` interface:

```ts
interface DataProvider {
  get<T>(key: string, fallback: T): Promise<T>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
}
```

Today `LocalStorageProvider` is the only implementation. When a real
backend exists, add `ApiDataProvider implements DataProvider` and flip
one export — no feature code changes, because features never imported
`localStorage`, only the interface.

The `usePersistentState(key, initialValue)` hook (used by Today's task
list) wraps this in a `useState`-shaped API with safe SSR hydration.

## Design system

Dark-mode-first, cool graphite canvas (`#0B0C0F`) rather than pure black,
with a violet-indigo brand accent (`#6E56CF`) and status colors that each
map to one idea: mint for completed, amber for in-progress, slate for
locked, rose reserved only for at-risk/overdue states. Full token list in
`tailwind.config.ts`.

The signature visual motif is **terminal-style numeric readouts**: every
stat that matters (streaks, hours, progress percentages, the study timer)
renders in `font-mono` with tabular numerals and a small colored status
dot, echoing an editor's diagnostics line — a deliberate nod to who this
product is for.

Fonts: **Inter** (UI text), **Space Grotesk** (headings — geometric,
confident, not the default serif-on-cream look), **JetBrains Mono**
(every number in the app).

## Next steps

1. Build out `Learning`, `Projects`, `DSA`, `Algorithms`, `Architecture`,
   `Interview Prep`, `Notes`, `Achievements`, `Statistics`, and `Settings`
   using the same feature-folder shape as `dashboard` / `roadmap` / `today`.
2. Swap `mockRoadmap` / `mockDashboard` / `mockTodayTasks` for data coming
   through `dataProvider`, so state actually persists roadmap progress,
   not just today's tasks.
3. When ready for multi-device sync, implement `ApiDataProvider` against
   a real backend and swap the single export in `dataProvider.ts`.
# The-Forge
