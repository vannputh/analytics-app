import { PlatformColor, Text, View } from "react-native"

import type { MediaEntry } from "@analytics/domain"

import { MediaEntryCard } from "@/features/media/media-entry-card"
import { MediaSurface } from "@/features/media/media-surface"
import type { MediaDisplayPreferences } from "@/features/media/media-types"

export function MediaHoldDroppedSection({
  emptyLabel = "No paused or dropped entries yet.",
  displayPreferences,
  entries,
  onOpenEntry,
  onToggleSelection,
  selectedEntryIds,
  selectionMode,
}: {
  emptyLabel?: string
  displayPreferences: MediaDisplayPreferences
  entries: MediaEntry[]
  onOpenEntry(entryId: string): void
  onToggleSelection(entryId: string): void
  selectedEntryIds: string[]
  selectionMode: boolean
}) {
  const selectedIds = new Set(selectedEntryIds)

  return (
    <View style={{ gap: 12 }}>
      {entries.length > 0 ? (
        entries.map((entry) => (
          <MediaEntryCard
            key={entry.id}
            displayPreferences={displayPreferences}
            entry={entry}
            onPress={() => onOpenEntry(entry.id)}
            onToggleSelection={() => onToggleSelection(entry.id)}
            selected={selectedIds.has(entry.id)}
            selectionMode={selectionMode}
          />
        ))
      ) : (
        <MediaSurface glass>
          <Text selectable style={{ fontSize: 14, lineHeight: 20, color: PlatformColor("secondaryLabel") }}>
            {emptyLabel}
          </Text>
        </MediaSurface>
      )}
    </View>
  )
}
