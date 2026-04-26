# File Structure Map

Directory tree showing the monorepo organization with file counts and purpose annotations (media-focused).

```mermaid
graph TB
    Root["analytics-app/"]
    
    subgraph "Native Application"
        AppsNative["apps/native/"]
        NativeApp["app/<br/>─────────────────<br/>_layout.tsx (Root Stack)<br/>index.tsx (Entry gate)"]
        NativeAuth["app/(auth)/<br/>─────────────────<br/>login.tsx"]
        NativeTabs["app/(tabs)/<br/>─────────────────<br/>_layout.tsx (NativeTabs)"]
        NativeMedia["app/(tabs)/media/<br/>─────────────────<br/>index, add, detail,<br/>filters, watch-this,<br/>display-preferences<br/>(8 routes)"]
        NativeInsights["app/(tabs)/insights/<br/>─────────────────<br/>index, filters<br/>(4 routes)"]
        NativeProfile["app/(tabs)/profile/<br/>─────────────────<br/>index (2 routes)"]
        NativeSearch["app/(tabs)/search/<br/>─────────────────<br/>index (2 routes)"]
        NativeAPIDir["app/api/<br/>─────────────────<br/>Expo API route files"]
        NativeFeatures["features/<br/>─────────────────<br/>media/ (55 files)<br/>auth/ (8 files)<br/>analytics/media/ (10 files)"]
        NativeComponents["components/<br/>─────────────────<br/>auth-provider.tsx<br/>app-tab-bar-theme.ts<br/>symbol.tsx<br/>placeholder-screen.tsx<br/>adaptive-glass.tsx"]
        NativeLibDir["lib/<br/>─────────────────<br/>supabase.ts<br/>config.ts<br/>api.ts<br/>api-base-url.ts<br/>server-auth.ts<br/>secure-store.ts"]
    end

    subgraph "Shared Packages"
        PkgDomain["packages/domain/src/<br/>─────────────────<br/>Types, analytics,<br/>filters, parsers"]
        PkgData["packages/data/src/<br/>─────────────────<br/>Repositories,<br/>Supabase client"]
        PkgHooks["packages/hooks/src/<br/>─────────────────<br/>Shared React hooks"]
    end

    subgraph "Legacy Web (Next.js)"
        WebApp["app/<br/>─────────────────<br/>layout.tsx, page.tsx<br/>globals.css"]
        WebRoutes["app/media/,<br/>app/admin/"]
        WebAPI["app/api/<br/>─────────────────<br/>API route dirs"]
        WebLib["lib/<br/>─────────────────<br/>actions.ts, services/,<br/>supabase/, utils"]
        WebComponents["components/<br/>─────────────────<br/>Legacy UI components"]
    end

    Root --> AppsNative
    Root --> PkgDomain
    Root --> PkgData
    Root --> PkgHooks
    Root --> WebApp

    AppsNative --> NativeApp
    NativeApp --> NativeAuth
    NativeApp --> NativeTabs
    NativeTabs --> NativeMedia
    NativeTabs --> NativeInsights
    NativeTabs --> NativeProfile
    NativeTabs --> NativeSearch
    NativeApp --> NativeAPIDir
    AppsNative --> NativeFeatures
    AppsNative --> NativeComponents
    AppsNative --> NativeLibDir

    WebApp --> WebRoutes
    WebApp --> WebAPI
    Root --> WebLib
    Root --> WebComponents

    style AppsNative fill:#1a1a2e,stroke:#3ecf8e,color:#fff
    style PkgDomain fill:#2d2d44,stroke:#e0e0e0,color:#fff
    style PkgData fill:#2d2d44,stroke:#e0e0e0,color:#fff
    style PkgHooks fill:#2d2d44,stroke:#e0e0e0,color:#fff
    style WebApp fill:#555,stroke:#999,color:#ccc
    style WebRoutes fill:#555,stroke:#999,color:#ccc
    style WebAPI fill:#555,stroke:#999,color:#ccc
    style WebLib fill:#555,stroke:#999,color:#ccc
    style WebComponents fill:#555,stroke:#999,color:#ccc
```
