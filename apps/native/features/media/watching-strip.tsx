import { useState } from "react"
import { Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from "react-native"

import * as Haptics from "expo-haptics"
import { Image } from "expo-image"

import { formatDate, getPlaceholderPoster, type MediaEntry } from "@analytics/domain"

import {
  MEDIA_CARD_BACKGROUND,
  MEDIA_CARD_BORDER,
  MEDIA_CARD_RADIUS,
  MEDIA_CARD_SHADOW,
  MEDIA_MUTED_SURFACE,
  MEDIA_PRIMARY_TINT,
} from "@/features/media/media-ui"

function WatchingStripCard({
  cardWidth,
  entry,
  onDecrement,
  onEditDate,
  onIncrement,
  onOpen,
}: {
  cardWidth: number
  entry: MediaEntry
  onDecrement(): Promise<unknown>
  onEditDate(date: string): Promise<unknown>
  onIncrement(): Promise<unknown>
  onOpen(): void
}) {
  const [editingDate, setEditingDate] = useState(false)
  const [dateValue, setDateValue] = useState(entry.last_watched_at?.slice(0, 10) ?? "")
  const episodesWatched = entry.episodes_watched ?? 0
  const totalEpisodes = entry.episodes ?? null
  const hasEpisodeCount = Boolean(totalEpisodes && totalEpisodes > 0)
  const progressText = hasEpisodeCount
    ? `${episodesWatched}/${totalEpisodes} episodes`
    : entry.length || "No progress details"
  const progressValue = hasEpisodeCount
    ? Math.max(0, Math.min(1, episodesWatched / (totalEpisodes ?? 1)))
    : 0

  return (
    <View
      style={{
        width: cardWidth,
        gap: 14,
        padding: 14,
        borderRadius: MEDIA_CARD_RADIUS,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: MEDIA_CARD_BORDER,
        backgroundColor: MEDIA_CARD_BACKGROUND,
        boxShadow: MEDIA_CARD_SHADOW,
      }}
    >
      <Pressable onPress={onOpen} style={{ flexDirection: "row", gap: 14 }}>
        <View
          style={{
            width: 84,
            height: 120,
            borderRadius: 18,
            borderCurve: "continuous",
            overflow: "hidden",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#E2E8F0",
          }}
        >
          {entry.poster_url ? (
            <Image source={entry.poster_url} style={{ width: "100%", height: "100%" }} contentFit="cover" />
          ) : (
            <Text selectable style={{ fontSize: 30 }}>
              {getPlaceholderPoster(entry.type)}
            </Text>
          )}
        </View>

        <View style={{ flex: 1, gap: 8 }}>
          <View style={{ gap: 4 }}>
            <Text selectable numberOfLines={2} style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
              {entry.title}
            </Text>
            <Text selectable numberOfLines={2} style={{ fontSize: 14, lineHeight: 20, color: "#475569" }}>
              {progressText}
            </Text>
          </View>

          {hasEpisodeCount ? (
            <View style={{ gap: 6 }}>
              <View
                style={{
                  height: 7,
                  borderRadius: 999,
                  borderCurve: "continuous",
                  overflow: "hidden",
                  backgroundColor: MEDIA_MUTED_SURFACE,
                }}
              >
                <View
                  style={{
                    width: `${progressValue * 100}%`,
                    height: "100%",
                    backgroundColor: MEDIA_PRIMARY_TINT,
                  }}
                />
              </View>
              <Text
                selectable
                style={{ fontSize: 12, lineHeight: 16, color: "#64748B", fontVariant: ["tabular-nums"] }}
              >
                {Math.round(progressValue * 100)}% complete
              </Text>
            </View>
          ) : null}

          <Text selectable numberOfLines={1} style={{ fontSize: 13, lineHeight: 18, color: "#64748B" }}>
            {entry.last_watched_at ? `Last watched ${formatDate(entry.last_watched_at)}` : "No recent watch date"}
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={() => {
          void Haptics.selectionAsync()
          void onIncrement()
        }}
        style={{
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 16,
          borderCurve: "continuous",
          paddingVertical: 13,
          backgroundColor: MEDIA_PRIMARY_TINT,
        }}
      >
        <Text selectable style={{ fontSize: 14, fontWeight: "700", color: "#FFFFFF" }}>
          Next episode
        </Text>
      </Pressable>

      {editingDate ? (
        <View style={{ gap: 10 }}>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            value={dateValue}
            onChangeText={setDateValue}
            placeholder="YYYY-MM-DD"
            style={{
              borderRadius: 16,
              borderCurve: "continuous",
              backgroundColor: MEDIA_MUTED_SURFACE,
              paddingHorizontal: 14,
              paddingVertical: 12,
              fontSize: 15,
              color: "#0F172A",
            }}
          />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Pressable
              onPress={() => {
                void onEditDate(dateValue)
                setEditingDate(false)
              }}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 16,
                borderCurve: "continuous",
                paddingVertical: 12,
                backgroundColor: "#DBEAFE",
              }}
            >
              <Text selectable style={{ fontSize: 13, fontWeight: "700", color: "#1D4ED8" }}>
                Save date
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setEditingDate(false)
                setDateValue(entry.last_watched_at?.slice(0, 10) ?? "")
              }}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 16,
                borderCurve: "continuous",
                paddingVertical: 12,
                backgroundColor: MEDIA_MUTED_SURFACE,
              }}
            >
              <Text selectable style={{ fontSize: 13, fontWeight: "700", color: "#334155" }}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Pressable
            onPress={() => {
              void Haptics.selectionAsync()
              void onDecrement()
            }}
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 16,
              borderCurve: "continuous",
              paddingVertical: 12,
              backgroundColor: MEDIA_MUTED_SURFACE,
            }}
          >
            <Text selectable style={{ fontSize: 13, fontWeight: "700", color: "#334155" }}>
              Undo
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setEditingDate(true)}
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 16,
              borderCurve: "continuous",
              paddingVertical: 12,
              backgroundColor: MEDIA_MUTED_SURFACE,
            }}
          >
            <Text selectable style={{ fontSize: 13, fontWeight: "700", color: "#334155" }}>
              Edit date
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  )
}

export function WatchingStrip({
  entries,
  loading,
  onDecrement,
  onEditDate,
  onIncrement,
  onOpenEntry,
}: {
  entries: MediaEntry[]
  loading: boolean
  onDecrement(entryId: string): Promise<unknown>
  onEditDate(entryId: string, date: string): Promise<unknown>
  onIncrement(entryId: string): Promise<unknown>
  onOpenEntry(entryId: string): void
}) {
  const { width } = useWindowDimensions()
  const cardWidth = Math.max(264, Math.min(320, width - 92))

  if (!loading && entries.length === 0) {
    return null
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 14, paddingRight: 8 }}
    >
      {loading
        ? Array.from({ length: 3 }).map((_, index) => (
            <View
              key={index}
              style={{
                width: cardWidth,
                height: 264,
                borderRadius: MEDIA_CARD_RADIUS,
                borderCurve: "continuous",
                borderWidth: 1,
                borderColor: MEDIA_CARD_BORDER,
                backgroundColor: MEDIA_CARD_BACKGROUND,
              }}
            />
          ))
        : entries.map((entry) => (
            <WatchingStripCard
              key={entry.id}
              cardWidth={cardWidth}
              entry={entry}
              onOpen={() => onOpenEntry(entry.id)}
              onIncrement={() => onIncrement(entry.id)}
              onDecrement={() => onDecrement(entry.id)}
              onEditDate={(date) => onEditDate(entry.id, date)}
            />
          ))}
    </ScrollView>
  )
}
