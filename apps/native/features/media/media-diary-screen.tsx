import { useEffect, useMemo, useState } from "react"
import {
  ActivityIndicator,
  Pressable,
  SectionList,
  Text,
  View,
} from "react-native"

import { router, useNavigation } from "expo-router"
import { Image } from "expo-image"

import type { MediaEntry } from "@analytics/domain"

import { MediaEntryCard } from "@/features/media/media-entry-card"
import { useMediaDiary } from "@/features/media/media-diary-provider"
import {
  MEDIA_CARD_BACKGROUND,
  MEDIA_CARD_BORDER,
  MEDIA_CARD_RADIUS,
  MEDIA_CARD_SHADOW,
  MEDIA_MUTED_SURFACE,
  MEDIA_PAGE_BACKGROUND,
  MEDIA_PRIMARY_TINT,
} from "@/features/media/media-ui"
import { WatchingStrip } from "@/features/media/watching-strip"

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
  onActionPress,
  onToggle,
  subtitle,
  title,
}: {
  actionLabel?: string
  collapsed: boolean
  onActionPress?(): void
  onToggle(): void
  subtitle: string
  title: string
}) {
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <View style={{ flex: 1, gap: 3 }}>
          <Text selectable style={{ fontSize: 18, fontWeight: "700", color: "#0F172A" }}>
            {title}
          </Text>
          <Text
            selectable
            style={{ fontSize: 13, lineHeight: 18, color: "#64748B", fontVariant: ["tabular-nums"] }}
          >
            {subtitle}
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          {actionLabel && onActionPress ? (
            <Pressable
              accessibilityRole="button"
              onPress={onActionPress}
              style={{
                borderRadius: 999,
                borderCurve: "continuous",
                paddingHorizontal: 12,
                paddingVertical: 8,
                backgroundColor: MEDIA_MUTED_SURFACE,
              }}
            >
              <Text selectable style={{ fontSize: 13, fontWeight: "700", color: "#334155" }}>
                {actionLabel}
              </Text>
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={onToggle}
            style={{
              width: 32,
              height: 32,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 999,
              borderCurve: "continuous",
              backgroundColor: MEDIA_MUTED_SURFACE,
            }}
          >
            <Image
              source={`sf:${collapsed ? "chevron.down" : "chevron.up"}`}
              style={{ width: 14, height: 14, tintColor: "#334155" }}
              contentFit="contain"
            />
          </Pressable>
        </View>
      </View>
    </View>
  )
}

export function MediaDiaryScreen() {
  const navigation = useNavigation()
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
    setSearchQuery,
    setSelectionMode,
    toggleEntrySelection,
    updateWatchingDate,
    updateWatchingProgress,
  } = useMediaDiary()

  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({
    holdAndDropped: false,
    planned: false,
    watched: false,
    watching: false,
  })

  const activeFilterCount = countActiveFilters(filters)

  useEffect(() => {
    navigation.setOptions({
      headerSearchBarOptions: {
        autoCapitalize: "none",
        cancelButtonText: "Cancel",
        hideNavigationBar: false,
        hideWhenScrolling: false,
        obscureBackground: false,
        onCancelButtonPress: () => setSearchQuery(""),
        onChangeText: (event: { nativeEvent: { text?: string } }) => {
          setSearchQuery(event.nativeEvent.text ?? "")
        },
        placeholder: "Search watched",
        placement: "stacked",
      },
    })
  }, [navigation, setSearchQuery])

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

  return (
    <View style={{ flex: 1, backgroundColor: MEDIA_PAGE_BACKGROUND }}>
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
              collapsed={collapsedSections[section.key]}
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
            <View
              style={{
                padding: 18,
                borderRadius: MEDIA_CARD_RADIUS,
                borderCurve: "continuous",
                borderWidth: 1,
                borderColor: MEDIA_CARD_BORDER,
                backgroundColor: MEDIA_CARD_BACKGROUND,
              }}
            >
              <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#475569" }}>
                {section.emptyMessage}
              </Text>
            </View>
          ) : null
        }
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        SectionSeparatorComponent={() => <View style={{ height: 24 }} />}
        ListHeaderComponent={
          <View style={{ gap: 14, paddingBottom: 6 }}>
            <SectionHeading
              collapsed={collapsedSections.watching}
              onToggle={() => toggleSection("watching")}
              subtitle={
                loading && allEntries.length === 0
                  ? "Loading your in-progress entries."
                  : `${diaryEntries.watching.length} active ${diaryEntries.watching.length === 1 ? "entry" : "entries"}`
              }
              title="Currently Watching"
            />

            {collapsedSections.watching ? null : (
              <WatchingStrip
                entries={diaryEntries.watching}
                loading={loading && allEntries.length === 0}
                onOpenEntry={openEntry}
                onIncrement={(entryId) => updateWatchingProgress(entryId, "increment")}
                onDecrement={(entryId) => updateWatchingProgress(entryId, "decrement")}
                onEditDate={(entryId, date) => updateWatchingDate(entryId, { date })}
              />
            )}
          </View>
        }
        ListEmptyComponent={
          <View
            style={{
              gap: 12,
              padding: 24,
              borderRadius: 26,
              borderCurve: "continuous",
              alignItems: "center",
              borderWidth: 1,
              borderColor: MEDIA_CARD_BORDER,
              backgroundColor: MEDIA_CARD_BACKGROUND,
              boxShadow: MEDIA_CARD_SHADOW,
            }}
          >
            {loading ? <ActivityIndicator color={MEDIA_PRIMARY_TINT} /> : null}
            <Text selectable style={{ fontSize: 20, fontWeight: "700", color: "#0F172A" }}>
              {loading ? "Loading media diary" : error ? "Unable to load media diary" : "No media entries yet"}
            </Text>
            <Text selectable style={{ fontSize: 15, lineHeight: 22, textAlign: "center", color: "#475569" }}>
              {error
                ? error
                : "Your native media diary will appear here once entries exist in Supabase."}
            </Text>
            {error ? (
              <Pressable
                onPress={() => {
                  void refreshEntries()
                }}
                style={{
                  borderRadius: 18,
                  borderCurve: "continuous",
                  paddingHorizontal: 18,
                  paddingVertical: 13,
                  backgroundColor: MEDIA_PRIMARY_TINT,
                }}
              >
                <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#FFFFFF" }}>
                  Retry
                </Text>
              </Pressable>
            ) : null}
          </View>
        }
      />

      {selectionMode ? (
        <View
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: 16,
            gap: 14,
            padding: 16,
            borderRadius: 24,
            borderCurve: "continuous",
            borderWidth: 1,
            borderColor: MEDIA_CARD_BORDER,
            backgroundColor: "rgba(255,255,255,0.96)",
            boxShadow: "0 14px 34px rgba(15, 23, 42, 0.14)",
          }}
        >
          <View style={{ gap: 3 }}>
            <Text selectable style={{ fontSize: 16, fontWeight: "700", color: "#0F172A" }}>
              {selectedEntries.length} selected
            </Text>
            <Text selectable style={{ fontSize: 13, lineHeight: 18, color: "#64748B" }}>
              Batch actions apply to watched, planned, and paused entries.
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <Pressable
              onPress={() => router.push("/media/batch-edit")}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 18,
                borderCurve: "continuous",
                paddingVertical: 14,
                backgroundColor: "#DBEAFE",
              }}
            >
              <Text selectable style={{ fontSize: 14, fontWeight: "700", color: "#1D4ED8" }}>
                Batch edit
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                void batchFetchMetadata()
              }}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 18,
                borderCurve: "continuous",
                paddingVertical: 14,
                backgroundColor: MEDIA_MUTED_SURFACE,
              }}
            >
              <Text selectable style={{ fontSize: 14, fontWeight: "700", color: "#0F172A" }}>
                Fetch metadata
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => setSelectionMode(false)}
            style={{
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 18,
              borderCurve: "continuous",
              paddingVertical: 14,
              backgroundColor: "#E2E8F0",
            }}
          >
            <Text selectable style={{ fontSize: 14, fontWeight: "700", color: "#0F172A" }}>
              Done
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  )
}
