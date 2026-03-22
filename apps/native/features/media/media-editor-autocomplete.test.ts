import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  createInitialMediaEditorAutocompleteState,
  failMediaEditorAutocompleteSearch,
  shouldSearchMediaEditorAutocomplete,
  startMediaEditorAutocompleteSearch,
  succeedMediaEditorAutocompleteSearch,
} from "@/features/media/media-editor-autocomplete"

describe("media editor autocomplete helpers", () => {
  it("only searches once the trimmed query reaches two characters", () => {
    assert.equal(shouldSearchMediaEditorAutocomplete("d"), false)
    assert.equal(shouldSearchMediaEditorAutocomplete(" dune "), true)
  })

  it("surfaces a failed search instead of silently keeping an empty state", () => {
    const state = failMediaEditorAutocompleteSearch("Failed to search")

    assert.deepEqual(state.results, [])
    assert.equal(state.loading, false)
    assert.equal(state.error, "Failed to search")
  })

  it("clears a previous error on retry and on successful results", () => {
    const loadingState = startMediaEditorAutocompleteSearch({
      ...createInitialMediaEditorAutocompleteState(),
      error: "Old error",
    })
    const successState = succeedMediaEditorAutocompleteSearch([
      {
        id: "tmdb_movie_1",
        media_type: "movie",
        poster_url: null,
        title: "Dune",
        year: "2021",
      },
    ])

    assert.equal(loadingState.error, null)
    assert.equal(loadingState.loading, true)
    assert.equal(successState.error, null)
    assert.equal(successState.loading, false)
    assert.deepEqual(successState.results.map((result) => result.title), ["Dune"])
  })
})
