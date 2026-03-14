import { PlatformColor, Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native"

import * as Haptics from "expo-haptics"
import { Image } from "expo-image"

import { formatRelativeTime, getPlaceholderPoster, type MediaEntry } from "@analytics/domain"

import { AdaptiveGlass } from "@/components/adaptive-glass"
import { Symbol } from "@/components/symbol"
import {
  MEDIA_CARD_BORDER,
  MEDIA_CARD_RADIUS,
  MEDIA_CARD_SHADOW,
} from "@/features/media/media-ui"

function formatMonthDay(date: string | null | undefined) {
  if (!date) {
    return "No date"
  }

  try {
    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) {
      return "No date"
    }

    return parsed.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
    })
  } catch {
    return "No date"
  }
}

function GlassChip({ label }: { label: string }) {
  return (
    <AdaptiveGlass
      style={{
        borderRadius: 999,
        borderCurve: "continuous",
        paddingHorizontal: 12,
        paddingVertical: 7,
      }}
    >
      <Text selectable numberOfLines={1} style={{ fontSize: 12, fontWeight: "700", color: PlatformColor("label") }}>
        {label}
      </Text>
    </AdaptiveGlass>
  )
}

function WatchingStripCard({
  artworkHeight,
  cardWidth,
  entry,
  onIncrement,
  onOpen,
}: {
  artworkHeight: number
  cardWidth: number
  entry: MediaEntry
  onIncrement(): Promise<unknown>
  onOpen(): void
}) {
  const episodesWatched = entry.episodes_watched ?? 0
  const totalEpisodes = entry.episodes ?? null
  const hasEpisodeCount = Boolean(totalEpisodes && totalEpisodes > 0)
  const progressValue = hasEpisodeCount
    ? Math.max(0, Math.min(1, episodesWatched / (totalEpisodes ?? 1)))
    : 0
  const progressPercentLabel = hasEpisodeCount ? `${Math.round(progressValue * 100)}%` : "--"
  const overlayTimestamp = entry.last_watched_at ? formatRelativeTime(entry.last_watched_at) : "No recent watch date"
  const footerDateLabel = formatMonthDay(entry.last_watched_at)
  const actionLabel = hasEpisodeCount ? "Add Progress" : "Update"

  return (
    <View
      style={{
        width: cardWidth,
        height: artworkHeight,
        borderRadius: MEDIA_CARD_RADIUS,
        borderCurve: "continuous",
        overflow: "hidden",
        borderWidth: 1,
        borderColor: MEDIA_CARD_BORDER,
        boxShadow: MEDIA_CARD_SHADOW,
        backgroundColor: "#E2E8F0",
      }}
    >
      {/* Full-height poster */}
      <Pressable
        accessibilityRole="button"
        onPress={onOpen}
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      >
        {entry.poster_url ? (
          <Image source={entry.poster_url} style={{ width: "100%", height: "100%" }} contentFit="cover" />
        ) : (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <Text selectable style={{ fontSize: 96 }}>
              {getPlaceholderPoster(entry.type)}
            </Text>
          </View>
        )}
      </Pressable>

      {/* Season chip — top left */}
      {entry.season ? (
        <View style={{ position: "absolute", top: 16, left: 16, flexDirection: "row", gap: 8 }}>
          <GlassChip label={entry.season} />
        </View>
      ) : null}

      {/* Glass bottom overlay panel */}
      <AdaptiveGlass
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: 18,
          gap: 14,
          borderTopLeftRadius: 0,
          borderTopRightRadius: 0,
        }}
        blurTint="systemThinMaterial"
        blurIntensity={90}
      >
        {/* Title + timestamp */}
        <View style={{ gap: 8 }}>
          <Text
            selectable
            numberOfLines={2}
            style={{ fontSize: 19, lineHeight: 24, fontWeight: "800", color: PlatformColor("label") }}
          >
            {entry.title}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Symbol name="clock" size={13} tintColor={PlatformColor("secondaryLabel")} />
            <Text
              selectable
              numberOfLines={1}
              style={{ fontSize: 12, lineHeight: 16, color: PlatformColor("secondaryLabel") }}
            >
              {overlayTimestamp}
            </Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={{ gap: 7 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text selectable style={{ fontSize: 12, fontWeight: "600", color: PlatformColor("secondaryLabel") }}>
              Progress
            </Text>
            <Text
              selectable
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: PlatformColor("secondaryLabel"),
                fontVariant: ["tabular-nums"],
              }}
            >
              {progressPercentLabel}
            </Text>
          </View>
          <View
            style={{
              height: 4,
              borderRadius: 999,
              overflow: "hidden",
              backgroundColor: "rgba(128,128,128,0.25)",
            }}
          >
            <View
              style={{
                width: `${progressValue * 100}%`,
                height: "100%",
                borderRadius: 999,
                backgroundColor: PlatformColor("label"),
              }}
            />
          </View>
        </View>

        {/* Footer row: last watched + Add Progress button */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <View style={{ flex: 1, gap: 1 }}>
            <Text selectable style={{ fontSize: 11, fontWeight: "600", color: PlatformColor("tertiaryLabel") }}>
              Last watched
            </Text>
            <Text selectable style={{ fontSize: 15, fontWeight: "700", color: PlatformColor("label") }}>
              {footerDateLabel}
            </Text>
          </View>

          <AdaptiveGlass
            isInteractive
            style={{ borderRadius: 14, borderCurve: "continuous" }}
          >
            <Pressable
              onPress={() => {
                void Haptics.selectionAsync()
                void onIncrement()
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 7,
                paddingHorizontal: 16,
                paddingVertical: 12,
              }}
            >
              <Symbol name="plus" size={14} tintColor={PlatformColor("label")} weight="semibold" />
              <Text selectable style={{ fontSize: 14, fontWeight: "800", color: PlatformColor("label") }}>
                {actionLabel}
              </Text>
            </Pressable>
          </AdaptiveGlass>
        </View>
      </AdaptiveGlass>
    </View>
  )
}

