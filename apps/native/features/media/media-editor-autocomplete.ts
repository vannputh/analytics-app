import type { MetadataSearchResult } from "@/features/media/media-types"

export interface MediaEditorAutocompleteState {
  error: string | null
  loading: boolean
  results: MetadataSearchResult[]
}

export function createInitialMediaEditorAutocompleteState(): MediaEditorAutocompleteState {
  return {
    error: null,
    loading: false,
    results: [],
  }
}

export function shouldSearchMediaEditorAutocomplete(query: string) {
  return query.trim().length >= 2
}

export function startMediaEditorAutocompleteSearch(
  current: MediaEditorAutocompleteState,
): MediaEditorAutocompleteState {
  return {
    ...current,
    error: null,
    loading: true,
  }
}

export function succeedMediaEditorAutocompleteSearch(
  results: MetadataSearchResult[],
): MediaEditorAutocompleteState {
  return {
    error: null,
    loading: false,
    results,
  }
}

export function failMediaEditorAutocompleteSearch(
  message: string,
): MediaEditorAutocompleteState {
  return {
    error: message,
    loading: false,
    results: [],
  }
}

export function resetMediaEditorAutocompleteState(): MediaEditorAutocompleteState {
  return createInitialMediaEditorAutocompleteState()
}
