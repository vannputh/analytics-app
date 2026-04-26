# Data Model — Entity Relationship Diagram

Entity relationship diagram of the Supabase Postgres database for media tracking, showing all tables, their columns, types, and relationships.

```mermaid
erDiagram
    user_profiles {
        uuid id PK
        uuid user_id UK
        text email
        text status "pending | approved | rejected"
        boolean is_admin
        timestamptz requested_at
        timestamptz approved_at
        uuid approved_by FK
        text rejection_reason
        timestamptz created_at
        timestamptz updated_at
    }

    media_entries {
        uuid id PK
        uuid user_id FK
        text title
        text medium "Movie | TV Show | Game | Podcast | Live Theatre"
        text type "Documentary | Variety | Reality | Scripted Live Action | Animation | Special | Audio"
        text status "watching | watched | planned | on hold | dropped"
        text platform
        text season
        integer episodes
        integer episodes_watched
        json episode_history "EpisodeWatchRecord[]"
        timestamptz last_watched_at
        text start_date
        text finish_date
        text time_taken
        numeric my_rating
        numeric rating
        numeric average_rating
        numeric price
        text length
        text imdb_id
        text poster_url
        text[] genre
        text[] language
        timestamptz created_at
        timestamptz updated_at
    }

    media_status_history {
        uuid id PK
        uuid media_entry_id FK
        uuid user_id FK
        text old_status
        text new_status
        timestamptz changed_at
        text notes
        timestamptz created_at
    }

    user_preferences {
        uuid id PK
        uuid user_id FK
        text preference_key
        json preference_value
        timestamptz created_at
        timestamptz updated_at
    }

    user_profiles ||--o{ media_entries : "owns"
    user_profiles ||--o{ user_preferences : "has"
    media_entries ||--o{ media_status_history : "tracks"
```
