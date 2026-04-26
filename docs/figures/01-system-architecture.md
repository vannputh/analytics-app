# System Architecture Overview

High-level architecture of the Analytics App showing all major layers, from native client through shared packages to backend services.

```mermaid
graph TB
    subgraph "Native Client — Expo SDK 55"
        direction TB
        ExpoRouter["Expo Router<br/>(app/)"]
        NativeUI["Native UI<br/>(features/)"]
        Components["Shared Components<br/>(components/)"]
        NativeLib["Native Lib<br/>(lib/)"]
    end

    subgraph "Shared Packages — Portable TypeScript"
        direction TB
        PkgHooks["@analytics/hooks<br/>use-media-diary-state<br/>use-media-filter-state<br/>use-media-metrics"]
        PkgData["@analytics/data<br/>MediaRepository<br/>StorageRepository<br/>UserProfileRepository<br/>UserPreferenceRepository<br/>SupabaseClient"]
        PkgDomain["@analytics/domain<br/>Database Types<br/>Media Analytics<br/>Filter Logic<br/>CSV Parser<br/>AI Query Schemas<br/>Language Utils"]
    end

    subgraph "Backend Services"
        direction TB
        ExpoAPI["Expo API Routes<br/>(apps/native/app/api/)"]
        NextAPI["Next.js API Routes<br/>(app/api/) — Legacy"]
    end

    subgraph "External Services"
        direction TB
        Supabase["Supabase Platform"]
        SupaAuth["Auth (OTP)"]
        SupaDB["Postgres + RLS"]
        SupaStorage["Storage Buckets"]
        TMDB["TMDB API"]
        OMDB["OMDB API"]

        Gemini["Gemini AI"]
    end

    ExpoRouter --> NativeUI
    NativeUI --> Components
    NativeUI --> NativeLib
    ExpoRouter --> PkgHooks
    NativeUI --> PkgHooks
    PkgHooks --> PkgData
    PkgHooks --> PkgDomain
    PkgData --> PkgDomain
    NativeLib --> PkgData

    NativeUI -->|"User-scoped CRUD<br/>(RLS protected)"| SupaDB
    NativeUI -->|"Direct upload"| SupaStorage
    NativeLib -->|"Session management"| SupaAuth
    ExpoRouter -->|"Privileged operations"| ExpoAPI

    ExpoAPI -->|"Service-role access"| SupaDB
    ExpoAPI --> TMDB
    ExpoAPI --> OMDB

    ExpoAPI --> Gemini

    NextAPI -.->|"Legacy (migration)"| SupaDB
    NextAPI -.-> TMDB
    NextAPI -.-> Gemini

    Supabase --- SupaAuth
    Supabase --- SupaDB
    Supabase --- SupaStorage

    style ExpoRouter fill:#1a1a2e,stroke:#e0e0e0,color:#fff
    style NativeUI fill:#1a1a2e,stroke:#e0e0e0,color:#fff
    style Components fill:#1a1a2e,stroke:#e0e0e0,color:#fff
    style NativeLib fill:#1a1a2e,stroke:#e0e0e0,color:#fff
    style PkgHooks fill:#2d2d44,stroke:#e0e0e0,color:#fff
    style PkgData fill:#2d2d44,stroke:#e0e0e0,color:#fff
    style PkgDomain fill:#2d2d44,stroke:#e0e0e0,color:#fff
    style ExpoAPI fill:#3d3d5c,stroke:#e0e0e0,color:#fff
    style NextAPI fill:#555,stroke:#999,color:#ccc
    style Supabase fill:#3ecf8e,stroke:#2a9d68,color:#000
    style SupaAuth fill:#3ecf8e,stroke:#2a9d68,color:#000
    style SupaDB fill:#3ecf8e,stroke:#2a9d68,color:#000
    style SupaStorage fill:#3ecf8e,stroke:#2a9d68,color:#000
    style TMDB fill:#01b4e4,stroke:#0d253f,color:#000
    style OMDB fill:#f5c518,stroke:#000,color:#000

    style Gemini fill:#886ce4,stroke:#5e4ea1,color:#fff
```
