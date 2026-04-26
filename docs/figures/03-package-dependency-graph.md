# Package Dependency Graph

Dependency direction between all code packages in the monorepo. Arrows point from dependents to dependencies, enforcing the clean architecture rule that lower layers never import from higher layers.

```mermaid
graph TB
    subgraph "Application Layer"
        NativeApp["apps/native<br/>Expo Router + Native UI"]
        NextWeb["Root Next.js App<br/>(Legacy — Migration Only)"]
    end

    subgraph "Feature Layer"
        MediaFeature["features/media<br/>55 files"]
        AuthFeature["features/auth<br/>8 files"]
        AnalyticsFeature["features/analytics/media<br/>10 files"]
    end

    subgraph "Shared Packages"
        PkgHooks["packages/hooks<br/>─────────────────<br/>use-media-diary-state<br/>use-media-filter-state<br/>use-media-metrics<br/>media-diary-state"]
        PkgData["packages/data<br/>─────────────────<br/>media-repository<br/>storage-repository<br/>user-profile-repository<br/>user-preference-repository<br/>supabase/client<br/>auth/check-user"]
        PkgDomain["packages/domain<br/>─────────────────<br/>database.types<br/>types (constants)<br/>filter-types<br/>media-analytics<br/>media-workspace<br/>media-diary<br/>media-entry-search<br/>csv-parser / csv-utils<br/>ai-query-schemas<br/>language-utils<br/>parsing-utils<br/>gemini-errors"]
    end

    subgraph "External Dependencies"
        SupabaseJS["@supabase/supabase-js"]
        ExpoSDK["Expo SDK 55"]
        ReactNative["React Native"]
    end

    NativeApp --> MediaFeature
    NativeApp --> AuthFeature
    NativeApp --> AnalyticsFeature
    NativeApp --> PkgHooks
    NativeApp --> PkgData
    NativeApp --> PkgDomain

    MediaFeature --> PkgHooks
    MediaFeature --> PkgData
    MediaFeature --> PkgDomain
    AuthFeature --> PkgData
    AuthFeature --> PkgDomain
    AnalyticsFeature --> PkgHooks
    AnalyticsFeature --> PkgDomain

    PkgHooks --> PkgData
    PkgHooks --> PkgDomain
    PkgData --> PkgDomain
    PkgData --> SupabaseJS

    NativeApp --> ExpoSDK
    NativeApp --> ReactNative

    NextWeb -.->|"Legacy"| PkgDomain

    style NativeApp fill:#1a1a2e,stroke:#e0e0e0,color:#fff
    style NextWeb fill:#555,stroke:#999,color:#ccc
    style PkgHooks fill:#2d2d44,stroke:#e0e0e0,color:#fff
    style PkgData fill:#2d2d44,stroke:#e0e0e0,color:#fff
    style PkgDomain fill:#2d2d44,stroke:#e0e0e0,color:#fff
    style MediaFeature fill:#3d3d5c,stroke:#aaa,color:#fff
    style AuthFeature fill:#3d3d5c,stroke:#aaa,color:#fff
    style AnalyticsFeature fill:#3d3d5c,stroke:#aaa,color:#fff
```
