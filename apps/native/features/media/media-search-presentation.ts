import type { MediaEntrySearchResult } from "@analytics/domain"

import {
  createMediaSearchListItemFromEntryResult,
  createMediaSearchListItemFromMetadataResult,
} from "@/features/media/media-search-list-item"
import type { MediaSearchListItem, MetadataSearchResult } from "@/features/media/media-types"

export interface MediaSearchFallbackState {
  error: string | null
  loading: boolean
  results: MetadataSearchResult[]
}

export interface MediaSearchPresentationState {
  emptyDetail: string | null
  emptyTitle: string
  items: MediaSearchListItem[]
  shouldFetchFallback: boolean
  summary: string
}

export function shouldFetchMediaSearchFallback(normalizedQuery: string, localResultCount: number) {
  return normalizedQuery.length >= 2 && localResultCount === 0
}

export function deriveMediaSearchPresentationState({
  fallback,
  localResults,
  normalizedQuery,
}: {
  fallback: MediaSearchFallbackState
  localResults: MediaEntrySearchResult[]
  normalizedQuery: string
}): MediaSearchPresentationState {
  if (!normalizedQuery) {
    return {
      emptyDetail: "Jump to any movie or show across your entire media diary.",
      emptyTitle: "Search your diary",
      items: [],
      shouldFetchFallback: false,
      summary: "Search every movie and show in your diary.",
    }
  }

  if (localResults.length > 0) {
    return {
      emptyDetail: null,
      emptyTitle: `No results for "${normalizedQuery}"`,
      items: localResults.map(createMediaSearchListItemFromEntryResult),
      shouldFetchFallback: false,
      summary: localResults.length === 1 ? "1 result" : `${localResults.length} results`,
    }
  }

  const shouldFetchFallbackResults = shouldFetchMediaSearchFallback(normalizedQuery, localResults.length)

  if (!shouldFetchFallbackResults) {
    return {
      emptyDetail: null,
      emptyTitle: `No results for "${normalizedQuery}"`,
      items: [],
      shouldFetchFallback: false,
      summary: `No results for "${normalizedQuery}"`,
    }
  }

  if (fallback.loading) {
    return {
      emptyDetail: "Looking for external matches.",
      emptyTitle: `Searching API for "${normalizedQuery}"`,
      items: [],
      shouldFetchFallback: true,
      summary: `No diary matches. Searching API for "${normalizedQuery}".`,
    }
  }

  if (fallback.results.length > 0) {
    return {
      emptyDetail: null,
      emptyTitle: `No results for "${normalizedQuery}"`,
      items: fallback.results.map(createMediaSearchListItemFromMetadataResult),
      shouldFetchFallback: true,
      summary: `No diary matches. Showing API results for "${normalizedQuery}".`,
    }
  }

  if (fallback.error) {
    return {
      emptyDetail: fallback.error,
      emptyTitle: `No diary matches for "${normalizedQuery}"`,
      items: [],
      shouldFetchFallback: true,
      summary: "No diary matches. API fallback unavailable.",
    }
  }

  return {
    emptyDetail: "Try a different title.",
    emptyTitle: `No diary or API results for "${normalizedQuery}"`,
    items: [],
    shouldFetchFallback: true,
    summary: `No diary or API results for "${normalizedQuery}".`,
  }
}
