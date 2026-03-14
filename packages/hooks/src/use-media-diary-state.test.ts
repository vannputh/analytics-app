import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { FilterState, MediaEntry } from "@analytics/domain"
import { defaultFilterState } from "@analytics/domain"

import { deriveMediaDiaryState } from "./media-diary-state"

function createMediaEntry(
  id: string,
  overrides: Partial<MediaEntry> = {},
): MediaEntry {
  return {
    id,
    title: `Entry ${id}`,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    status: null,
    medium: "Movie",
    type: "Movie",
    ...overrides,
  } as MediaEntry
}

describe("deriveMediaDiaryState", () => {
  it("uses all entries for filter options while filtering and searching watched entries only", () => {
    const entries = [
      createMediaEntry("watching-1", {
        status: "Watching",
        title: "Orbit",
        platform: "Netflix",
        genre: ["Sci-Fi"],
        language: ["English"],
      }),
      createMediaEntry("planned-1", {
        status: "Planned",
        title: "Queued Horror",
        platform: "Hulu",
        genre: ["Horror"],
        language: ["Japanese"],
      }),
      createMediaEntry("finished-1", {
        status: "Finished",
        title: "Moonrise",
        platform: "Disney+",
        genre: ["Drama"],
        language: ["English"],
        finish_date: "2026-01-10",
      }),
      createMediaEntry("finished-2", {
        status: "Finished",
        title: "Sunset Laughs",
        platform: "Max",
        genre: ["Comedy"],
        language: ["French"],
        finish_date: "2026-01-11",
      }),
    ]

    const filters: FilterState = {
      ...defaultFilterState,
      genres: ["Drama"],
      languages: ["English"],
    }

    const result = deriveMediaDiaryState(entries, filters, "queued")

    assert.equal(result.filteredWatched.length, 0)
    assert.equal(result.isSearchActive, true)
    assert.equal(result.normalizedSearchQuery, "queued")
    assert.equal(result.watchedResultCount, 0)
    assert.equal(result.watchedTotalBeforeSearch, 1)
    assert.equal(result.hiddenWatchedCount, 1)
    assert.deepEqual(result.diaryEntries.planned.map((entry) => entry.id), ["planned-1"])
    assert.deepEqual(result.filterOptions.platforms, ["Disney+", "Hulu", "Max", "Netflix"])
    assert.deepEqual(result.filterOptions.genres, ["Comedy", "Drama", "Horror", "Sci-Fi"])
    assert.deepEqual(result.filterOptions.languages, ["English", "French", "Japanese"])
  })

  it("applies filters before search to watched entries", () => {
    const entries = [
      createMediaEntry("finished-drama", {
        status: "Finished",
        title: "Moonrise",
        platform: "Disney+",
        genre: ["Drama"],
        language: ["English"],
        finish_date: "2026-01-10",
      }),
      createMediaEntry("finished-comedy", {
        status: "Finished",
        title: "Moonbeam",
        platform: "Max",
        genre: ["Comedy"],
        language: ["English"],
        finish_date: "2026-01-09",
      }),
      createMediaEntry("planned-match", {
        status: "Plan to Watch",
        title: "Moon Queue",
        platform: "Hulu",
        genre: ["Drama"],
        language: ["English"],
      }),
    ]

    const filters: FilterState = {
      ...defaultFilterState,
      genres: ["Drama"],
    }

    const result = deriveMediaDiaryState(entries, filters, "moon")

    assert.deepEqual(result.filteredWatched.map((entry) => entry.id), ["finished-drama"])
    assert.equal(result.isSearchActive, true)
    assert.equal(result.normalizedSearchQuery, "moon")
    assert.equal(result.watchedResultCount, 1)
    assert.equal(result.watchedTotalBeforeSearch, 1)
    assert.equal(result.hiddenWatchedCount, 0)
  })

  it("reports inactive search state when the query is blank", () => {
    const entries = [
      createMediaEntry("finished-1", {
        status: "Finished",
        title: "Moonrise",
        finish_date: "2026-01-10",
      }),
      createMediaEntry("finished-2", {
        status: "Finished",
        title: "Sunset Laughs",
        finish_date: "2026-01-11",
      }),
    ]

    const result = deriveMediaDiaryState(entries, defaultFilterState, "   ")

    assert.equal(result.isSearchActive, false)
    assert.equal(result.normalizedSearchQuery, "")
    assert.equal(result.watchedResultCount, 2)
    assert.equal(result.watchedTotalBeforeSearch, 2)
    assert.equal(result.hiddenWatchedCount, 0)
  })

  it("reports hidden watched entries when search finds no watched matches", () => {
    const entries = [
      createMediaEntry("finished-1", {
        status: "Finished",
        title: "Moonrise",
        genre: ["Drama"],
        finish_date: "2026-01-10",
      }),
      createMediaEntry("finished-2", {
        status: "Finished",
        title: "Sunset Laughs",
        genre: ["Drama"],
        finish_date: "2026-01-11",
      }),
    ]

    const filters: FilterState = {
      ...defaultFilterState,
      genres: ["Drama"],
    }

    const result = deriveMediaDiaryState(entries, filters, "queued")

    assert.equal(result.isSearchActive, true)
    assert.equal(result.watchedResultCount, 0)
    assert.equal(result.watchedTotalBeforeSearch, 2)
    assert.equal(result.hiddenWatchedCount, 2)
  })
})
