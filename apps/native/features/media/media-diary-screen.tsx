import { useMemo, useState } from "react"
import {
  ActivityIndicator,
  PlatformColor,
  Pressable,
  SectionList,
  Text,
  View,
} from "react-native"

import { router } from "expo-router"

import type { MediaEntry } from "@analytics/domain"

import { MediaSurface } from "@/features/media/media-surface"
import { MediaEntryCard } from "@/features/media/media-entry-card"
import { useMediaDiary } from "@/features/media/media-diary-provider"
import {
  MEDIA_CARD_BORDER,
  MEDIA_CARD_RADIUS,
  MEDIA_PAGE_BACKGROUND,
  MEDIA_PRIMARY_TINT,
} from "@/features/media/media-ui"
import { WatchingStrip } from "@/features/media/watching-strip"
import { Symbol } from "@/components/symbol"
import { AdaptiveGlass } from "@/components/adaptive-glass"

interface MediaDiarySection {
  data: MediaEntry[]
  emptyMessage: string
  key: "watched" | "planned" | "holdAndDropped"
  title: string
}

function countActiveFilters(filters: ReturnType<typeof useMediaDiary>["filters"]) {
  let count = 0

  if (filters.dateFrom) count += 1
  if (filters.dateTo) count += 1
  count += filters.genres.length
  count += filters.mediums.length
  count += filters.languages.length
  count += filters.platforms.length
  count += filters.statuses.length
  count += filters.types.length

  return count
}

function SectionHeading({
  actionLabel,
  collapsed,
  count,
  icon,
  iconTint,
  onActionPress,
  onToggle,
  subtitle,
  title,
}: {
  actionLabel?: string
  collapsed: boolean
  count: number
  icon: string
  iconTint: string
  onActionPress?(): void
  onToggle(): void
  subtitle: string
  title: string
}) {
  return (
    <MediaSurface glass style={{ borderRadius: 20, borderCurve: "continuous" }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 12 }}>
          {/* Glass icon circle */}
          <AdaptiveGlass
            style={{
              width: 34,
              height: 34,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 999,
              borderCurve: "continuous",
            }}
          >
            <Symbol name={icon} size={18} tintColor={iconTint} />
          </AdaptiveGlass>

          <View style={{ flex: 1, gap: 3 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text selectable style={{ fontSize: 18, fontWeight: "800", color: PlatformColor("label") }}>
                {title}
              </Text>
              {/* Glass count badge */}
              <AdaptiveGlass
                style={{
                  minWidth: 26,
                  height: 26,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 999,
                  borderCurve: "continuous",
                  paddingHorizontal: 8,
                }}
              >
                <Text
                  selectable
                  style={{ fontSize: 12, fontWeight: "800", color: PlatformColor("secondaryLabel"), fontVariant: ["tabular-nums"] }}
                >
                  {count}
                </Text>
              </AdaptiveGlass>
            </View>
            <Text
              selectable
              style={{ fontSize: 13, lineHeight: 18, color: PlatformColor("secondaryLabel"), fontVariant: ["tabular-nums"] }}
            >
              {subtitle}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          {/* Glass "Watch this" action button */}
          {actionLabel && onActionPress ? (
            <AdaptiveGlass
              isInteractive
              style={{ borderRadius: 999, borderCurve: "continuous" }}
            >
              <Pressable
                accessibilityRole="button"
                onPress={onActionPress}
                style={{ paddingHorizontal: 13, paddingVertical: 8 }}
              >
                <Text selectable style={{ fontSize: 13, fontWeight: "700", color: PlatformColor("label") }}>
                  {actionLabel}
                </Text>
              </Pressable>
            </AdaptiveGlass>
          ) : null}

          {/* Glass collapse chevron button */}
          <AdaptiveGlass
            isInteractive
            style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: 999, borderCurve: "continuous" }}
          >
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={onToggle}
              style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center" }}
            >
              <Symbol name={collapsed ? "chevron.down" : "chevron.up"} size={13} tintColor={PlatformColor("secondaryLabel")} />
            </Pressable>
          </AdaptiveGlass>
        </View>
      </View>
    </MediaSurface>
  )
}

