# Media Diary Data Flow

Sequence diagram showing how media diary data flows from the native UI through shared hooks, repositories, and Supabase.

```mermaid
sequenceDiagram
    participant Screen as MediaDiaryScreen
    participant Provider as MediaDiaryProvider
    participant Hook as useMediaDiaryState
    participant Repo as MediaRepository
    participant Domain as packages/domain
    participant Supabase as Supabase Postgres

    Note over Screen, Supabase: Initial Load

    Screen->>Provider: mount
    Provider->>Repo: getEntries()
    Repo->>Supabase: SELECT * FROM media_entries (RLS)
    Supabase-->>Repo: MediaEntry[]
    Repo-->>Provider: entries
    Provider->>Domain: group by status, apply filters
    Provider-->>Screen: watching[], watched[], planned[], held[], dropped[]

    Note over Screen, Supabase: Add New Entry

    Screen->>Provider: addEntry(draft)
    Provider->>Domain: validate draft, normalize fields
    Domain-->>Provider: MediaEntryInsert
    Provider->>Repo: createEntry(insert)
    Repo->>Supabase: INSERT INTO media_entries
    Supabase-->>Repo: created entry
    Repo-->>Provider: MediaEntry
    Provider->>Provider: update local state
    Provider-->>Screen: re-render with new entry

    Note over Screen, Supabase: Metadata Fetch (Add/Edit)

    Screen->>Provider: fetchMetadata(title)
    Provider->>Provider: POST /api/metadata/search
    Provider-->>Screen: TMDB search results
    Screen->>Provider: selectResult(tmdbId)
    Provider->>Provider: GET /api/metadata?id=tmdbId
    Provider-->>Screen: full metadata (genre, language, poster, etc.)
    Screen->>Domain: mergeMetadata(draft, metadata)
    Domain-->>Screen: updated draft with merged fields

    Note over Screen, Supabase: Episode Progress Update

    Screen->>Provider: incrementEpisode(entryId)
    Provider->>Domain: computeNewProgress(entry)
    Domain-->>Provider: patch (episodes_watched, last_watched_at)
    alt episodes_watched >= episodes
        Domain-->>Provider: auto-complete patch (status=watched, finish_date)
    end
    Provider->>Repo: updateEntry(id, patch)
    Repo->>Supabase: UPDATE media_entries
    Supabase-->>Repo: updated entry
    Provider-->>Screen: updated card with new progress
```
