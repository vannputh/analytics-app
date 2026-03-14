import { useEffect, useMemo, useState } from "react"
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native"

import { router } from "expo-router"

import {
  formatDate,
  getMetadataOverrideFields,
  getPlaceholderPoster,
  getTimeTaken,
  mergeMetadataIntoDraft,
  parseEpisodeHistory,
  type MediaMetadata,
  type MediaMetadataOverrideField,
} from "@analytics/domain"

import { MediaMetadataReview } from "@/features/media/media-metadata-review"
import { useMediaDiary } from "@/features/media/media-diary-provider"

function Surface({ children }: { children: React.ReactNode }) {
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

function SummaryRow({ label, value }: { label: string; value: string | null }) {
  if (!value) {
    return null
  }

  return (
    <View style={{ gap: 2 }}>
      <Text selectable style={{ fontSize: 12, fontWeight: "700", color: "#64748B" }}>
        {label}
      </Text>
      <Text selectable style={{ fontSize: 15, lineHeight: 22, color: "#0F172A" }}>
        {value}
      </Text>
    </View>
  )
}

export function MediaDetailScreen({ entryId }: { entryId: string }) {
  const {
    deleteEpisodeHistoryAt,
    deleteEntry,
    displayPreferences,
    fetchMetadata,
    getEntryById,
    getStatusHistory,
    loading,
    restartEntry,
    updateEntry,
    updateWatchingDate,
    updateWatchingProgress,
  } = useMediaDiary()

  const entry = getEntryById(entryId)
  const [statusHistory, setStatusHistory] = useState<string[]>([])
  const [pendingMetadata, setPendingMetadata] = useState<MediaMetadata | null>(null)
  const [overrideFields, setOverrideFields] = useState<MediaMetadataOverrideField[]>([])
  const [metadataLoading, setMetadataLoading] = useState(false)
  const [editingDates, setEditingDates] = useState<Record<number, string>>({})

  const episodeHistory = useMemo(() => (entry ? parseEpisodeHistory(entry.episode_history) : []), [entry])
  const conflictFields = useMemo(
    () => (entry && pendingMetadata ? getMetadataOverrideFields(entry, pendingMetadata) : []),
    [entry, pendingMetadata],
  )

  useEffect(() => {
    let active = true

    async function loadHistory() {
      if (!entry) {
        return
      }

      try {
        const history = await getStatusHistory(entry.id)

        if (active) {
          setStatusHistory(
            history.map((item) => `${item.new_status} • ${formatDate(item.changed_at)}`),
          )
        }
      } catch {
        if (active) {
          setStatusHistory([])
        }
      }
    }

    void loadHistory()

    return () => {
      active = false
    }
  }, [entry, getStatusHistory])

  if (!entry) {
    if (loading) {
      return (
        <ScrollView
          style={{ flex: 1, backgroundColor: "#F8FAFC" }}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{ padding: 20 }}
        >
          <Surface>
            <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
              Loading entry…
            </Text>
          </Surface>
        </ScrollView>
      )
    }

    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: "#F8FAFC" }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 20 }}
      >
        <Surface>
          <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
            Entry not found
          </Text>
          <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#475569" }}>
            This entry may have been deleted or has not loaded yet.
          </Text>
        </Surface>
      </ScrollView>
    )
  }

  const currentEntry = entry
  const timeTaken = getTimeTaken(currentEntry.time_taken, currentEntry.start_date, currentEntry.finish_date)

  async function handleMetadataFetch(source: "tmdb" | "omdb") {
    setMetadataLoading(true)

    try {
          const metadata = await fetchMetadata({
            source,
            title: currentEntry.title,
            imdb_id: currentEntry.imdb_id ?? undefined,
            season: currentEntry.season ?? undefined,
            type:
              currentEntry.medium === "TV Show"
                ? "series"
                : currentEntry.medium === "Movie"
                  ? "movie"
                  : undefined,
          })

      const nextConflictFields = getMetadataOverrideFields(currentEntry, metadata)

      if (nextConflictFields.length) {
        setPendingMetadata(metadata)
        setOverrideFields(nextConflictFields)
      } else {
        await updateEntry(currentEntry.id, mergeMetadataIntoDraft(currentEntry, metadata))
      }
    } catch (metadataError) {
      Alert.alert("Metadata fetch failed", metadataError instanceof Error ? metadataError.message : "Unknown error")
    } finally {
      setMetadataLoading(false)
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F8FAFC" }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 40 }}
    >
      <Surface>
        <View style={{ gap: 6 }}>
          <Text selectable style={{ fontSize: 34 }}>
            {currentEntry.poster_url ? "🖼️" : getPlaceholderPoster(currentEntry.type)}
          </Text>
          <Text selectable style={{ fontSize: 24, fontWeight: "700", color: "#0F172A" }}>
            {currentEntry.title}
          </Text>
          <Text selectable style={{ fontSize: 15, lineHeight: 22, color: "#475569" }}>
            {[currentEntry.medium, currentEntry.type, currentEntry.platform].filter(Boolean).join(" • ") ||
              "No classification details"}
          </Text>
        </View>

        <View style={{ flexDirection: "row", gap: 12 }}>
          <Pressable
            onPress={() => router.push(`/media/entry/${currentEntry.id}/edit`)}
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
              Edit
            </Text>
          </Pressable>
          {(currentEntry.status === "Dropped" || currentEntry.status === "On Hold") ? (
            <Pressable
              onPress={() => {
                void restartEntry(currentEntry.id)
              }}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 18,
                borderCurve: "continuous",
                paddingVertical: 14,
                backgroundColor: "#F8FAFC",
              }}
            >
              <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#0F172A" }}>
                Restart
              </Text>
            </Pressable>
          ) : null}
        </View>

        <Pressable
          onPress={() =>
            Alert.alert("Delete entry", `Delete ${currentEntry.title}?`, [
              { style: "cancel", text: "Cancel" },
              {
                style: "destructive",
                text: "Delete",
                onPress: () => {
                  void deleteEntry(currentEntry.id).then(() => router.back())
                },
              },
            ])
          }
          style={{
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderCurve: "continuous",
            paddingVertical: 14,
            backgroundColor: "#FEE2E2",
          }}
        >
          <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#B91C1C" }}>
            Delete
          </Text>
        </Pressable>
      </Surface>

      <Surface>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
          Summary
        </Text>
        <SummaryRow label="Status" value={currentEntry.status} />
        {displayPreferences.showDates ? (
          <>
            <SummaryRow label="Started" value={currentEntry.start_date ? formatDate(currentEntry.start_date) : null} />
            <SummaryRow label="Finished" value={currentEntry.finish_date ? formatDate(currentEntry.finish_date) : null} />
            <SummaryRow
              label="Last watched"
              value={currentEntry.last_watched_at ? formatDate(currentEntry.last_watched_at) : null}
            />
          </>
        ) : null}
        {displayPreferences.showPlatform ? <SummaryRow label="Platform" value={currentEntry.platform} /> : null}
        {displayPreferences.showMedium ? <SummaryRow label="Medium" value={currentEntry.medium} /> : null}
        {displayPreferences.showType ? <SummaryRow label="Type" value={currentEntry.type} /> : null}
        {displayPreferences.showLanguage ? (
          <SummaryRow
            label="Language"
            value={Array.isArray(currentEntry.language) ? currentEntry.language.join(", ") : currentEntry.language ?? null}
          />
        ) : null}
        {displayPreferences.showTimeTaken ? <SummaryRow label="Time taken" value={timeTaken} /> : null}
        {displayPreferences.showAverageRating ? (
          <SummaryRow
            label="Ratings"
            value={
              [
                currentEntry.my_rating ? `Mine ${currentEntry.my_rating}` : null,
                currentEntry.average_rating ? `Avg ${currentEntry.average_rating}` : null,
              ]
                .filter(Boolean)
                .join(" • ") || null
            }
          />
        ) : null}
        <SummaryRow label="Genres" value={currentEntry.genre?.join(", ") ?? null} />
        <SummaryRow label="IMDb ID" value={currentEntry.imdb_id} />
      </Surface>

      {currentEntry.status === "Watching" || currentEntry.status === "Currently Watching" ? (
        <Surface>
          <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
            Quick actions
          </Text>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Pressable
              onPress={() => {
                void updateWatchingProgress(currentEntry.id, "decrement")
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
                Episode -
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                void updateWatchingProgress(currentEntry.id, "increment")
              }}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 18,
                borderCurve: "continuous",
                paddingVertical: 14,
                backgroundColor: "#2563EB",
              }}
            >
              <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#FFFFFF" }}>
                Episode +
              </Text>
            </Pressable>
          </View>
        </Surface>
      ) : null}

      <Surface>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
          Episode history
        </Text>
        {episodeHistory.length === 0 ? (
          <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#475569" }}>
            No episode history recorded yet.
          </Text>
        ) : (
          <View style={{ gap: 12 }}>
            {episodeHistory.map((record, index) => (
              <View
                key={`${record.episode}-${index}`}
                style={{
                  gap: 10,
                  borderRadius: 18,
                  borderCurve: "continuous",
                  padding: 14,
                  backgroundColor: "#F8FAFC",
                }}
              >
                <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#0F172A" }}>
                  Episode {record.episode}
                </Text>
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="YYYY-MM-DD"
                  value={editingDates[index] ?? record.watched_at.slice(0, 10)}
                  onChangeText={(value) =>
                    setEditingDates((current) => ({
                      ...current,
                      [index]: value,
                    }))
                  }
                  style={{
                    borderRadius: 14,
                    borderCurve: "continuous",
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    backgroundColor: "#FFFFFF",
                    fontSize: 15,
                  }}
                />
                <View style={{ flexDirection: "row", gap: 10 }}>
                  <Pressable
                    onPress={() => {
                      void updateWatchingDate(currentEntry.id, {
                        date: editingDates[index] ?? record.watched_at.slice(0, 10),
                        episodeHistoryIndex: index,
                      })
                    }}
                    style={{
                      flex: 1,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 14,
                      borderCurve: "continuous",
                      paddingVertical: 12,
                      backgroundColor: "#DBEAFE",
                    }}
                  >
                    <Text selectable style={{ fontSize: 14, fontWeight: "700", color: "#1D4ED8" }}>
                      Save date
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      void deleteEpisodeHistoryAt(currentEntry.id, index)
                    }}
                    style={{
                      flex: 1,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 14,
                      borderCurve: "continuous",
                      paddingVertical: 12,
                      backgroundColor: "#FEE2E2",
                    }}
                  >
                    <Text selectable style={{ fontSize: 14, fontWeight: "700", color: "#B91C1C" }}>
                      Delete record
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </Surface>

      <Surface>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
          Metadata refresh
        </Text>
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
              {metadataLoading ? "Loading…" : "TMDB"}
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
              {metadataLoading ? "Loading…" : "OMDB"}
            </Text>
          </Pressable>
        </View>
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
          if (!pendingMetadata) {
            return
          }

          void updateEntry(
            currentEntry.id,
            mergeMetadataIntoDraft(currentEntry, pendingMetadata, overrideFields),
          ).then(() => {
            setPendingMetadata(null)
            setOverrideFields([])
          })
        }}
      />

      <Surface>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
          Status history
        </Text>
        {statusHistory.length === 0 ? (
          <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#475569" }}>
            No status changes recorded yet.
          </Text>
        ) : (
          <View style={{ gap: 10 }}>
            {statusHistory.map((item) => (
              <View
                key={item}
                style={{
                  borderRadius: 16,
                  borderCurve: "continuous",
                  padding: 14,
                  backgroundColor: "#F8FAFC",
                }}
              >
                <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#0F172A" }}>
                  {item}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Surface>
    </ScrollView>
  )
}
