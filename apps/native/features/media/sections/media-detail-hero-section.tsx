import { Text, View } from "react-native"

import { Image } from "expo-image"

import type { MediaEntry } from "@analytics/domain"

import { Symbol } from "@/components/symbol"
import { MediaButton } from "@/features/media/media-button"
import { MediaDetailSurface } from "@/features/media/components/media-detail-surface"
import { MEDIA_DETAIL_SURFACE_RAISED } from "@/features/media/media-ui"

const C = {
  label: "#A1A1AA",
  text: "#FFFFFF",
  textMuted: "#8E8E93",
}

export function MediaDetailHeroSection({
  entry,
  onDelete,
  onEdit,
  onRestart,
}: {
  entry: MediaEntry
  onDelete(): void
  onEdit(): void
  onRestart(): void
}) {
  return (
    <MediaDetailSurface>
      <View style={{ gap: 12 }}>
        {entry.poster_url ? (
          <Image source={entry.poster_url} style={{ width: 100, height: 148, borderRadius: 12 }} contentFit="cover" />
        ) : (
          <View
            style={{
              width: 100,
              height: 148,
              borderRadius: 12,
              borderCurve: "continuous",
              backgroundColor: MEDIA_DETAIL_SURFACE_RAISED,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Symbol name="film" size={28} tintColor={C.textMuted} weight="medium" />
          </View>
        )}

        <View style={{ gap: 6 }}>
          <Text selectable style={{ fontSize: 28, fontWeight: "700", letterSpacing: -0.6, color: C.text }}>
            {entry.title}
          </Text>
          <Text selectable style={{ fontSize: 15, lineHeight: 22, color: C.label }}>
            {[entry.medium, entry.type, entry.platform].filter(Boolean).join(" • ") || "No classification details"}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <MediaButton label="Edit" onPress={onEdit} style={{ flex: 1 }} tone="dark" variant="primary" />

        {entry.status === "Dropped" || entry.status === "On Hold" ? (
          <MediaButton label="Restart" onPress={onRestart} style={{ flex: 1 }} tone="dark" variant="secondary" />
        ) : null}
      </View>

      <MediaButton label="Delete" onPress={onDelete} tone="dark" variant="destructive" />
    </MediaDetailSurface>
  )
}
