import { PlatformColor, Text, View } from "react-native"

import { MediaButton } from "@/features/media/media-button"
import { MediaSurface } from "@/features/media/media-surface"

export function MediaSelectionToolbar({
  onBatchEdit,
  onBatchFetchMetadata,
  onDone,
  selectedCount,
}: {
  onBatchEdit(): void
  onBatchFetchMetadata(): void
  onDone(): void
  selectedCount: number
}) {
  const actionsDisabled = selectedCount === 0

  return (
    <MediaSurface
      glass
      style={{
        position: "absolute",
        left: 16,
        right: 16,
        bottom: 16,
        gap: 14,
        padding: 16,
        borderRadius: 28,
        borderCurve: "continuous",
        boxShadow: "0 18px 48px rgba(15, 23, 42, 0.22)",
      }}
    >
      <View style={{ gap: 3 }}>
        <Text selectable style={{ fontSize: 16, fontWeight: "700", color: PlatformColor("label") }}>
          {selectedCount} selected
        </Text>
        <Text selectable style={{ fontSize: 13, lineHeight: 18, color: PlatformColor("secondaryLabel") }}>
          Batch actions apply to watched, queued, paused, and dropped entries.
        </Text>
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <MediaButton
          disabled={actionsDisabled}
          label="Batch edit"
          onPress={onBatchEdit}
          style={{ flex: 1 }}
          variant="glass"
        />
        <MediaButton
          disabled={actionsDisabled}
          label="Fetch metadata"
          onPress={onBatchFetchMetadata}
          style={{ flex: 1 }}
          variant="glass"
        />
      </View>

      <MediaButton label="Done" onPress={onDone} variant="secondary" />
    </MediaSurface>
  )
}
