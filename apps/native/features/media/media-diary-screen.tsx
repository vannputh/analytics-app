import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  ActivityIndicator,
  Animated,
  Easing,
  PlatformColor,
  Pressable,
  SectionList,
  Text,
  TextInput,
  View,
} from "react-native"

import { router, useNavigation } from "expo-router"
import { HeaderActions } from "@/features/media/media-header-actions"

import type { MediaEntry } from "@analytics/domain"

import { MediaSurface } from "@/features/media/media-surface"
import { MediaEntryCard } from "@/features/media/media-entry-card"
import { useMediaDiary } from "@/features/media/media-diary-provider"
import { PlannedPosterGrid } from "@/features/media/planned-poster-grid"
import {
  MEDIA_CARD_RADIUS,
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

function formatWatchedMatches(count: number) {
  return count === 1 ? "Showing 1 watched match" : `Showing ${count} watched matches`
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
  onActionPress,
  onToggle,
  statusLabel,
  subdued,
  title,
}: {
  actionLabel?: string
  collapsed: boolean
  count: number
  icon: string
  onActionPress?(): void
  onToggle(): void
  statusLabel?: string
  subdued?: boolean
  title: string
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onToggle}
      hitSlop={4}
      style={{ paddingVertical: 4, paddingHorizontal: 2, opacity: subdued ? 0.58 : 1 }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        {/* Left: icon · title · count */}
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 7 }}>
          <Symbol name={icon} size={14} tintColor={PlatformColor("secondaryLabel")} />
          <Text selectable style={{ fontSize: 17, fontWeight: "700", color: PlatformColor("label") }}>
            {title}
          </Text>
          <Text
            selectable
            style={{ fontSize: 13, color: PlatformColor("tertiaryLabel"), fontVariant: ["tabular-nums"] }}
          >
            {count}
          </Text>
          {statusLabel ? (
            <AdaptiveGlass
              style={{
                borderRadius: 999,
                borderCurve: "continuous",
                paddingHorizontal: 8,
                paddingVertical: 4,
              }}
            >
              <Text selectable style={{ fontSize: 11, fontWeight: "700", color: PlatformColor("secondaryLabel") }}>
                {statusLabel}
              </Text>
            </AdaptiveGlass>
          ) : null}
        </View>

        {/* Right: optional action pill + chevron */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          {actionLabel && onActionPress ? (
            <AdaptiveGlass isInteractive style={{ borderRadius: 999, borderCurve: "continuous" }}>
              <Pressable
                accessibilityRole="button"
                onPress={onActionPress}
                style={{ paddingHorizontal: 12, paddingVertical: 6 }}
              >
                <Text selectable style={{ fontSize: 13, fontWeight: "600", color: PlatformColor("label") }}>
                  {actionLabel}
                </Text>
              </Pressable>
            </AdaptiveGlass>
          ) : null}

          <Pressable
            accessibilityRole="button"
            hitSlop={12}
            onPress={onToggle}
            style={{ padding: 2 }}
          >
            <Symbol
              name={collapsed ? "chevron.down" : "chevron.up"}
              size={12}
              tintColor={PlatformColor("tertiaryLabel")}
            />
          </Pressable>
        </View>
      </View>

    </Pressable>
  )
}