function WatchingStripSkeleton({
  artworkHeight,
  cardWidth,
}: {
  artworkHeight: number
  cardWidth: number
}) {
  return (
    <View
      style={{
        width: cardWidth,
        height: artworkHeight,
        borderRadius: MEDIA_CARD_RADIUS,
        borderCurve: "continuous",
        overflow: "hidden",
        backgroundColor: "#E2E8F0",
        borderWidth: 1,
        borderColor: MEDIA_CARD_BORDER,
      }}
    >
      {/* Skeleton shimmer at bottom */}
      <AdaptiveGlass
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: 18,
          gap: 14,
        }}
        blurTint="systemThinMaterial"
        blurIntensity={90}
      >
        <View style={{ gap: 8 }}>
          <View style={{ width: "70%", height: 20, borderRadius: 8, backgroundColor: "rgba(128,128,128,0.2)" }} />
          <View style={{ width: "45%", height: 14, borderRadius: 6, backgroundColor: "rgba(128,128,128,0.15)" }} />
        </View>
        <View style={{ height: 4, borderRadius: 999, backgroundColor: "rgba(128,128,128,0.2)" }} />
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ gap: 4 }}>
            <View style={{ width: 72, height: 11, borderRadius: 999, backgroundColor: "rgba(128,128,128,0.15)" }} />
            <View style={{ width: 60, height: 16, borderRadius: 6, backgroundColor: "rgba(128,128,128,0.2)" }} />
          </View>
          <View
            style={{
              width: 110,
              height: 42,
              borderRadius: 14,
              borderCurve: "continuous",
              backgroundColor: "rgba(128,128,128,0.2)",
            }}
          />
        </View>
      </AdaptiveGlass>
    </View>
  )
}

export function WatchingStrip({
  entries,
  loading,
  onIncrement,
  onOpenEntry,
}: {
  entries: MediaEntry[]
  loading: boolean
  onIncrement(entryId: string): Promise<unknown>
  onOpenEntry(entryId: string): void
}) {
  const { width } = useWindowDimensions()
  const cardWidth = Math.max(304, Math.min(360, Math.round(width * 0.8)))
  const artworkHeight = Math.max(420, Math.round(cardWidth * 1.4))

  if (!loading && entries.length === 0) {
    return null
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 16, paddingRight: 10, paddingBottom: 2 }}
    >
      {loading
        ? Array.from({ length: 3 }).map((_, index) => (
            <WatchingStripSkeleton key={index} artworkHeight={artworkHeight} cardWidth={cardWidth} />
          ))
        : entries.map((entry) => (
            <WatchingStripCard
              key={entry.id}
              artworkHeight={artworkHeight}
              cardWidth={cardWidth}
              entry={entry}
              onOpen={() => onOpenEntry(entry.id)}
              onIncrement={() => onIncrement(entry.id)}
            />
          ))}
    </ScrollView>
  )
}
