import type { MediaDiaryEntries, MediaEntry } from "@analytics/domain"
import {
  applyFilters,
  extractFilterOptions,
  partitionMediaDiaryEntries,
  type FilterState,
} from "@analytics/domain"

export interface DerivedMediaDiaryState {
  diaryEntries: MediaDiaryEntries
  filterOptions: ReturnType<typeof extractFilterOptions>
  filteredWatched: MediaEntry[]
  hiddenWatchedCount: number
  isSearchActive: boolean
  normalizedSearchQuery: string
  watchedResultCount: number
  watchedTotalBeforeSearch: number
}

function matchesMediaEntrySearch(entry: MediaEntry, query: string) {
  if (entry.title?.toLowerCase().includes(query)) return true
  if (
    entry.genre &&
    Array.isArray(entry.genre) &&
    entry.genre.some((genre) => genre.toLowerCase().includes(query))
  ) {
    return true
  }
  if (entry.platform?.toLowerCase().includes(query)) return true
  if (entry.type?.toLowerCase().includes(query)) return true
  if (entry.medium?.toLowerCase().includes(query)) return true
  if (
    entry.language &&
    Array.isArray(entry.language) &&
    entry.language.some((language) => language.toLowerCase().includes(query))
  ) {
    return true
  }
  if (entry.status?.toLowerCase().includes(query)) return true
  if (entry.season?.toLowerCase().includes(query)) return true
  return false
}

export function deriveMediaDiaryState(
  allEntries: MediaEntry[],
  filters: FilterState,
  searchQuery: string,
): DerivedMediaDiaryState {
  const diaryEntries = partitionMediaDiaryEntries(allEntries)
  const filterOptions = extractFilterOptions(allEntries)
  const filterFilteredEntries = applyFilters(diaryEntries.watched, filters)

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const isSearchActive = normalizedQuery.length > 0
  const watchedTotalBeforeSearch = filterFilteredEntries.length
  const filteredWatched = normalizedQuery
    ? filterFilteredEntries.filter((entry) => matchesMediaEntrySearch(entry, normalizedQuery))
    : filterFilteredEntries
  const watchedResultCount = filteredWatched.length
  const hiddenWatchedCount = Math.max(0, watchedTotalBeforeSearch - watchedResultCount)

  return {
    diaryEntries,
    filterOptions,
    filteredWatched,
    hiddenWatchedCount,
    isSearchActive,
    normalizedSearchQuery: normalizedQuery,
    watchedResultCount,
    watchedTotalBeforeSearch,
  }
}
