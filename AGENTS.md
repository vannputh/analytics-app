# Agent Guidelines

## Mission

- This repo is migrating to an **Expo SDK 55, Expo Router, native-first application**.
- The target end state is **Expo-only**: native screens, Expo API routes for secret-bearing server logic, and no remaining Next.js runtime dependency.
- **Apple Human Interface Guidelines** are the top product constraint. When tradeoffs appear, prefer the option that produces a more native iOS experience.

## Primary Development Goal

- Preserve the existing **Supabase database, RLS, storage layout, domain types, feature behavior, and business rules** while replacing Next.js and browser-specific bindings.
- Migrate in phases, but every change should move the repo toward:
  - `app/` for Expo Router routes and Expo API routes
  - `features/` for domain-oriented native UI
  - `packages/domain` for portable pure logic and types
  - `packages/data` for repositories, Supabase access, and API clients
  - `packages/hooks` for framework-light hooks that avoid Next coupling

## Architecture Rules

- **Favor composition over monoliths**
  - Keep files focused on one responsibility.
  - Export small, stable public APIs.
  - Separate UI, application/data access, and pure domain logic.
  - Treat route files and screen files as orchestration shells first. They should primarily wire state, navigation, and callbacks rather than own every visual region inline.
  - When a screen has multiple visual regions, extract feature-local section components instead of growing one catch-all file.
  - Prefer small domain-specific components over generic mega-components that try to own an entire feature.
  - Avoid adding new single-file screens that mix layout, view logic, and multiple editing surfaces in one place.

- **Organize by domain**
  - Group code by feature such as `media`, `food`, `auth`, `analytics`, `admin`.
  - Colocate screens, components, hooks, tests, and styles that change together.
  - Keep shared packages lean and purposeful.

- **Respect dependency direction**
  - `packages/domain` must stay pure and portable.
  - `packages/data` may depend on `packages/domain`.
  - `packages/hooks` may depend on `packages/domain` and `packages/data`.
  - Expo route files and feature UI may depend on all shared packages.
  - Lower-level modules must not depend on feature UI or Expo routes.

- **No circular imports**
  - If two modules want each other, introduce a third abstraction.

## Expo-First Rules

- **Framework**
  - Prefer Expo Router conventions and native navigation primitives.
  - Use Expo API routes for privileged server logic that requires secrets or service-role access.
  - Use direct Supabase access from native for user-scoped CRUD where RLS already protects data.

- **Native UI**
  - Prefer native components over web-style abstractions.
  - Use native tabs, native stacks, native search bars, native sheets, native pickers, native segmented controls, and SF Symbols where appropriate.
  - Preserve the mobile-web visual character only when it does not conflict with iOS conventions.
  - Default to a **monochrome visual system** for shipped native UI. Favor black, white, and neutral gray surfaces and controls unless the user explicitly asks for accent color.
  - Large titles, safe areas, touch targets, keyboard handling, haptics, and dynamic type should be treated as first-class product requirements.

- **Styling**
  - Follow Apple HIG first.
  - Avoid porting Tailwind class strings directly into React Native.
  - Prefer clear system spacing, grouped surfaces, continuous corners, and platform-aware color/material choices.
  - Keep palettes monochrome by default; treat accent color as an explicit exception rather than the baseline design language.

- **Screen structure**
  - In Expo routes, the first child should usually be a `ScrollView`, `FlatList`, or `SectionList` with automatic inset behavior.
  - Prefer route-level titles in the navigation stack over custom in-page page titles.

## Migration Rules

- **Extract before rewriting**
  - Before rebuilding a feature screen, extract portable domain logic, data access, and reusable hook state from Next-specific modules.
  - Replace `next/navigation`, `next/cache`, `next/image`, server actions, DOM APIs, and other web-only dependencies with shared abstractions or native implementations.

- **Preserve behavior**
  - Keep database writes, validation rules, filter semantics, metrics calculations, and feature outcomes stable unless the user asks for behavior changes.

- **Clean up after parity**
  - When native parity is achieved for a web-specific file or flow, remove or reduce the superseded Next.js implementation in the same PR when safe.
  - Do not keep duplicate implementations longer than necessary.
  - Record removals and remaining legacy surfaces in `docs/phase.md`.

- **Temporary Next.js guidance**
  - Any remaining Next.js files are migration scaffolding only.
  - Scope Next-specific changes to legacy compatibility work; do not treat Next.js as the default architectural direction for new work.

## Tooling And Safety

- **Package manager**
  - Use `bun` and `bunx` only. Do not use `npm`, `npx`, `yarn`, or `pnpm`.

- **Secrets**
  - Never modify `.env`, `.env.local`, or any secrets file.

- **Read before write**
  - Always inspect a file before editing it.
  - Keep diffs as small as possible while still moving the migration forward.

- **Application execution**
  - Do not run the application unless the user explicitly asks for it.
  - Tests, builds, typechecks, and static validation are allowed when relevant.

- **Incremental changes**
  - Prefer migration scaffolding and narrow extractions over broad rewrites.
  - Keep the repo buildable whenever reasonably possible.

## Data And API Design

- **Pure logic first**
  - Business logic should be testable without Expo, Next.js, or DOM APIs.

- **Explicit interfaces**
  - Pass dependencies through repository or service boundaries instead of hiding them in globals.

- **Auth and privileged operations**
  - User-scoped data operations should prefer direct Supabase access.
  - Service-role logic, AI providers, metadata providers, Google Places, and admin workflows should live behind Expo API routes or clearly separated privileged services.

- **Uploads**
  - Prefer direct storage uploads or signed-upload flows over server-proxy upload endpoints unless a concrete technical constraint requires otherwise.

## Testing Expectations

- Add or update tests when touching:
  - authentication
  - authorization
  - persistence
  - analytics calculations
  - data normalization
  - migration-critical repositories

- Prefer:
  - unit tests for `packages/domain`
  - repository/service tests for `packages/data`
  - hook tests for `packages/hooks`
  - native screen tests for critical Expo flows

## Documentation

- Keep `docs/phase.md` current as the migration ledger.
- When changing migration status, update:
  - phase status
  - parity state
  - route/API mapping
  - cleanup notes if legacy files were removed

- Prefer self-documenting code.
- Add short comments only when the reasoning is not obvious.
