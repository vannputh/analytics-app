# Domain Model Relationships

How the core media domain types relate to each other, including constants, filters, and computed analytics.

```mermaid
classDiagram
    class MediaEntry {
        +id: uuid
        +title: string
        +medium: MediumType
        +type: ContentType
        +status: StatusOption
        +platform: PlatformOption
        +genre: string[]
        +language: string[]
        +episodes: number
        +episodes_watched: number
        +episode_history: EpisodeWatchRecord[]
        +my_rating: number
        +price: number
        +poster_url: string
        +imdb_id: string
        +start_date: string
        +finish_date: string
        +time_taken: string
    }

    class MediumType {
        <<enumeration>>
        Movie
        TV Show
        Game
        Podcast
        Live Theatre
    }

    class ContentType {
        <<enumeration>>
        Documentary
        Variety
        Reality
        Scripted Live Action
        Animation
        Special
        Audio
    }

    class StatusOption {
        <<enumeration>>
        watching
        watched
        planned
        on hold
        dropped
    }

    class PlatformOption {
        <<enumeration>>
        Netflix
        Hulu
        Disney+
        Amazon Prime
        HBO Max
        Apple TV+
        YouTube
        Spotify
        Other
    }

    class FilterState {
        +dateFrom: string
        +dateTo: string
        +genres: string[]
        +mediums: string[]
        +languages: string[]
        +platforms: string[]
        +statuses: string[]
        +types: string[]
    }

    class EpisodeWatchRecord {
        +episode: number
        +watched_at: string
    }

    class MediaAnalyticsResult {
        +totalSpent: number
        +hoursWatched: number
        +daysOfLife: number
        +itemsFinished: number
        +avgRating: number
        +topGenre: string
        +topLanguage: string
        +monthlyBreakdowns: MonthData[]
        +genreDistribution: RankedItem[]
    }

    class MediaStatusHistory {
        +id: uuid
        +media_entry_id: uuid
        +old_status: string
        +new_status: string
        +changed_at: timestamp
        +notes: string
    }

    MediaEntry --> MediumType
    MediaEntry --> ContentType
    MediaEntry --> StatusOption
    MediaEntry --> PlatformOption
    MediaEntry --> EpisodeWatchRecord : contains
    MediaEntry --> MediaStatusHistory : generates
    FilterState --> MediaEntry : filters
    MediaEntry --> MediaAnalyticsResult : computed by
```
