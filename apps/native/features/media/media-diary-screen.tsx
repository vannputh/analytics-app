import { PlatformColor, RefreshControl, View } from "react-native"

import { router } from "expo-router"

import { useMediaDiary } from "@/features/media/media-diary-provider"
import { MediaSelectionToolbar } from "@/features/media/media-selection-toolbar"
import { MediaScreenScrollView } from "@/features/media/primitives/media-screen-scroll-view"
import { MediaDiaryActiveAreaPanel } from "@/features/media/sections/media-diary-active-area-panel"
import { MediaDiaryAreaSwitcher } from "@/features/media/sections/media-diary-area-switcher"
import { MediaDiaryEmptyState } from "@/features/media/sections/media-diary-empty-state"
import {
  MEDIA_LAYOUT_SIDE_PADDING,
  MEDIA_PRIMARY_TINT,
} from "@/features/media/media-ui"

export function MediaDiaryScreen() {
  const {
    activeArea,
    allEntries,
    batchFetchMetadata,
    diaryEntries,
    displayPreferences,
    error,
    loading,
    refreshing,
    refreshEntries,
    selectedEntries,
    selectedEntryIds,
    selectionMode,
    setActiveArea,
    setSelectionMode,
    toggleEntrySelection,
    updateWatchingProgress,
    watchedEntries,
  } = useMediaDiary()

  function openEntry(entryId: string) {
    router.push(`/media/entry/${entryId}`)
  }

  return (
    <>
      <MediaScreenScrollView
        style={{ backgroundColor: PlatformColor("systemGroupedBackground") }}
        contentContainerStyle={{
          paddingBottom: selectionMode ? 208 : 42,
          gap: 24,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={MEDIA_PRIMARY_TINT}
            onRefresh={() => {
              void refreshEntries()
            }}
          />
        }
      >
        {loading && allEntries.length === 0 ? (
          <>
            <MediaDiaryAreaSwitcher activeArea={activeArea} onChange={setActiveArea} />
            <MediaDiaryActiveAreaPanel
              activeArea={activeArea}
              diaryEntries={diaryEntries}
              displayPreferences={displayPreferences}
              loading
              onIncrementWatching={(entryId) => updateWatchingProgress(entryId, "increment")}
              onOpenEntry={openEntry}
              onToggleSelection={toggleEntrySelection}
              selectedEntryIds={selectedEntryIds}
              selectionMode={selectionMode}
              watchedEntries={watchedEntries}
            />
          </>
        ) : allEntries.length === 0 ? (
          <MediaDiaryEmptyState error={error} loading={loading} />
        ) : (
          <>
            <MediaDiaryAreaSwitcher activeArea={activeArea} onChange={setActiveArea} />
            <MediaDiaryActiveAreaPanel
              activeArea={activeArea}
              diaryEntries={diaryEntries}
              displayPreferences={displayPreferences}
              loading={loading && allEntries.length === 0}
              onIncrementWatching={(entryId) => updateWatchingProgress(entryId, "increment")}
              onOpenEntry={openEntry}
              onToggleSelection={toggleEntrySelection}
              selectedEntryIds={selectedEntryIds}
              selectionMode={selectionMode}
              watchedEntries={watchedEntries}
            />
          </>
        )}
      </MediaScreenScrollView>

      {selectionMode ? (
        <View
          pointerEvents="box-none"
          style={{
            position: "absolute",
            left: MEDIA_LAYOUT_SIDE_PADDING,
            right: MEDIA_LAYOUT_SIDE_PADDING,
            bottom: 16,
          }}
        >
          <MediaSelectionToolbar
            onBatchEdit={() => router.push("/media/batch-edit")}
            onBatchFetchMetadata={() => {
              void batchFetchMetadata()
            }}
            onDone={() => setSelectionMode(false)}
            selectedCount={selectedEntries.length}
          />
        </View>
      ) : null}
    </>
  )
}
