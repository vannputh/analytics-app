# Startup Guide

This repo is in a mixed migration state:

- the legacy Next.js app still exists
- the Expo native app now exists under `apps/native`
- shared packages live under `packages/*`

Use `bun` for everything.

## Prerequisites

- Bun installed
- Existing Supabase and provider environment variables already configured locally
- For Expo native auth and data access, set:
  - `EXPO_PUBLIC_SUPABASE_URL`
  - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- For native API calls, set one of:
  - `EXPO_PUBLIC_API_URL`
  - `EXPO_PUBLIC_API_BASE_URL`
  - `EXPO_PUBLIC_APP_URL`

The Expo app currently expects an explicit API base URL for calling Expo API routes from React Native.

If these Expo public variables are missing, the app now boots into a safe configuration state instead of crashing.

Example shell exports:

```bash
export EXPO_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
export EXPO_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
export EXPO_PUBLIC_API_URL="http://192.168.x.x:8081"
```

Then restart Expo with:

```bash
bun dev -- --clear
```

## Install

```bash
bun install
```

## Run The Legacy Web App

```bash
bun run web:dev
```

Useful when comparing parity against the old implementation.

## Run The Expo App

```bash
bun dev
```

or

```bash
bun run native:start
```

`bun dev` is now the default root entrypoint and launches the Expo app from `apps/native` for Expo Go testing.

## Typecheck

Root workspace:

```bash
bun run typecheck
```

Shared packages only:

```bash
bun run typecheck:shared
```

Expo app only:

```bash
bun run native:typecheck
```

## Current Verification Commands

These are the commands currently used to verify migration scaffolding without launching production flows:

```bash
bun run typecheck
bun run native:typecheck
```

## What To Compare While Porting

When porting a feature:

1. Run the legacy web app.
2. Run the Expo app.
3. Compare the same dataset and the same user flow.
4. Only delete the old Next.js implementation when the new flow is actually at parity for the shipped scope.

## Current Migration Reality

- Phase 0 is complete.
- Phase 1, 2, and 3 are in progress.
- Deletion of Next.js files should happen by feature phase, not only at the end.
