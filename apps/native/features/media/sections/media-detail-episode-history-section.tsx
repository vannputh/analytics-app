import { Text, TextInput, View } from "react-native"

import type { EpisodeWatchRecord } from "@analytics/domain"

import { MediaButton } from "@/features/media/media-button"
import { MediaDetailSurface } from "@/features/media/components/media-detail-surface"
import {
  MEDIA_DETAIL_BACKGROUND,
  MEDIA_DETAIL_SURFACE_RAISED,
} from "@/features/media/media-ui"

const C = {
  label: "#A1A1AA",
  text: "#FFFFFF",
  textMuted: "#8E8E93",
}

export function MediaDetailEpisodeHistorySection({
  editingDates,
  episodeHistory,
  onChangeDate,
  onDeleteRecord,
  onSaveDate,
}: {
  editingDates: Record<number, string>
  episodeHistory: EpisodeWatchRecord[]
  onChangeDate(index: number, value: string): void
  onDeleteRecord(index: number): void
  onSaveDate(index: number, value: string): void
}) {
  return (
    <MediaDetailSurface>
      <Text selectable style={{ fontSize: 17, fontWeight: "600", color: C.text }}>
        Episode history
      </Text>

      {episodeHistory.length === 0 ? (
        <Text selectable style={{ fontSize: 15, lineHeight: 22, color: C.label }}>
          No episode history recorded yet.
        </Text>
      ) : (
        <View style={{ gap: 12 }}>
          {episodeHistory.map((record, index) => (
            <View
              key={`${record.episode}-${index}`}
              style={{
                gap: 10,
                borderRadius: 14,
                borderCurve: "continuous",
                padding: 14,
                backgroundColor: MEDIA_DETAIL_SURFACE_RAISED,
              }}
            >
              <Text selectable style={{ fontSize: 15, fontWeight: "600", color: C.text }}>
                Episode {record.episode}
              </Text>
              <TextInput
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={C.textMuted}
                value={editingDates[index] ?? record.watched_at.slice(0, 10)}
                onChangeText={(value) => onChangeDate(index, value)}
                style={{
                  borderRadius: 12,
                  borderCurve: "continuous",
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  backgroundColor: MEDIA_DETAIL_BACKGROUND,
                  fontSize: 15,
                  color: C.text,
                }}
              />
              <View style={{ flexDirection: "row", gap: 10 }}>
                <MediaButton
                  label="Save date"
                  onPress={() => onSaveDate(index, editingDates[index] ?? record.watched_at.slice(0, 10))}
                  size="compact"
                  style={{ flex: 1 }}
                  tone="dark"
                  variant="primary"
                />
                <MediaButton
                  label="Delete record"
                  onPress={() => onDeleteRecord(index)}
                  size="compact"
                  style={{ flex: 1 }}
                  tone="dark"
                  variant="destructive"
                />
              </View>
            </View>
          ))}
        </View>
      )}
    </MediaDetailSurface>
  )
}