export function MediaDiaryScreen() {
  const {
    allEntries,
    batchFetchMetadata,
    diaryEntries,
    displayPreferences,
    error,
    filteredWatched,
    filters,
    loading,
    refreshing,
    refreshEntries,
    searchQuery,
    selectedEntries,
    selectionMode,
    setActiveWatchThisEntryId,
    setSelectionMode,
    toggleEntrySelection,
    updateWatchingProgress,
  } = useMediaDiary()

  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({
    holdAndDropped: false,
    planned: false,
    watched: false,
    watching: false,
  })

  const activeFilterCount = countActiveFilters(filters)

  const sections = useMemo<MediaDiarySection[]>(
    () => [
      {
        key: "watched",
        title: "Watched",
        data: collapsedSections.watched ? [] : filteredWatched,
        emptyMessage: "No watched entries match the current search or filters.",
      },
      {
        key: "planned",
        title: "Planned",
        data: collapsedSections.planned ? [] : diaryEntries.planned,
        emptyMessage: "No planned entries yet.",
      },
      {
        key: "holdAndDropped",
        title: "On Hold & Dropped",
        data: collapsedSections.holdAndDropped ? [] : diaryEntries.holdAndDropped,
        emptyMessage: "No paused or dropped entries yet.",
      },
    ],
    [collapsedSections, diaryEntries.holdAndDropped, diaryEntries.planned, filteredWatched],
  )

  function toggleSection(key: keyof typeof collapsedSections) {
    setCollapsedSections((current) => ({
      ...current,
      [key]: !current[key],
    }))
  }

  function openEntry(entryId: string) {
    router.push(`/media/entry/${entryId}`)
  }

  function buildWatchedSubtitle() {
    const parts = [`${filteredWatched.length} ${filteredWatched.length === 1 ? "result" : "results"}`]

    if (searchQuery.trim()) {
      parts.push("search active")
    }

    if (activeFilterCount > 0) {
      parts.push(`${activeFilterCount} ${activeFilterCount === 1 ? "filter" : "filters"}`)
    }

    return parts.join(" • ")
  }

  function buildSectionSubtitle(key: MediaDiarySection["key"]) {
    if (key === "watched") {
      return buildWatchedSubtitle()
    }

    if (key === "planned") {
      return `${diaryEntries.planned.length} ${diaryEntries.planned.length === 1 ? "entry" : "entries"}`
    }

    return `${diaryEntries.holdAndDropped.length} ${diaryEntries.holdAndDropped.length === 1 ? "entry" : "entries"}`
  }

  function buildWatchingSubtitle() {
    if (diaryEntries.watching.length === 0) {
      return "No titles currently in progress"
    }

    return "Resume quickly and log progress"
  }

  return (
    <>
      <SectionList
        style={{ flex: 1, backgroundColor: MEDIA_PAGE_BACKGROUND }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 12,
          paddingBottom: selectionMode ? 208 : 42,
        }}
        stickySectionHeadersEnabled={false}
        sections={sections}
        keyExtractor={(item) => item.id}
        refreshing={refreshing}
        onRefresh={() => {
          void refreshEntries()
        }}
        renderItem={({ item }) => (
          <MediaEntryCard
            displayPreferences={displayPreferences}
            entry={item}
            onPress={() => openEntry(item.id)}
            onToggleSelection={() => toggleEntrySelection(item.id)}
            selected={selectedEntries.some((entry) => entry.id === item.id)}
            selectionMode={selectionMode}
          />
        )}
        renderSectionHeader={({ section }) => (
          <View style={{ gap: 12, paddingTop: section.key === "watched" ? 2 : 10 }}>
            <SectionHeading
              count={
                section.key === "watched"
                  ? filteredWatched.length
                  : section.key === "planned"
                    ? diaryEntries.planned.length
                    : diaryEntries.holdAndDropped.length
              }
              collapsed={collapsedSections[section.key]}
              icon={
                section.key === "watched"
                  ? "checkmark.circle"
                  : section.key === "planned"
                    ? "bookmark"
                    : "pause.circle"
              }
              iconTint={MEDIA_PRIMARY_TINT}
              onToggle={() => toggleSection(section.key)}
              subtitle={buildSectionSubtitle(section.key)}
              title={section.title}
              actionLabel={section.key === "planned" && diaryEntries.planned.length > 0 ? "Watch this" : undefined}
              onActionPress={
                section.key === "planned" && diaryEntries.planned.length > 0
                  ? () => {
                    const random =
                      diaryEntries.planned[Math.floor(Math.random() * diaryEntries.planned.length)]
                    if (random) {
                      setActiveWatchThisEntryId(random.id)
                      router.push("/media/watch-this")
                    }
                  }
                  : undefined
              }
            />
          </View>
        )}
        renderSectionFooter={({ section }) =>
          !loading && !collapsedSections[section.key] && section.data.length === 0 ? (
            <MediaSurface
              glass
              style={{
                padding: 18,
                borderRadius: MEDIA_CARD_RADIUS,
                borderCurve: "continuous",
              }}
            >
              <Text selectable style={{ fontSize: 14, lineHeight: 20, color: PlatformColor("secondaryLabel") }}>
                {section.emptyMessage}
              </Text>
            </MediaSurface>
          ) : null
        }
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        SectionSeparatorComponent={() => <View style={{ height: 24 }} />}
        ListHeaderComponent={
          <View style={{ gap: 18, paddingBottom: 6 }}>
            <SectionHeading
              collapsed={collapsedSections.watching}
              count={diaryEntries.watching.length}
              icon="play.circle"
              iconTint={MEDIA_PRIMARY_TINT}
              onToggle={() => toggleSection("watching")}
              subtitle={buildWatchingSubtitle()}
              title="Currently Watching"
            />

            {collapsedSections.watching ? null : (
              <WatchingStrip
                entries={diaryEntries.watching}
                loading={loading && allEntries.length === 0}
                onOpenEntry={openEntry}
                onIncrement={(entryId) => updateWatchingProgress(entryId, "increment")}
              />
            )}
          </View>
        }
        ListEmptyComponent={
          <MediaSurface
            glass
            style={{
              gap: 12,
              padding: 24,
              borderRadius: 26,
              borderCurve: "continuous",
              alignItems: "center",
            }}
          >
            {loading ? <ActivityIndicator color={MEDIA_PRIMARY_TINT} /> : null}
            <Text selectable style={{ fontSize: 20, fontWeight: "700", color: PlatformColor("label") }}>
              {loading ? "Loading media diary" : error ? "Unable to load media diary" : "No media entries yet"}
            </Text>
            <Text selectable style={{ fontSize: 15, lineHeight: 22, textAlign: "center", color: PlatformColor("secondaryLabel") }}>
              {error
                ? error
                : "Your native media diary will appear here once entries exist in Supabase."}
            </Text>
            {error ? (
              <AdaptiveGlass isInteractive style={{ borderRadius: 18, borderCurve: "continuous" }}>
                <Pressable
                  onPress={() => {
                    void refreshEntries()
                  }}
                  style={{
                    paddingHorizontal: 18,
                    paddingVertical: 13,
                  }}
                >
                  <Text selectable style={{ fontSize: 15, fontWeight: "700", color: PlatformColor("label") }}>
                    Retry
                  </Text>
                </Pressable>
              </AdaptiveGlass>
            ) : null}
          </MediaSurface>
        }
      />

      {selectionMode ? (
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
              {selectedEntries.length} selected
            </Text>
            <Text selectable style={{ fontSize: 13, lineHeight: 18, color: PlatformColor("secondaryLabel") }}>
              Batch actions apply to watched, planned, and paused entries.
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <AdaptiveGlass isInteractive style={{ flex: 1, borderRadius: 18, borderCurve: "continuous" }}>
              <Pressable
                onPress={() => router.push("/media/batch-edit")}
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingVertical: 14,
                }}
              >
                <Text selectable style={{ fontSize: 14, fontWeight: "700", color: PlatformColor("label") }}>
                  Batch edit
                </Text>
              </Pressable>
            </AdaptiveGlass>
            <AdaptiveGlass isInteractive style={{ flex: 1, borderRadius: 18, borderCurve: "continuous" }}>
              <Pressable
                onPress={() => {
                  void batchFetchMetadata()
                }}
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingVertical: 14,
                }}
              >
                <Text selectable style={{ fontSize: 14, fontWeight: "700", color: PlatformColor("label") }}>
                  Fetch metadata
                </Text>
              </Pressable>
            </AdaptiveGlass>
          </View>

          {/* Dark "Done" CTA */}
          <Pressable
            onPress={() => setSelectionMode(false)}
            style={({ pressed }) => ({
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 18,
              borderCurve: "continuous",
              paddingVertical: 14,
              backgroundColor: pressed ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.72)",
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.1)",
            })}
          >
            <Text selectable style={{ fontSize: 14, fontWeight: "700", color: "#FFFFFF" }}>
              Done
            </Text>
          </Pressable>
        </MediaSurface>
      ) : null}
    </>
  )
}
