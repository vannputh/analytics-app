import { useMemo, useState } from "react"

import type { MediaEntry } from "@analytics/domain"
import { defaultFilterState, type FilterState } from "@analytics/domain"

import { deriveMediaDiaryState, type DerivedMediaDiaryState } from "@/features/media/media-diary-state"

export interface MediaDiaryStateResult extends DerivedMediaDiaryState {
  filters: FilterState
  searchQuery: string
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>
}

export function useMediaDiaryState(allEntries: MediaEntry[]): MediaDiaryStateResult {
  const [filters, setFilters] = useState<FilterState>(defaultFilterState)
  const [searchQuery, setSearchQuery] = useState("")

  const derivedState = useMemo(
    () => deriveMediaDiaryState(allEntries, filters, searchQuery),
    [allEntries, filters, searchQuery],
  )

  return {
    filters,
    searchQuery,
    setFilters,
    setSearchQuery,
    ...derivedState,
  }
}
