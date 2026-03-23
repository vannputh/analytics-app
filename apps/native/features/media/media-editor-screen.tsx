import {
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react"
import { Alert } from "react-native"

import * as ImagePicker from "expo-image-picker"
import { router } from "expo-router"

import {
  applyMediaDraftRules,
  createEmptyMediaDraft,
  createMediaDraftFromEntry,
  getMetadataOverrideFields,
  mergeMetadataIntoDraft,
  type MediaDraft,
  type MediaEntry,
  type MediaMetadata,
  type MediaMetadataOverrideField,
} from "@analytics/domain"

import { MediaDisclosureCard } from "@/features/media/components/media-disclosure-card"
import {
  completeMediaEditorAutocompleteSelection,
  createInitialMediaEditorAutocompleteState,
  failMediaEditorAutocompleteSearch,
  resetMediaEditorAutocompleteState,
  resolveMediaEditorAutocompleteSelection,
  shouldSearchMediaEditorAutocomplete,
  startMediaEditorAutocompleteSearch,
  succeedMediaEditorAutocompleteSearch,
} from "@/features/media/media-editor-autocomplete"
import { applySelectedMetadataToDraft } from "@/features/media/media-editor-metadata"
import {
  createInitialMediaEditorSectionState,
  toggleMediaEditorSection,
} from "@/features/media/media-editor-sections"
import { MediaMetadataReview } from "@/features/media/media-metadata-review"
import { useMediaDiary } from "@/features/media/media-diary-provider"
import { MediaScreenScrollView } from "@/features/media/primitives/media-screen-scroll-view"
import { MediaEditorCoreSection } from "@/features/media/sections/media-editor-core-section"
import { MediaEditorFooterActions } from "@/features/media/sections/media-editor-footer-actions"
import { MediaEditorMetadataSection } from "@/features/media/sections/media-editor-metadata-section"
import { MediaEditorProgressSection } from "@/features/media/sections/media-editor-progress-section"
import { MediaEditorRatingsSection } from "@/features/media/sections/media-editor-ratings-section"
import type { MetadataSearchResult } from "@/features/media/media-types"

function toNumberOrNull(value: string) {
  if (!value.trim()) {
    return null
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function MediaEditorScreen({
  entry,
  initialDraft,
  mode,
}: {
  entry?: MediaEntry | null
  initialDraft?: Partial<MediaDraft> | null
  mode: "create" | "edit"
}) {
  const {
    createEntry,
    entryFieldOptions,
    fetchMetadata,
    searchMetadata,
    updateEntry,
    uploadPoster,
  } = useMediaDiary()

  const [draft, setDraft] = useState<MediaDraft>(() =>
    createInitialEditorDraft(entry, mode, initialDraft),
  )
  const [saving, setSaving] = useState(false)
  const [metadataLoading, setMetadataLoading] = useState(false)
  const [autocompleteState, setAutocompleteState] = useState(createInitialMediaEditorAutocompleteState)
  const [pendingMetadata, setPendingMetadata] = useState<MediaMetadata | null>(null)
  const [overrideFields, setOverrideFields] = useState<MediaMetadataOverrideField[]>([])
  const [expandedSections, setExpandedSections] = useState(createInitialMediaEditorSectionState)
  const deferredTitle = useDeferredValue(draft.title)

  useEffect(() => {
    setDraft(createInitialEditorDraft(entry, mode, initialDraft))
    setExpandedSections(createInitialMediaEditorSectionState())
    setAutocompleteState(resetMediaEditorAutocompleteState())
  }, [entry, initialDraft, mode])

  useEffect(() => {
    let active = true

    async function loadSearchResults() {
      const query = deferredTitle.trim()

      if (!shouldSearchMediaEditorAutocomplete(query)) {
        setAutocompleteState(resetMediaEditorAutocompleteState())
        return
      }

      setAutocompleteState((current) => startMediaEditorAutocompleteSearch(current))

      try {
        const results = await searchMetadata(query)

        if (!active) {
          return
        }

        startTransition(() => {
          setAutocompleteState(succeedMediaEditorAutocompleteSearch(results))
        })
      } catch (searchFailure) {
        if (active) {
          setAutocompleteState(
            failMediaEditorAutocompleteSearch(
              searchFailure instanceof Error
                ? searchFailure.message
                : "Unable to load title matches.",
            ),
          )
        }
      }
    }

    const timeout = setTimeout(() => {
      void loadSearchResults()
    }, 250)

    return () => {
      active = false
      clearTimeout(timeout)
    }
  }, [deferredTitle, searchMetadata])

  const conflictFields = useMemo(
    () => (pendingMetadata ? getMetadataOverrideFields(draft, pendingMetadata) : []),
    [draft, pendingMetadata],
  )

  const applyMetadata = (metadata: MediaMetadata, selectedOverrideFields: MediaMetadataOverrideField[] = []) => {
    setDraft((current) => mergeMetadataIntoDraft(current, metadata, selectedOverrideFields))
    setPendingMetadata(null)
    setOverrideFields([])
  }

  const applySelectedSearchMetadata = (metadata: MediaMetadata) => {
    setDraft((current) => applySelectedMetadataToDraft(current, metadata))
    setPendingMetadata(null)
    setOverrideFields([])
  }

  async function handleMetadataFetch(
    source: "tmdb" | "omdb",
    params?: Partial<Record<string, string>>,
    options?: { autoApplyConflicts?: boolean },
  ) {
    setMetadataLoading(true)

    try {
      const metadata = await fetchMetadata({
        source,
        title: params?.title ?? draft.title,
        imdb_id: params?.imdb_id ?? draft.imdb_id ?? undefined,
        season: params?.season ?? draft.season ?? undefined,
        type:
          params?.type ??
          (draft.medium === "TV Show" ? "series" : draft.medium === "Movie" ? "movie" : undefined),
      })

      const nextConflictFields = getMetadataOverrideFields(draft, metadata)

      if (nextConflictFields.length) {
        if (options?.autoApplyConflicts) {
          applySelectedSearchMetadata(metadata)
          return true
        }

        setPendingMetadata(metadata)
        setOverrideFields(nextConflictFields)
        return true
      }

      applyMetadata(metadata)
      return true
    } catch (fetchError) {
      Alert.alert("Metadata fetch failed", fetchError instanceof Error ? fetchError.message : "Unknown error")
      return false
    } finally {
      setMetadataLoading(false)
    }
  }

  async function handleSearchResultPress(result: MetadataSearchResult) {
    const selection = resolveMediaEditorAutocompleteSelection(result)
    const didApply = await handleMetadataFetch(selection.source, selection.params, {
      autoApplyConflicts: mode === "create",
    })

    if (didApply) {
      setAutocompleteState(completeMediaEditorAutocompleteSelection())
    }
  }

  async function handlePosterUpload() {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()

      if (!permission.granted) {
        Alert.alert("Photos access required", "Allow photo library access to upload a poster.")
        return
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.9,
      })

      if (result.canceled || !result.assets[0]) {
        return
      }

      const asset = result.assets[0]
      const response = await fetch(asset.uri)
      const data = await response.arrayBuffer()
      const nextPosterUrl = await uploadPoster({
        title: draft.title,
        fileName: asset.fileName ?? "poster.jpg",
        contentType: asset.mimeType ?? "image/jpeg",
        data,
      })

      setDraft((current) => ({ ...current, poster_url: nextPosterUrl }))
    } catch (uploadError) {
      Alert.alert("Poster upload failed", uploadError instanceof Error ? uploadError.message : "Unknown error")
    }
  }

  async function handleSave() {
    setSaving(true)

    try {
      if (!draft.title.trim()) {
        throw new Error("Title is required")
      }

      if (mode === "edit" && entry) {
        await updateEntry(entry.id, draft)
      } else {
        await createEntry(draft)
      }

      router.back()
    } catch (saveError) {
      Alert.alert("Unable to save", saveError instanceof Error ? saveError.message : "Unknown error")
    } finally {
      setSaving(false)
    }
  }

  return (
    <MediaScreenScrollView
      keyboardShouldPersistTaps="always"
      style={{ backgroundColor: "#F4F3EF" }}
      contentContainerStyle={{ paddingTop: 20 }}
    >
      <MediaEditorCoreSection
        draft={draft}
        onChangeTitle={(value) => {
          setAutocompleteState((current) => ({ ...current, error: null }))
          setDraft((current) => ({ ...current, title: value }))
        }}
        onSearchResultPress={(result) => {
          void handleSearchResultPress(result)
        }}
        onSelectMedium={(value) => setDraft((current) => ({ ...current, medium: value }))}
        onSelectStatus={(value) => setDraft((current) => ({ ...current, status: value }))}
        onSelectType={(value) => setDraft((current) => ({ ...current, type: value }))}
        searchError={autocompleteState.error}
        searchLoading={autocompleteState.loading}
        searchResults={autocompleteState.results}
      />

      <MediaDisclosureCard
        open={expandedSections.progress}
        subtitle="Platform, episodes, and dates"
        title="Progress & dates"
        onToggle={() =>
          setExpandedSections((current) => toggleMediaEditorSection(current, "progress"))
        }
      >
        <MediaEditorProgressSection
          draft={draft}
          platformPlaceholder={entryFieldOptions.platforms[0] ?? "Netflix"}
          onChangeEpisodes={(value) =>
            setDraft((current) => ({ ...current, episodes: toNumberOrNull(value) }))
          }
          onChangeEpisodesWatched={(value) =>
            setDraft((current) => ({ ...current, episodes_watched: toNumberOrNull(value) ?? 0 }))
          }
          onChangeFinishDate={(value) => setDraft((current) => ({ ...current, finish_date: value }))}
          onChangeLastWatchedAt={(value) => setDraft((current) => ({ ...current, last_watched_at: value }))}
          onChangePlatform={(value) => setDraft((current) => ({ ...current, platform: value }))}
          onChangeSeason={(value) => setDraft((current) => ({ ...current, season: value }))}
          onChangeStartDate={(value) => setDraft((current) => ({ ...current, start_date: value }))}
        />
      </MediaDisclosureCard>

      <MediaDisclosureCard
        open={expandedSections.ratings}
        subtitle="Ratings, runtime, language, and genres"
        title="Ratings & details"
        onToggle={() =>
          setExpandedSections((current) => toggleMediaEditorSection(current, "ratings"))
        }
      >
        <MediaEditorRatingsSection
          draft={draft}
          languagePlaceholder={entryFieldOptions.languages.slice(0, 2).join(", ") || "English"}
          onChangeAverageRating={(value) =>
            setDraft((current) => ({ ...current, average_rating: toNumberOrNull(value) }))
          }
          onChangeGenres={(value) =>
            setDraft((current) => ({
              ...current,
              genre: value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean),
            }))
          }
          onChangeLanguage={(value) =>
            setDraft((current) => ({
              ...current,
              language: value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean),
            }))
          }
          onChangeLength={(value) => setDraft((current) => ({ ...current, length: value }))}
          onChangeMyRating={(value) => setDraft((current) => ({ ...current, my_rating: toNumberOrNull(value) }))}
          onChangePrice={(value) => setDraft((current) => ({ ...current, price: toNumberOrNull(value) ?? 0 }))}
        />
      </MediaDisclosureCard>

      <MediaDisclosureCard
        open={expandedSections.metadata}
        subtitle="Metadata fetch, IMDb, and poster"
        title="Metadata & poster"
        onToggle={() =>
          setExpandedSections((current) => toggleMediaEditorSection(current, "metadata"))
        }
      >
        <MediaEditorMetadataSection
          draft={draft}
          metadataLoading={metadataLoading}
          onChangeImdbId={(value) => setDraft((current) => ({ ...current, imdb_id: value }))}
          onChangePosterUrl={(value) => setDraft((current) => ({ ...current, poster_url: value }))}
          onFetchOmdb={() => {
            void handleMetadataFetch("omdb")
          }}
          onFetchTmdb={() => {
            void handleMetadataFetch("tmdb")
          }}
          onUploadPoster={() => {
            void handlePosterUpload()
          }}
        >
          <MediaMetadataReview
            conflictFields={conflictFields}
            overrideFields={overrideFields}
            pendingMetadata={pendingMetadata}
            onToggleField={(field) =>
              setOverrideFields((current) =>
                current.includes(field)
                  ? current.filter((currentField) => currentField !== field)
                  : [...current, field],
              )
            }
            onDiscard={() => {
              setPendingMetadata(null)
              setOverrideFields([])
            }}
            onApply={() => {
              if (pendingMetadata) {
                applyMetadata(pendingMetadata, overrideFields)
              }
            }}
          />
        </MediaEditorMetadataSection>
      </MediaDisclosureCard>

      <MediaEditorFooterActions
        mode={mode}
        onCancel={() => router.back()}
        onSave={() => {
          void handleSave()
        }}
        saving={saving}
      />
    </MediaScreenScrollView>
  )
}

function createInitialEditorDraft(
  entry: MediaEntry | null | undefined,
  mode: "create" | "edit",
  initialDraft: Partial<MediaDraft> | null | undefined,
) {
  if (mode === "edit" && entry) {
    return createMediaDraftFromEntry(entry)
  }

  if (initialDraft) {
    return applyMediaDraftRules({
      ...createEmptyMediaDraft(),
      ...initialDraft,
    })
  }

  return createEmptyMediaDraft()
}
