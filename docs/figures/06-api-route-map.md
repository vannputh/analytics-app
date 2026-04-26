# API Route Map

Mapping of all Expo API routes and legacy Next.js API routes for the media tracking application, showing their purpose, external service dependencies, and migration status.

```mermaid
graph LR
    subgraph "Expo API Routes (apps/native/app/api/)"
        direction TB
        CheckUser["auth/check-user+api.ts<br/>─────────────────<br/>POST: Verify user email<br/>approval status"]
        Metadata["metadata+api.ts<br/>─────────────────<br/>GET: Fetch media metadata<br/>by title or IMDb ID"]
        MetadataSearch["metadata/search+api.ts<br/>─────────────────<br/>GET: TMDB title<br/>autocomplete search"]
        OMDB_API["omdb+api.ts<br/>─────────────────<br/>GET: OMDB fallback<br/>metadata fetch"]
        CleanData["clean-data+api.ts<br/>─────────────────<br/>POST: AI-powered<br/>CSV data cleaning"]
        ExecuteActions["execute-actions+api.ts<br/>─────────────────<br/>POST: Execute AI-planned<br/>CRUD actions"]
    end

    subgraph "Legacy Next.js Routes (app/api/)"
        direction TB
        NextMetadata["metadata/route.ts<br/>─────────────────<br/>Still live for web AI flows"]
        NextMetadataSearch["metadata/search/route.ts<br/>─────────────────<br/>Still live for web AI flows"]
        NextUpload["upload/route.ts<br/>─────────────────<br/>Pending deletion"]
        NextAIQuery["ai-query/route.ts<br/>─────────────────<br/>Still live for web AI dialog"]
        NextExecute["execute-actions/route.ts<br/>─────────────────<br/>Still live for web AI dialog"]
    end

    subgraph "External Services"
        SupaDB["Supabase Postgres"]
        TMDB["TMDB API"]
        OMDBSvc["OMDB API"]
        GeminiAI["Gemini AI"]
    end

    CheckUser --> SupaDB
    Metadata --> TMDB
    Metadata --> OMDBSvc
    MetadataSearch --> TMDB
    OMDB_API --> OMDBSvc
    CleanData --> GeminiAI
    ExecuteActions --> SupaDB

    NextMetadata -.-> TMDB
    NextMetadata -.-> OMDBSvc
    NextMetadataSearch -.-> TMDB
    NextAIQuery -.-> GeminiAI
    NextAIQuery -.-> SupaDB
    NextExecute -.-> SupaDB
    NextUpload -.-> SupaDB

    style CheckUser fill:#1a1a2e,stroke:#3ecf8e,color:#fff
    style Metadata fill:#1a1a2e,stroke:#3ecf8e,color:#fff
    style MetadataSearch fill:#1a1a2e,stroke:#3ecf8e,color:#fff
    style OMDB_API fill:#1a1a2e,stroke:#3ecf8e,color:#fff
    style CleanData fill:#1a1a2e,stroke:#3ecf8e,color:#fff
    style ExecuteActions fill:#1a1a2e,stroke:#3ecf8e,color:#fff
    style NextMetadata fill:#555,stroke:#999,color:#ccc
    style NextMetadataSearch fill:#555,stroke:#999,color:#ccc
    style NextUpload fill:#555,stroke:#999,color:#ccc
    style NextAIQuery fill:#555,stroke:#999,color:#ccc
    style NextExecute fill:#555,stroke:#999,color:#ccc
```
