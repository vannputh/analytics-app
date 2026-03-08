import {
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react"
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native"

import * as ImagePicker from "expo-image-picker"
import { router } from "expo-router"

import {
  createEmptyMediaDraft,
  createMediaDraftFromEntry,
  getMetadataOverrideFields,
  mergeMetadataIntoDraft,
  MEDIUM_OPTIONS,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
  type MediaDraft,
  type MediaEntry,
  type MediaMetadata,
  type MediaMetadataOverrideField,
} from "@analytics/domain"

import { MediaMetadataReview } from "@/features/media/media-metadata-review"
import { useMediaDiary } from "@/features/media/media-diary-provider"
import type { MediaSearchResult } from "@/features/media/media-types"

function Field({
  children,
  label,
}: {
  children: React.ReactNode
  label: string
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text selectable style={{ fontSize: 13, fontWeight: "700", color: "#334155" }}>
        {label}
      </Text>
      {children}
    </View>
  )
}

function Surface({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <View
      style={{
        gap: 14,
        padding: 18,
        borderRadius: 24,
        borderCurve: "continuous",
        backgroundColor: "#FFFFFF",
        boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
      }}
    >
      {children}
    </View>
  )
}

function ChoiceRow({
  onSelect,
  options,
  value,
}: {
  onSelect(value: string): void
  options: readonly string[]
  value: string | null | undefined
}) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      {options.map((option) => {
        const active = value === option

        return (
          <Pressable
            key={option}
            onPress={() => onSelect(option)}
            style={{
              borderRadius: 999,
              borderCurve: "continuous",
              paddingHorizontal: 12,
              paddingVertical: 10,
              backgroundColor: active ? "#DBEAFE" : "#F8FAFC",
            }}
          >
            <Text selectable style={{ fontSize: 14, fontWeight: "600", color: active ? "#1D4ED8" : "#334155" }}>
              {option}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function Input({
  multiline,
  onChangeText,
  placeholder,
  value,
}: {
  multiline?: boolean
  onChangeText(value: string): void
  placeholder?: string
  value: string
}) {
  return (
    <TextInput
      autoCapitalize="sentences"
      autoCorrect={false}
      multiline={multiline}
      onChangeText={onChangeText}
      placeholder={placeholder}
      value={value}
      style={{
        minHeight: multiline ? 96 : undefined,
        borderRadius: 18,
        borderCurve: "continuous",
        backgroundColor: "#F8FAFC",
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: "#0F172A",
        textAlignVertical: multiline ? "top" : "center",
      }}
    />
  )
}

function formatDateInput(value: string | null | undefined) {
  return value ?? ""
}

function toNumberOrNull(value: string) {
  if (!value.trim()) {
    return null
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function MediaEditorScreen({
  entry,
  mode,
}: {
  entry?: MediaEntry | null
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

  const [draft, setDraft] = useState<MediaDraft>(
    entry ? createMediaDraftFromEntry(entry) : createEmptyMediaDraft(),
  )
  const [saving, setSaving] = useState(false)
  const [metadataLoading, setMetadataLoading] = useState(false)
  const [searchResults, setSearchResults] = useState<MediaSearchResult[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [pendingMetadata, setPendingMetadata] = useState<MediaMetadata | null>(null)
  const [overrideFields, setOverrideFields] = useState<MediaMetadataOverrideField[]>([])
  const deferredTitle = useDeferredValue(draft.title)

  useEffect(() => {
    setDraft(entry ? createMediaDraftFromEntry(entry) : createEmptyMediaDraft())
  }, [entry, mode])

  useEffect(() => {
    let active = true

    async function loadSearchResults() {
      const query = deferredTitle.trim()

      if (query.length < 2) {
        setSearchResults([])
        setSearchLoading(false)
        return
      }

      setSearchLoading(true)

      try {
        const results = await searchMetadata(query)

        if (!active) {
          return
        }

        startTransition(() => {
          setSearchResults(results)
        })
      } catch {
        if (active) {
          setSearchResults([])
        }
      } finally {
        if (active) {
          setSearchLoading(false)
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

  async function handleMetadataFetch(source: "tmdb" | "omdb", params?: Partial<Record<string, string>>) {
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
        setPendingMetadata(metadata)
        setOverrideFields(nextConflictFields)
        return
      }

      applyMetadata(metadata)
    } catch (fetchError) {
      Alert.alert("Metadata fetch failed", fetchError instanceof Error ? fetchError.message : "Unknown error")
    } finally {
      setMetadataLoading(false)
    }
  }

  async function handleSearchResultPress(result: MediaSearchResult) {
    setSearchResults([])
    await handleMetadataFetch("tmdb", {
      imdb_id: result.imdb_id,
      title: result.title,
      type: result.media_type === "tv" ? "series" : "movie",
    })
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
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F8FAFC" }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 40 }}
    >
      <Surface>
        <View style={{ gap: 4 }}>
          <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
            Core details
          </Text>
          <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#475569" }}>
            Search first to pull metadata, or fill in the entry manually.
          </Text>
        </View>

        <Field label="Title">
          <Input
            value={draft.title}
            onChangeText={(value) => setDraft((current) => ({ ...current, title: value }))}
            placeholder="Start typing a title"
          />
          {searchLoading ? <ActivityIndicator color="#2563EB" /> : null}
          {searchResults.length > 0 ? (
            <View style={{ gap: 8 }}>
              {searchResults.map((result) => (
                <Pressable
                  key={result.id}
                  onPress={() => {
                    void handleSearchResultPress(result)
                  }}
                  style={{
                    gap: 2,
                    borderRadius: 18,
                    borderCurve: "continuous",
                    padding: 14,
                    backgroundColor: "#F8FAFC",
                  }}
                >
                  <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#0F172A" }}>
                    {result.title}
                  </Text>
                  <Text selectable style={{ fontSize: 13, lineHeight: 18, color: "#475569" }}>
                    {[result.year, result.media_type === "tv" ? "TV Show" : "Movie"].filter(Boolean).join(" • ")}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </Field>

        <Field label="Status">
          <ChoiceRow
            options={STATUS_OPTIONS}
            value={draft.status ?? null}
            onSelect={(value) => setDraft((current) => ({ ...current, status: value }))}
          />
        </Field>

        <Field label="Medium">
          <ChoiceRow
            options={MEDIUM_OPTIONS}
            value={draft.medium ?? null}
            onSelect={(value) => setDraft((current) => ({ ...current, medium: value }))}
          />
        </Field>

        <Field label="Type">
          <ChoiceRow
            options={TYPE_OPTIONS}
            value={draft.type ?? null}
            onSelect={(value) => setDraft((current) => ({ ...current, type: value }))}
          />
        </Field>
      </Surface>

      <Surface>
        <View style={{ gap: 4 }}>
          <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
            Metadata and poster
          </Text>
          <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#475569" }}>
            Use TMDB or OMDB to fill in empty fields. Conflicting fields are reviewed before applying.
          </Text>
        </View>

        <Field label="IMDb ID">
          <Input
            value={draft.imdb_id ?? ""}
            onChangeText={(value) => setDraft((current) => ({ ...current, imdb_id: value }))}
            placeholder="tt1234567"
          />
        </Field>

        <View style={{ flexDirection: "row", gap: 12 }}>
          <Pressable
            onPress={() => {
              void handleMetadataFetch("tmdb")
            }}
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 18,
              borderCurve: "continuous",
              paddingVertical: 14,
              backgroundColor: "#DBEAFE",
            }}
          >
            <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#1D4ED8" }}>
              {metadataLoading ? "Loading…" : "Fetch TMDB"}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              void handleMetadataFetch("omdb")
            }}
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 18,
              borderCurve: "continuous",
              paddingVertical: 14,
              backgroundColor: "#E2E8F0",
            }}
          >
            <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#0F172A" }}>
              {metadataLoading ? "Loading…" : "Fetch OMDB"}
            </Text>
          </Pressable>
        </View>

        <Field label="Poster URL">
          <Input
            value={draft.poster_url ?? ""}
            onChangeText={(value) => setDraft((current) => ({ ...current, poster_url: value }))}
            placeholder="https://..."
          />
        </Field>

        <Pressable
          onPress={() => {
            void handlePosterUpload()
          }}
          style={{
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderCurve: "continuous",
            paddingVertical: 14,
            backgroundColor: "#F8FAFC",
          }}
        >
          <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#0F172A" }}>
            Pick and upload poster
          </Text>
        </Pressable>
      </Surface>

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

      <Surface>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
          Progress and dates
        </Text>

        <Field label="Platform">
          <Input
            value={draft.platform ?? ""}
            onChangeText={(value) => setDraft((current) => ({ ...current, platform: value }))}
            placeholder={entryFieldOptions.platforms[0] ?? "Netflix"}
          />
        </Field>

        <Field label="Season">
          <Input
            value={draft.season ?? ""}
            onChangeText={(value) => setDraft((current) => ({ ...current, season: value }))}
            placeholder="Season 1"
          />
        </Field>

        <Field label="Episodes">
          <Input
            value={draft.episodes?.toString() ?? ""}
            onChangeText={(value) =>
              setDraft((current) => ({ ...current, episodes: toNumberOrNull(value) }))
            }
            placeholder="12"
          />
        </Field>

        <Field label="Episodes watched">
          <Input
            value={draft.episodes_watched?.toString() ?? ""}
            onChangeText={(value) =>
              setDraft((current) => ({ ...current, episodes_watched: toNumberOrNull(value) ?? 0 }))
            }
            placeholder="0"
          />
        </Field>

        <Field label="Start date">
          <Input
            value={formatDateInput(draft.start_date)}
            onChangeText={(value) => setDraft((current) => ({ ...current, start_date: value }))}
            placeholder="YYYY-MM-DD"
          />
        </Field>

        <Field label="Finish date">
          <Input
            value={formatDateInput(draft.finish_date)}
            onChangeText={(value) => setDraft((current) => ({ ...current, finish_date: value }))}
            placeholder="YYYY-MM-DD"
          />
        </Field>

        <Field label="Last watched at">
          <Input
            value={formatDateInput(draft.last_watched_at)}
            onChangeText={(value) => setDraft((current) => ({ ...current, last_watched_at: value }))}
            placeholder="YYYY-MM-DD"
          />
        </Field>
      </Surface>

      <Surface>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
          Ratings and notes
        </Text>

        <Field label="My rating">
          <Input
            value={draft.my_rating?.toString() ?? ""}
            onChangeText={(value) => setDraft((current) => ({ ...current, my_rating: toNumberOrNull(value) }))}
            placeholder="8.5"
          />
        </Field>

        <Field label="Average rating">
          <Input
            value={draft.average_rating?.toString() ?? ""}
            onChangeText={(value) =>
              setDraft((current) => ({ ...current, average_rating: toNumberOrNull(value) }))
            }
            placeholder="8.2"
          />
        </Field>

        <Field label="Length">
          <Input
            value={draft.length ?? ""}
            onChangeText={(value) => setDraft((current) => ({ ...current, length: value }))}
            placeholder="2h 10m"
          />
        </Field>

        <Field label="Price">
          <Input
            value={draft.price?.toString() ?? ""}
            onChangeText={(value) => setDraft((current) => ({ ...current, price: toNumberOrNull(value) ?? 0 }))}
            placeholder="0"
          />
        </Field>

        <Field label="Language">
          <Input
            value={Array.isArray(draft.language) ? draft.language.join(", ") : ""}
            onChangeText={(value) =>
              setDraft((current) => ({
                ...current,
                language: value
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean),
              }))
            }
            placeholder={entryFieldOptions.languages.slice(0, 2).join(", ") || "English"}
          />
        </Field>

        <Field label="Genres">
          <Input
            value={Array.isArray(draft.genre) ? draft.genre.join(", ") : ""}
            onChangeText={(value) =>
              setDraft((current) => ({
                ...current,
                genre: value
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean),
              }))
            }
            placeholder="Drama, Mystery"
          />
        </Field>
      </Surface>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <Pressable
          onPress={() => router.back()}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderCurve: "continuous",
            paddingVertical: 16,
            backgroundColor: "#E2E8F0",
          }}
        >
          <Text selectable style={{ fontSize: 16, fontWeight: "700", color: "#0F172A" }}>
            Cancel
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            void handleSave()
          }}
          disabled={saving}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderCurve: "continuous",
            paddingVertical: 16,
            backgroundColor: saving ? "#93C5FD" : "#2563EB",
          }}
        >
          <Text selectable style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}>
            {saving ? "Saving…" : mode === "edit" ? "Save changes" : "Create entry"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  )
}
