# Repository Layer Detail

Class diagram showing the media-related repository interfaces, their methods, and the Supabase client dependency.

```mermaid
classDiagram
    class AnalyticsSupabaseClient {
        <<interface>>
        from(table) QueryBuilder
        storage StorageClient
        auth AuthClient
    }

    class MediaRepository {
        +getEntries(filters?) MediaEntry[]
        +getWatchingEntries() MediaEntry[]
        +getEntry(id) MediaEntry
        +createEntry(input) MediaEntry
        +updateEntry(id, input) MediaEntry
        +deleteEntry(id) void
        +getStatusHistory(mediaEntryId) MediaStatusHistory[]
        +getUniqueFieldValues() MediaFieldOptions
        +restartEntry(id, today?) MediaEntry
        +batchUpdateEntries(entries, updates) MediaEntry[]
    }

    class StorageRepository {
        +uploadFile(bucket, path, file) string
        +getPublicUrl(bucket, path) string
        +deleteFile(bucket, path) void
    }

    class UserProfileRepository {
        +getCurrentProfile(userId) UserProfile
        +createPendingProfile(params) UserProfile
    }

    class UserPreferenceRepository {
        +getPreference(userId, key) Json
        +setPreference(userId, key, value) void
    }

    AnalyticsSupabaseClient <-- MediaRepository : uses
    AnalyticsSupabaseClient <-- StorageRepository : uses
    AnalyticsSupabaseClient <-- UserProfileRepository : uses
    AnalyticsSupabaseClient <-- UserPreferenceRepository : uses
```
