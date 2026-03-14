import { Pressable, Text, View } from "react-native"

import { Image } from "expo-image"

import { formatDate, getPlaceholderPoster, getTimeTaken, type MediaEntry } from "@analytics/domain"

import { MediaSurface } from "@/features/media/media-surface"
import type { MediaDisplayPreferences } from "@/features/media/media-types"
import {
  MEDIA_CARD_BORDER,
  MEDIA_CARD_RADIUS,
  MEDIA_CARD_SELECTED_BORDER,
  MEDIA_CARD_SELECTED_SHADOW,
  MEDIA_CARD_SHADOW,
  MEDIA_MUTED_SURFACE,
  MEDIA_PRIMARY_TINT,
} from "@/features/media/media-ui"
import { Symbol } from "@/components/symbol"

function renderMetaLabel(entry: MediaEntry) {
  if (entry.status === "Finished") {
    return `Finished ${formatDate(entry.finish_date)}`
  }

  if (entry.status === "Watching" || entry.status === "Currently Watching") {
    return entry.last_watched_at ? `Last watched ${formatDate(entry.last_watched_at)}` : "In progress"
  }

  if (entry.start_date) {
    return `Started ${formatDate(entry.start_date)}`
  }

  return "No date recorded"
}

function MetaPill({ label }: { label: string }) {
  return (
    <View
      style={{
        borderRadius: 999,
        borderCurve: "continuous",
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: MEDIA_MUTED_SURFACE,
      }}
    >
      <Text selectable numberOfLines={1} style={{ fontSize: 12, fontWeight: "600", color: "#0F172A" }}>
        {label}
      </Text>
    </View>
  )
}

function SelectionBadge({ selected }: { selected: boolean }) {
  return (
    <View
      style={{
        width: 24,
        height: 24,
        borderRadius: 999,
        borderCurve: "continuous",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: selected ? 0 : 1.5,
        borderColor: selected ? MEDIA_PRIMARY_TINT : "#94A3B8",
        backgroundColor: selected ? MEDIA_PRIMARY_TINT : "transparent",
      }}
    >
      {selected ? <Symbol name="checkmark" size={12} tintColor="#FFFFFF" weight="semibold" /> : null}
    </View>
  )
}

export function MediaEntryCard({
  displayPreferences,
  entry,
  onPress,
  onToggleSelection,
  selected = false,
  selectionMode = false,
}: {
  displayPreferences: MediaDisplayPreferences
  entry: MediaEntry
  onPress(): void
  onToggleSelection(): void
  selected?: boolean
  selectionMode?: boolean
}) {
  const summaryParts = [
    displayPreferences.showMedium ? entry.medium : null,
    displayPreferences.showType ? entry.type : null,
    displayPreferences.showPlatform ? entry.platform : null,
  ].filter(Boolean)
  const timeTaken = getTimeTaken(entry.time_taken, entry.start_date, entry.finish_date)

  return (
    <Pressable
      accessibilityRole="button"
      onLongPress={onToggleSelection}
      onPress={selectionMode ? onToggleSelection : onPress}
      style={{
        borderRadius: MEDIA_CARD_RADIUS,
        borderCurve: "continuous",
      }}
    >
      <MediaSurface
        style={{
          gap: 14,
          padding: 14,
          borderRadius: MEDIA_CARD_RADIUS,
          borderCurve: "continuous",
          borderColor: selected ? MEDIA_CARD_SELECTED_BORDER : MEDIA_CARD_BORDER,
          boxShadow: selected ? MEDIA_CARD_SELECTED_SHADOW : MEDIA_CARD_SHADOW,
        }}
      >
        <View style={{ flexDirection: "row", gap: 14 }}>
          <View
            style={{
              width: 74,
              height: 106,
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
              <Text selectable style={{ fontSize: 28 }}>
                {getPlaceholderPoster(entry.type)}
              </Text>
            )}
          </View>

          <View style={{ flex: 1, gap: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text selectable numberOfLines={2} style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
                  {entry.title}
                </Text>
                <Text selectable numberOfLines={2} style={{ fontSize: 14, lineHeight: 20, color: "#475569" }}>
                  {summaryParts.length > 0 ? summaryParts.join(" • ") : "No classification details"}
                </Text>
              </View>

              {selectionMode || selected ? <SelectionBadge selected={selected} /> : null}
            </View>

            <View
              style={{
                alignSelf: "flex-start",
                borderRadius: 999,
                borderCurve: "continuous",
                paddingHorizontal: 10,
                paddingVertical: 6,
                backgroundColor: MEDIA_MUTED_SURFACE,
              }}
            >
              <Text
                selectable
                numberOfLines={1}
                style={{ fontSize: 12, fontWeight: "700", color: "#334155" }}
              >
                {entry.status ?? "Uncategorized"}
              </Text>
            </View>

            {displayPreferences.showDates ? (
              <Text selectable numberOfLines={1} style={{ fontSize: 13, lineHeight: 18, color: "#64748B" }}>
                {renderMetaLabel(entry)}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {entry.my_rating ? <MetaPill label={`Rating ${entry.my_rating}/10`} /> : null}
          {displayPreferences.showAverageRating && entry.average_rating ? (
            <MetaPill label={`Avg ${entry.average_rating}/10`} />
          ) : null}
          {displayPreferences.showTimeTaken && timeTaken ? <MetaPill label={timeTaken} /> : null}
          {displayPreferences.showLanguage && entry.language?.[0] ? (
            <MetaPill label={entry.language[0]} />
          ) : null}
        </View>
      </MediaSurface>
    </Pressable>
  )
}
