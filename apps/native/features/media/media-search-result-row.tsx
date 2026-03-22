import { PlatformColor, Pressable, Text, View } from "react-native"

import { Image } from "expo-image"

import { getPlaceholderPoster, type MediaEntrySearchResult } from "@analytics/domain"

import { AdaptiveGlass } from "@/components/adaptive-glass"
import { MediaPill } from "@/features/media/primitives/media-pill"
import { MediaSurface } from "@/features/media/media-surface"

function SearchPoster({ posterUrl, type }: { posterUrl: string | null; type: string | null }) {
  if (posterUrl) {
    return (
      <Image
        source={posterUrl}
        style={{
          width: 52,
          height: 72,
          borderRadius: 14,
        }}
        contentFit="cover"
      />
    )
  }

  return (
    <AdaptiveGlass
      style={{
        width: 52,
        height: 72,
        borderRadius: 14,
        borderCurve: "continuous",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text selectable style={{ fontSize: 28 }}>
        {getPlaceholderPoster(type)}
      </Text>
    </AdaptiveGlass>
  )
}

export function MediaSearchResultRow({
  onPress,
  result,
}: {
  onPress(): void
  result: MediaEntrySearchResult
}) {
  const entry = result.entry
  const subtitle = [entry.medium, entry.type, entry.platform].filter(Boolean).join(" • ")

  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      <MediaSurface glass shadow={false} style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <SearchPoster posterUrl={entry.poster_url ?? null} type={entry.type ?? null} />

        <View style={{ flex: 1, gap: 6 }}>
          <Text selectable numberOfLines={2} style={{ fontSize: 16, fontWeight: "700", color: PlatformColor("label") }}>
            {entry.title}
          </Text>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <MediaPill label={entry.status ?? "Uncategorized"} muted />

            <Text selectable style={{ fontSize: 12, color: PlatformColor("tertiaryLabel") }}>
              {result.matchKind === "secondary-field" ? `Matched ${result.matchedField}` : "Title match"}
            </Text>
          </View>

          {subtitle ? (
            <Text selectable numberOfLines={1} style={{ fontSize: 13, color: PlatformColor("secondaryLabel") }}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </MediaSurface>
    </Pressable>
  )
}
