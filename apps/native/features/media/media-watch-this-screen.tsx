import { useEffect, useState } from "react"
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native"

import { router } from "expo-router"

import { getPlaceholderPoster } from "@analytics/domain"

import { useMediaDiary } from "@/features/media/media-diary-provider"

export function MediaWatchThisScreen() {
  const { fetchMetadata, setActiveWatchThisEntryId, watchThisEntry } = useMediaDiary()
  const [synopsis, setSynopsis] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let active = true

    async function loadSynopsis() {
      if (!watchThisEntry) {
        return
      }

      setLoading(true)

      try {
        const metadata = await fetchMetadata({
          source: "tmdb",
          title: watchThisEntry.title,
          imdb_id: watchThisEntry.imdb_id ?? undefined,
          season: watchThisEntry.season ?? undefined,
          type:
            watchThisEntry.medium === "TV Show"
              ? "series"
              : watchThisEntry.medium === "Movie"
                ? "movie"
                : undefined,
        })

        if (active) {
          setSynopsis(metadata.plot ?? null)
        }
      } catch {
        if (active) {
          setSynopsis(null)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadSynopsis()

    return () => {
      active = false
    }
  }, [fetchMetadata, watchThisEntry])

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F8FAFC" }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 40 }}
    >
      <View
        style={{
          gap: 14,
          padding: 20,
          borderRadius: 28,
          borderCurve: "continuous",
          backgroundColor: "#FFFFFF",
          boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
        }}
      >
        {!watchThisEntry ? (
          <>
            <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
              No planned item selected
            </Text>
            <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#475569" }}>
              Return to the diary and pick a random planned entry first.
            </Text>
          </>
        ) : (
          <>
            <Text selectable style={{ fontSize: 34 }}>
              {getPlaceholderPoster(watchThisEntry.type)}
            </Text>
            <Text selectable style={{ fontSize: 22, fontWeight: "700", color: "#0F172A" }}>
              {watchThisEntry.title}
            </Text>
            <Text selectable style={{ fontSize: 15, lineHeight: 22, color: "#475569" }}>
              {[watchThisEntry.medium, watchThisEntry.type, watchThisEntry.platform].filter(Boolean).join(" • ")}
            </Text>
            {loading ? <ActivityIndicator color="#2563EB" /> : null}
            <Text selectable style={{ fontSize: 15, lineHeight: 22, color: "#334155" }}>
              {synopsis ?? "No synopsis available from TMDB for this item."}
            </Text>
          </>
        )}
      </View>

      {watchThisEntry ? (
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Pressable
            onPress={() => {
              router.replace(`/media/entry/${watchThisEntry.id}`)
            }}
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 18,
              borderCurve: "continuous",
              paddingVertical: 16,
              backgroundColor: "#2563EB",
            }}
          >
            <Text selectable style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}>
              Open in diary
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setActiveWatchThisEntryId(null)
              router.back()
            }}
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
              Close
            </Text>
          </Pressable>
        </View>
      ) : null}
    </ScrollView>
  )
}
