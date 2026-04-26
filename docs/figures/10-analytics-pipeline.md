# Analytics Pipeline

How media analytics data flows from raw entries through shared domain calculators to native UI rendering.

```mermaid
flowchart TB
    subgraph "Data Source"
        DB[(Supabase Postgres)]
    end

    subgraph "Repository Layer"
        MediaRepo["MediaRepository<br/>.getEntries()"]
    end

    subgraph "Filter Layer (packages/domain)"
        MediaFilters["applyFilters()<br/>─────────────────<br/>dateFrom, dateTo<br/>genres, mediums<br/>languages, platforms<br/>statuses, types"]
    end

    subgraph "Analytics Calculators (packages/domain)"
        MediaCalc["computeMediaAnalytics()<br/>─────────────────<br/>Total spent<br/>Hours watched<br/>Days of life<br/>Items finished<br/>Avg rating<br/>Top genre / language<br/>Unique counts<br/>Monthly breakdowns<br/>Ranked distributions"]
    end

    subgraph "Hook Layer (packages/hooks)"
        UseMediaMetrics["useMediaMetrics()"]
    end

    subgraph "Presentation Layer (features/analytics)"
        MediaPresentation["media-analytics-presentation.ts<br/>─────────────────<br/>Format KPIs<br/>Build bar sections<br/>Build breakdown sections"]
    end

    subgraph "Native UI"
        KPIGrid["KPI Grid<br/>6 metric cards"]
        MonthlyBars["Monthly Bar Sections<br/>Watch Time | Spending | Completions"]
        Breakdowns["Ranked Breakdowns<br/>Genre | Language | Platform | Status"]
    end

    DB --> MediaRepo
    MediaRepo --> MediaFilters
    MediaFilters --> MediaCalc
    MediaCalc --> UseMediaMetrics
    UseMediaMetrics --> MediaPresentation
    MediaPresentation --> KPIGrid
    MediaPresentation --> MonthlyBars
    MediaPresentation --> Breakdowns

    style DB fill:#3ecf8e,stroke:#2a9d68,color:#000
    style MediaCalc fill:#2d2d44,stroke:#e0e0e0,color:#fff
    style MediaPresentation fill:#3d3d5c,stroke:#aaa,color:#fff
    style KPIGrid fill:#1a1a2e,stroke:#e0e0e0,color:#fff
    style MonthlyBars fill:#1a1a2e,stroke:#e0e0e0,color:#fff
    style Breakdowns fill:#1a1a2e,stroke:#e0e0e0,color:#fff
```
