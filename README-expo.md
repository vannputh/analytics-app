# Media Review (Native iOS Application)

An exhaustive reference and deployment manual for the Expo-first native **Media Review** application. This mobile-centric client provides a robust architectural implementation centered on precise media tracking, backed natively by a highly restrictive, secure Supabase Postgres schema.

## 📑 Table of Contents

1. [Architecture & Diagrams](#1-architecture--diagrams)
   - [System Architecture Diagram](#system-architecture-diagram)
   - [Monorepo Package Structure](#monorepo-package-structure)
   - [Domain-Driven Implementation](#domain-driven-implementation)
   - [Web Application Synchronization](#web-application-synchronization)
2. [Deep Dive: Feature Capabilities](#2-deep-dive-feature-capabilities)
   - [Comprehensive Media Pipeline](#comprehensive-media-pipeline)
   - [Advanced Analytical Dashboard](#advanced-analytical-dashboard)
   - [Generative AI Capabilities](#generative-ai-capabilities)
3. [UI/UX & Platform Principles](#3-uiux--platform-principles)
   - [The Monochrome Visual System](#the-monochrome-visual-system)
   - [Native iOS Primitive Alignment](#native-ios-primitive-alignment)
4. [Database & RLS Schema Implementation](#4-database--rls-schema-implementation)
   - [Core Table Structures](#core-table-structures)
   - [Privileged Security Functions](#privileged-security-functions)
5. [Technical Stack Overview](#5-technical-stack-overview)
6. [Getting Started (Installation & Scaffolding)](#6-getting-started-installation--scaffolding)

---

## 1. Architecture & Diagrams

### System Architecture Diagram

```text
┌────────────────────────────────────────────────────────────────────────┐
│                          Expo iOS Application                          │
│                                                                        │
│  ┌─────────────────┐       ┌─────────────────┐      ┌───────────────┐  │
│  │features/ (UI)   │       │packages/hooks   │      │packages/data  │  │
│  │Screens & Dialogs│◄─────►│React State Link │◄────►│Repositories & │  │
│  └─────────────────┘       └─────────────────┘      │API clients    │  │
└─────────────────────────────────────────────────────┴───────┬───────┴──┘
                                                              │
               ┌──────────────────────────────────────────────┘
               │
               │ (Standard User-Scoped Data)
               │ Direct REST / PostgREST via JWT
               │
┌──────────────▼─────────────────────────────────────────────────────────┐
│                           Supabase Backend                             │
│                                                                        │
│  ┌─────────────────────┐   ┌─────────────────────┐   ┌───────────────┐ │
│  │   PostgreSQL DB     │   │     GoTrue Auth     │   │ Blob Storage  │ │
│  │ (RLS + Procedures)  │   │  (OTP & Sessions)   │   │(Signed URLs)  │ │
│  └─────────────────────┘   └──────────┬──────────┘   └───────────────┘ │
└──────────────┬────────────────────────┼───────────────────────┬────────┘
               │                        │                       │
               │ (Privileged logic)     │ (Real-time sync)      │
     ┌─────────▼────────┐      ┌────────▼─────────┐   ┌─────────▼────────┐
     │ Expo API Routes  │      │ Next.js Web      │   │External Services │
     │ apps/native/api/ │      │ Application      │   │(OMDb, Gemini AI) │
     └─────────┬────────┘      └──────────────────┘   └──────────────────┘
               │
               │ (Server-to-Server)
     ┌─────────▼────────┐
     │ External APIs    │
     │ (Gemini, Admin)  │
     └──────────────────┘
```

### Monorepo Package Structure
The repository strictly enforces a decoupled, composable monorepo layout utilizing Bun workspaces. UI, State, Domain Rules, and Data Access are rigorously prohibited from bleeding into one another:

- **`apps/native/`**: The core orchestration layer. It implements **Expo Router** to manage navigational stacks, tabs, deep links, and native callbacks for iOS. It heavily utilizes local route shell abstractions to orchestrate `features/` independently.
- **`features/`**: The domain-level localized view definitions (e.g., `features/media`, `features/analytics`, `features/auth`). A feature encapsulates distinct context boundaries, housing dedicated components, domain-specific dialogs, and native sheets without polluting global configuration.
- **`packages/domain/`**: Pure logic. Fully decoupled from React, Expo, Next.js, and any front-end libraries. Contains the raw Typescript interfaces, calculation modules, business validation rules, and schema definitions.
- **`packages/data/`**: Central nervous system for network connectivity. Wraps all Supabase REST/Postgres operations into specific repositories with predictable IO interfaces.
- **`packages/hooks/`**: Minimalist hook abstractions. Serves as the reactive bridge linking React-Native lifecycle states seamlessly to `packages/data` payloads and `packages/domain` algorithms.

### Domain-Driven Implementation

- **No Circular Imports**: Dependencies flow downward exclusively: 
  `Route (apps/native)` -> `Feature UI (features/*)` -> `Hooks (packages/hooks)` -> `Repositories (packages/data)` -> `Domain (packages/domain)`.
- **Composition over Monoliths**: Catch-all mega components are discouraged. Route files act as orchestrator shells wiring state mapping rather than aggressively rendering long chains of layout components. 

### Web Application Synchronization
While this application runs natively on iOS, users can access their full library from any device via the companion Web Application. Both clients utilize the exact same Supabase database, remaining perfectly synchronized.

- **Unified Access**: Your account bridges your profile seamlessly across both iOS and Web without friction. There are no secondary accounts necessary.
- **Immediate Cross-Device Parity**: Items added, modified, or deleted within the Native iOS client are immediately mapped and displayed uniformly on the web client via standard database read/writes.
- **Synced Analytical Weighting**: Any settings modified (like your analytical scopes or specific user preferences) securely transition across your unified identity across both platforms instantly.

---

## 2. Deep Dive: Feature Capabilities

### Comprehensive Media Pipeline
- **Universal Taxonomy**: Normalizes disparate content types—Movies, TV Shows, Books, Games, Podcasts, and Live Theatre—into a singular, predictable structural pipeline. 
- **Extreme Metadata Fidelity**: Retains data concerning languages, explicit genres, specific platform providers, timestamps, budgets, and external entity IDs (IMDb/OMDb).
- **Time-Series Status Logs**: Modifying an item's status instantly emits a history event natively, writing an audited chronological sequence ensuring exact timeline tracking.
- **Micro-Episodic Tracking**: Granular watch-history objects track explicit watch-events per episode.

### Advanced Analytical Dashboard
- **Real-Time Data Crunching**: Metrics algorithms (`packages/domain`) render KPI dashboards natively mapping total items, time sinks, budget burn rates, and comparative scale ratings.
- **Matrix Array Matrixing**: Time-based monthly comparisons mapped directly inside purely mobile-adapted layout surfaces.

### Generative AI Capabilities
- **Local Language-to-Data Pipeline**: By querying standard English prose ("Which anime shows did I rate over 8 in 2025?"), the client safely wraps the intent and delegates to Gemini AI.
- **Secure Sandboxed Readouts**: The generated analytic syntax is exclusively directed to the Postgres `execute_sql_query` function which halts manipulation routines and securely enforces RLS filtering over the returned json tables.

---

## 3. UI/UX & Platform Principles

### The Monochrome Visual System
Native interfaces maintain a strictly neutral, starkly monochrome palette defined by foundational black/white boundaries, varying systemic gray surface elevations, and context-aware font weights. The injection of accent colors is deliberately suppressed unless explicitly required. This allows structural movie and show art to command absolute visual priority.

### Native iOS Primitive Alignment
Web-style interfaces are rigorously filtered out resulting in implementations strictly incorporating native iOS SDK capabilities:
- **Navigation Hardware**: Relying heavily on Expo Router’s Native Headers, Large Title configurations, and OS back-button bindings.
- **Semantic Components**: Underpinning native sheets, date pickers, native segment controls instead of web popovers.
- **Touch Dynamics**: Keyboard awareness padded SafeAreaViews, loading skeletons, and localized Haptic engine feedback matrices triggering across primary user mutation events.

---

## 4. Database & RLS Schema Implementation

### Core Table Structures

#### `media_entries`
- **Primary Constraints**: `id` UUID PK, `user_id` UUID mapping to `auth.users`.
- **Core Entity**: `title`, `medium` (Enum Set), `type` (Enum Definition - Anime, Reality, Scripted, etc).
- **Consumption Vectors**: `status` , `start_date` / `finish_date`, `my_rating` / `average_rating` / `rating`.
- **Tracking Parameters**: `price`, `length`, `episodes` / `episodes_watched`, `episode_history` (JSONB chronological mapping), `time_taken`.
- **Assets**: `poster_url`, `imdb_id`.

#### `media_status_history`
Granular historical records of status updates natively mapped to timeline tracking.
- `media_entry_id` UUID FK -> `media_entries`.
- `old_status` / `new_status` text differentials.
- `changed_at` execution parameters.

#### `user_profiles` & `user_preferences`
- **Profiles**: Maintains localized app-access gating parameters: `status` (approved/rejected array index), `is_admin` structural boolean routing maps.
- **Preferences**: A dynamically utilized JSONB structural tree permitting app configuration syncs across Web contexts natively.

### Privileged Security Functions
All operations are safeguards defined by Supabase Row Level Security protocols individually enforcing `(auth.uid() = user_id)`.
The `execute_sql_query(query_text TEXT)` Postgres Function isolates artificial intelligence generation natively clamping database exploitation routes while maintaining security definitions securely.

---

## 5. Technical Stack Overview

- **iOS Mobile Framework**: Expo SDK 55, React Native.
- **Native Routing**: Expo Router.
- **Database Architecture**: Supabase Ecosystem (PostgreSQL, GoTrue Auth, and Secure Edge Executions).
- **Tooling Engine**: Bun Package Engine leveraging lockfile acceleration.
- **External AI**: Google Gemini 1.5 Protocol via `@google/generative-ai`.
- **UX Dependencies**: Native TailwindCSS definitions, Date-fns (temporal metric transformations), Lucide React-Native imagery.

---

## 6. Getting Started (Installation & Scaffolding)

### Setup Prerequisites
- **Bun**: Mandatory package engine. (Prohibit `npm` and `yarn`).
- **Development Shells**: Xcode configured natively (MacOS).
- **API Configuration**: Direct Supabase instance mapping your schema configurations natively.

### Deployment Walkthrough

1. **Clone & Establish Assets**:
   ```bash
   git clone <isolated-git-url>
   cd <target-directory>
   bun install
   ```

2. **Supply Environments Variables**:
   In the root hierarchy setup an `.env.local` defining the required parameters (Ensure `EXPO_PUBLIC_` mapping is injected for React contexts):
   ```env
   # Browser/Native Facing Authentication Constants
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_core_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_permission_key
   
   # Elevated System Logic Constraints
   SUPABASE_SERVICE_ROLE_KEY=your_secure_supabase_service_role
   GEMINI_API_KEY=your_issued_google_gemini_key
   ```

3. **Instantiate the Core Native Application**:
   ```bash
   bun run dev
   # Interface with interactive CLI controls injecting against 'i' for iOS 
   # simulations natively, or deploy scanning QR nodes utilizing Expo Go.
   ```