function SearchFeedbackStrip({
  activeFilterCount,
  hiddenWatchedCount,
  onClear,
  visible,
  watchedResultCount,
}: {
  activeFilterCount: number
  hiddenWatchedCount: number
  onClear(): void
  visible: boolean
  watchedResultCount: number
}) {
  const anim = useRef(new Animated.Value(visible ? 1 : 0)).current

  useEffect(() => {
    Animated.timing(anim, {
      toValue: visible ? 1 : 0,
      duration: visible ? 220 : 180,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.ease),
      useNativeDriver: false,
    }).start()
  }, [anim, visible])

  const secondaryCopy = [
    "Planned, Watching, and On Hold & Dropped stay visible.",
    activeFilterCount > 0 ? "Search is applied after filters." : null,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <Animated.View
      pointerEvents={visible ? "auto" : "none"}
      style={{
        opacity: anim,
        maxHeight: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 116],
        }),
        marginTop: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 12],
        }),
        overflow: "hidden",
        transform: [
          {
            translateY: anim.interpolate({
              inputRange: [0, 1],
              outputRange: [-10, 0],
            }),
          },
        ],
      }}
    >
      <MediaSurface
        glass
        padding={16}
        gap={12}
        style={{
          borderRadius: 20,
          borderCurve: "continuous",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
          <View style={{ flex: 1, gap: 6 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <Text
                selectable
                style={{
                  fontSize: 15,
                  fontWeight: "700",
                  color: PlatformColor("label"),
                  fontVariant: ["tabular-nums"],
                }}
              >
                {formatWatchedMatches(watchedResultCount)}
              </Text>
              {hiddenWatchedCount > 0 ? (
                <AdaptiveGlass
                  style={{
                    borderRadius: 999,
                    borderCurve: "continuous",
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                  }}
                >
                  <Text
                    selectable
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: PlatformColor("secondaryLabel"),
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {hiddenWatchedCount === 1 ? "1 hidden" : `${hiddenWatchedCount} hidden`}
                  </Text>
                </AdaptiveGlass>
              ) : null}
            </View>
            <Text selectable style={{ fontSize: 13, lineHeight: 18, color: PlatformColor("secondaryLabel") }}>
              {secondaryCopy}
            </Text>
          </View>

          <AdaptiveGlass isInteractive style={{ borderRadius: 999, borderCurve: "continuous" }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={8}
              onPress={onClear}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 8,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Symbol name="xmark" size={12} tintColor={PlatformColor("label")} />
              <Text selectable style={{ fontSize: 13, fontWeight: "700", color: PlatformColor("label") }}>
                Clear
              </Text>
            </Pressable>
          </AdaptiveGlass>
        </View>
      </MediaSurface>
    </Animated.View>
  )
}

function GlassSearchBar({ inputRef }: { inputRef: React.RefObject<TextInput | null> }) {
  const { searchQuery, setSearchQuery } = useMediaDiary()

  return (
    <AdaptiveGlass
      isInteractive
      style={{
        borderRadius: 14,
        borderCurve: "continuous",
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        height: 44,
        gap: 8,
      }}
    >
      <Symbol name="magnifyingglass" size={16} tintColor={PlatformColor("secondaryLabel")} />
      <TextInput
        ref={inputRef}
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search media diary"
        placeholderTextColor={PlatformColor("secondaryLabel") as unknown as string}
        style={{
          flex: 1,
          fontSize: 17,
          color: PlatformColor("label") as unknown as string,
          backgroundColor: "transparent",
        }}
        returnKeyType="search"
        clearButtonMode="while-editing"
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={() => inputRef.current?.blur()}
      />
    </AdaptiveGlass>
  )
}

function HeaderGlassSearchInput({
  inputRef,
  onCancel,
}: {
  inputRef: React.RefObject<TextInput | null>
  onCancel: () => void
}) {
  const { searchQuery, setSearchQuery } = useMediaDiary()
  const anim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.spring(anim, {
      toValue: 1,
      damping: 20,
      stiffness: 280,
      mass: 0.9,
      useNativeDriver: true,
    }).start()
  }, [anim])

  const handleDismiss = useCallback(() => {
    inputRef.current?.blur()
    Animated.timing(anim, {
      toValue: 0,
      duration: 160,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    }).start(() => { onCancel() })
  }, [anim, inputRef, onCancel])

  return (
    <Animated.View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flex: 1,
        height: 34,
        opacity: anim,
        transform: [
          {
            translateX: anim.interpolate({
              inputRange: [0, 1],
              outputRange: [14, 0],
            }),
          },
          {
            scale: anim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.97, 1],
            }),
          },
        ],
      }}
    >
      <AdaptiveGlass
        isInteractive
        style={{
          flex: 1,
          borderRadius: 999,
          borderCurve: "continuous",
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 12,
          height: 34,
          gap: 6,
        }}
      >
        <Symbol name="magnifyingglass" size={14} tintColor={PlatformColor("secondaryLabel")} />
        <TextInput
          ref={inputRef}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search media diary"
          placeholderTextColor={PlatformColor("secondaryLabel") as unknown as string}
          style={{
            flex: 1,
            fontSize: 15,
            color: PlatformColor("label") as unknown as string,
            backgroundColor: "transparent",
          }}
          autoFocus
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          onSubmitEditing={() => inputRef.current?.blur()}
        />
      </AdaptiveGlass>
      <AdaptiveGlass
        isInteractive
        style={{
          width: 34,
          height: 34,
          borderRadius: 999,
          borderCurve: "continuous",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={handleDismiss}
          style={{ width: 34, height: 34, alignItems: "center", justifyContent: "center" }}
        >
          <Symbol name="xmark" size={13} tintColor={MEDIA_PRIMARY_TINT} />
        </Pressable>
      </AdaptiveGlass>
    </Animated.View>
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
    hiddenWatchedCount,
    isSearchActive,
    loading,
    refreshing,
    refreshEntries,
    searchQuery,
    setSearchQuery,
    selectedEntries,
    selectionMode,
    setActiveWatchThisEntryId,
    setSelectionMode,
    toggleEntrySelection,
    updateWatchingProgress,
    watchedResultCount,
  } = useMediaDiary()

  const navigation = useNavigation()
  const listRef = useRef<SectionList<MediaEntry>>(null)
  const searchInputRef = useRef<TextInput>(null)
  const headerInputRef = useRef<TextInput>(null)
  const bubbleShown = useRef(false)
  const previousSearchActiveRef = useRef(false)
  const pendingWatchedJumpRef = useRef(false)
  const [watchedSectionOffset, setWatchedSectionOffset] = useState<number | null>(null)
  const [headerSearchActive, setHeaderSearchActive] = useState(false)
  const headerSearchActiveRef = useRef(false)

  const activateHeaderSearch = useCallback(() => {
    headerSearchActiveRef.current = true
    setHeaderSearchActive(true)
  }, [])

  const deactivateHeaderSearch = useCallback(() => {
    setSearchQuery("")
    headerSearchActiveRef.current = false
    setHeaderSearchActive(false)
  }, [setSearchQuery])

  const showSearchBubble = useCallback(() => {
    if (headerSearchActiveRef.current) return
    navigation.setOptions({
      headerLeft: () => (
        <Pressable
          accessibilityRole="button"
          hitSlop={10}
          onPress={activateHeaderSearch}
          style={{ width: 34, height: 34, alignItems: "center", justifyContent: "center" }}
        >
          <Symbol name="magnifyingglass" size={22} tintColor={MEDIA_PRIMARY_TINT} />
        </Pressable>
      ),
    })
  }, [navigation, activateHeaderSearch])

  const hideSearchBubble = useCallback(() => {
    navigation.setOptions({ headerLeft: undefined })
  }, [navigation])

  // Clear headerLeft on mount so nothing lingers from a previous visit.
  useEffect(() => {
    hideSearchBubble()
  }, [hideSearchBubble])

  // Swap the header content when the inline search is activated / deactivated.
  useEffect(() => {
    if (headerSearchActive) {
      navigation.setOptions({
        headerLargeTitle: false,
        headerLeft: () => null,
        headerRight: () => null,
        headerTitle: () => (
          <HeaderGlassSearchInput
            inputRef={headerInputRef}
            onCancel={deactivateHeaderSearch}
          />
        ),
        headerTitleContainerStyle: { left: 0, right: 0, paddingHorizontal: 16 },
      })
    } else {
      navigation.setOptions({
        headerLargeTitle: true,
        headerTitle: "Media",
        headerTitleContainerStyle: undefined,
        headerRight: () => <HeaderActions />,
      })
      if (bubbleShown.current) {
        showSearchBubble()
      } else {
        hideSearchBubble()
      }
    }
  }, [headerSearchActive, navigation, deactivateHeaderSearch, showSearchBubble, hideSearchBubble])

  function handleScroll(event: { nativeEvent: { contentOffset: { y: number } } }) {
    if (headerSearchActiveRef.current) return
    const y = event.nativeEvent.contentOffset.y
    // Sync with the large title collapse: show at compact nav bar height (~44pt),
    // hide with hysteresis at 20pt to avoid flickering near the threshold.
    const shouldShow = bubbleShown.current ? y > 20 : y > 44
    if (shouldShow === bubbleShown.current) return
    bubbleShown.current = shouldShow
    if (shouldShow) {
      showSearchBubble()
    } else {
      hideSearchBubble()
    }
  }

  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({
    holdAndDropped: false,
    planned: false,
    watched: false,
    watching: true,
  })

  const activeFilterCount = countActiveFilters(filters)
  const nonWatchedSectionOpacity = isSearchActive ? 0.58 : 1
  const searchDisplayQuery = searchQuery.trim()
  const plannedSectionOpacity = isSearchActive ? 0.58 : 1

  useEffect(() => {
    const becameActive = isSearchActive && !previousSearchActiveRef.current
    previousSearchActiveRef.current = isSearchActive

    if (!becameActive) {
      if (!isSearchActive) {
        pendingWatchedJumpRef.current = false
      }
      return
    }

    pendingWatchedJumpRef.current = true
    setCollapsedSections((current) => (
      current.watched
        ? {
            ...current,
            watched: false,
          }
        : current
    ))

  }, [isSearchActive])

  useEffect(() => {
    if (!isSearchActive || !pendingWatchedJumpRef.current) {
      return
    }

    const frame = requestAnimationFrame(() => {
      if (filteredWatched.length > 0) {
        listRef.current?.scrollToLocation({
          animated: false,
          itemIndex: 0,
          sectionIndex: 0,
          viewOffset: 68,
          viewPosition: 0,
        })
      } else if (watchedSectionOffset !== null) {
        listRef.current?.getScrollResponder()?.scrollTo?.({
          animated: false,
          y: Math.max(0, watchedSectionOffset - 12),
        })
      }

      pendingWatchedJumpRef.current = false
    })

    return () => {
      cancelAnimationFrame(frame)
    }
  }, [filteredWatched.length, isSearchActive, watchedSectionOffset])

  const sections = useMemo<MediaDiarySection[]>(
    () => [
      {
        key: "watched",
        title: "Watched",
        data: collapsedSections.watched ? [] : filteredWatched,
        emptyMessage: isSearchActive
          ? `No watched results for "${searchDisplayQuery}".`
          : "No watched entries match the current filters.",
      },
      {
        key: "planned",
        title: "Planned",
        data: [],
        emptyMessage: "No planned entries yet.",
      },
      {
        key: "holdAndDropped",
        title: "On Hold & Dropped",
        data: collapsedSections.holdAndDropped ? [] : diaryEntries.holdAndDropped,
        emptyMessage: "No paused or dropped entries yet.",
      },
    ],
    [collapsedSections, diaryEntries.holdAndDropped, diaryEntries.planned, filteredWatched, isSearchActive, searchDisplayQuery],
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


  return (
    <>
      <SectionList
        ref={listRef}
        style={{ flex: 1, backgroundColor: PlatformColor("systemGroupedBackground") }}
        contentInsetAdjustmentBehavior="automatic"
        onScroll={handleScroll}
        scrollEventThrottle={32}
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 12,
          paddingBottom: selectionMode ? 208 : 42,
        }}
        stickySectionHeadersEnabled={false}
        sections={sections}
        keyExtractor={(item) => item.id}
        keyboardDismissMode="on-drag"
        refreshing={refreshing}
        onRefresh={() => {
          void refreshEntries()
        }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, section }) => {
          const subdued = isSearchActive && section.key !== "watched"

          return (
            <View style={{ opacity: subdued ? nonWatchedSectionOpacity : 1 }}>
              <MediaEntryCard
                displayPreferences={displayPreferences}
                entry={item}
                onPress={() => openEntry(item.id)}
                onToggleSelection={() => toggleEntrySelection(item.id)}
                selected={selectedEntries.some((entry) => entry.id === item.id)}
                selectionMode={selectionMode}
              />
            </View>
          )
        }}
        renderSectionHeader={({ section }) => {
          const sectionKey = section.key as MediaDiarySection["key"]

          return (
            <View style={{ gap: 12, paddingTop: sectionKey === "watched" ? 2 : 10 }}>
              <SectionHeading
                count={
                  sectionKey === "watched"
                    ? filteredWatched.length
                    : sectionKey === "planned"
                      ? diaryEntries.planned.length
                      : diaryEntries.holdAndDropped.length
                }
                collapsed={collapsedSections[sectionKey]}
                icon={
                  sectionKey === "watched"
                    ? "checkmark.circle"
                    : sectionKey === "planned"
                      ? "bookmark"
                      : "pause.circle"
                }
                onToggle={() => toggleSection(sectionKey)}
                statusLabel={isSearchActive && sectionKey !== "watched" ? "Unfiltered" : undefined}
                subdued={isSearchActive && sectionKey !== "watched"}
                title={section.title}
                actionLabel={undefined}
                onActionPress={
                  sectionKey === "planned" && diaryEntries.planned.length > 0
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
          )
        }}
        renderSectionFooter={({ section }) => {
          const sectionKey = section.key as MediaDiarySection["key"]
          const isPlannedSection = sectionKey === "planned"

          if (loading || collapsedSections[sectionKey]) {
            return null
          }

          if (isPlannedSection && diaryEntries.planned.length > 0) {
            return (
              <View style={{ opacity: plannedSectionOpacity }}>
                <PlannedPosterGrid
                  entries={diaryEntries.planned}
                  onOpenEntry={openEntry}
                  onToggleSelection={toggleEntrySelection}
                  selectedEntryIds={selectedEntries.map((entry) => entry.id)}
                  selectionMode={selectionMode}
                />
              </View>
            )
          }

          if (!isPlannedSection && section.data.length > 0) {
            return null
          }

          const subdued = isSearchActive && sectionKey !== "watched"

          if (sectionKey === "watched" && isSearchActive) {
            return (
              <MediaSurface
                glass
                gap={14}
                style={{
                  padding: 18,
                  borderRadius: MEDIA_CARD_RADIUS,
                  borderCurve: "continuous",
                }}
              >
                <View style={{ gap: 6 }}>
                  <Text selectable style={{ fontSize: 15, fontWeight: "700", color: PlatformColor("label") }}>
                    {section.emptyMessage}
                  </Text>
                  <Text selectable style={{ fontSize: 14, lineHeight: 20, color: PlatformColor("secondaryLabel") }}>
                    {activeFilterCount > 0
                      ? "Search runs after filters, so your current filters may be narrowing watched results."
                      : "Planned, Watching, and On Hold & Dropped stay visible while search is focused on watched results."}
                  </Text>
                </View>

                <View style={{ flexDirection: "row", gap: 10 }}>
                  <AdaptiveGlass isInteractive style={{ borderRadius: 18, borderCurve: "continuous" }}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setSearchQuery("")}
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <Symbol name="xmark" size={12} tintColor={PlatformColor("label")} />
                      <Text selectable style={{ fontSize: 14, fontWeight: "700", color: PlatformColor("label") }}>
                        Clear search
                      </Text>
                    </Pressable>
                  </AdaptiveGlass>
                </View>
              </MediaSurface>
            )
          }

          return (
            <View style={{ opacity: subdued ? nonWatchedSectionOpacity : 1 }}>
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
            </View>
          )
        }}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        SectionSeparatorComponent={() => <View style={{ height: 24 }} />}
        ListHeaderComponent={
          <View style={{ gap: 18, paddingBottom: 6 }}>
            <View>
              <GlassSearchBar inputRef={searchInputRef} />
              <SearchFeedbackStrip
                activeFilterCount={activeFilterCount}
                hiddenWatchedCount={hiddenWatchedCount}
                onClear={() => setSearchQuery("")}
                visible={isSearchActive}
                watchedResultCount={watchedResultCount}
              />
            </View>
            <SectionHeading
              collapsed={collapsedSections.watching}
              count={diaryEntries.watching.length}
              icon="play.circle"
              onToggle={() => toggleSection("watching")}
              statusLabel={isSearchActive ? "Unfiltered" : undefined}
              subdued={isSearchActive}
              title="Currently Watching"
            />

            {collapsedSections.watching ? null : (
              <View style={{ opacity: nonWatchedSectionOpacity }}>
                <WatchingStrip
                  entries={diaryEntries.watching}
                  loading={loading && allEntries.length === 0}
                  onOpenEntry={openEntry}
                  onIncrement={(entryId) => updateWatchingProgress(entryId, "increment")}
                />
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          allEntries.length === 0 ? (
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
          ) : null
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

          <AdaptiveGlass isInteractive style={{ borderRadius: 18, borderCurve: "continuous" }}>
            <Pressable
              onPress={() => setSelectionMode(false)}
              style={{
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 18,
                borderCurve: "continuous",
                paddingVertical: 14,
              }}
            >
              <Text selectable style={{ fontSize: 14, fontWeight: "700", color: PlatformColor("label") }}>
                Done
              </Text>
            </Pressable>
          </AdaptiveGlass>
        </MediaSurface>
      ) : null}
    </>
  )
}
