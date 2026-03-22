import { useDeferredValue, useMemo, useState } from "react"
import { FlatList, Platform, PlatformColor, Text, View } from "react-native"

import { router, Stack } from "expo-router"

import { AdaptiveGlass } from "@/components/adaptive-glass"
import { Symbol } from "@/components/symbol"
import { createMediaAppStoreHeaderOptions } from "@/features/media/media-app-store-header"
import { useMediaDiary } from "@/features/media/media-diary-provider"
import { MediaTextField } from "@/features/media/primitives/media-text-field"
import { MediaSearchResultRow } from "@/features/media/media-search-result-row"
import { deriveMediaSearchState } from "@/features/media/media-search-state"
import { MediaSurface } from "@/features/media/media-surface"

export function MediaSearchScreen() {
  const { allEntries, filters } = useMediaDiary()
  const [query, setQuery] = useState("")
  const deferredQuery = useDeferredValue(query)
  const usesHeaderSearch = Platform.OS === "ios"

  const searchState = useMemo(
    () => deriveMediaSearchState(allEntries, filters, deferredQuery, "all"),
    [allEntries, deferredQuery, filters],
  )

  function openEntry(entryId: string) {
    router.push(`/media/entry/${entryId}`)
  }

  const listHeader = (
    <View style={{ gap: 14, paddingBottom: 12 }}>
      <MediaSurface glass>
        <View style={{ gap: 14 }}>
          {usesHeaderSearch ? null : (
            <AdaptiveGlass
              isInteractive
              style={{
                borderRadius: 16,
                borderCurve: "continuous",
                flexDirection: "row",
                alignItems: "center",
                minHeight: 48,
                paddingHorizontal: 12,
                gap: 8,
              }}
            >
              <Symbol name="magnifyingglass" size={16} tintColor={PlatformColor("secondaryLabel")} />
              <MediaTextField
                autoCapitalize="none"
                clearButtonMode="while-editing"
                onChangeText={setQuery}
                placeholder="Search"
                returnKeyType="search"
                style={{
                  flex: 1,
                  fontSize: 17,
                  backgroundColor: "transparent",
                  minHeight: 40,
                  paddingHorizontal: 0,
                  paddingVertical: 8,
                }}
                value={query}
              />
            </AdaptiveGlass>
          )}

          {searchState.isActive ? (
            <Text selectable style={{ fontSize: 13, color: PlatformColor("secondaryLabel") }}>
              {searchState.results.length === 1 ? "1 result" : `${searchState.results.length} results`}
            </Text>
          ) : (
            <Text selectable style={{ fontSize: 13, color: PlatformColor("secondaryLabel") }}>
              Search every movie and show in your diary.
            </Text>
          )}
        </View>
      </MediaSurface>
    </View>
  )

  const listEmpty = searchState.normalizedQuery ? (
    <MediaSurface glass>
      <Text selectable style={{ fontSize: 15, fontWeight: "700", color: PlatformColor("label") }}>
        No results for "{searchState.normalizedQuery}"
      </Text>
    </MediaSurface>
  ) : (
    <MediaSurface glass>
      <View style={{ gap: 4 }}>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: PlatformColor("label") }}>
          Search your diary
        </Text>
        <Text selectable style={{ fontSize: 14, color: PlatformColor("secondaryLabel") }}>
          Jump to any movie or show across your entire media diary.
        </Text>
      </View>
    </MediaSurface>
  )

  const headerOptions = useMemo(
    () =>
      createMediaAppStoreHeaderOptions({
        title: "Search",
        headerLargeTitle: usesHeaderSearch,
        headerSearchBarOptions: usesHeaderSearch
          ? {
              autoCapitalize: "none",
              cancelButtonText: "Cancel",
              hideWhenScrolling: false,
              obscureBackground: false,
              onCancelButtonPress: () => {
                setQuery("")
              },
              onChangeText: (event: { nativeEvent: { text: string } }) => {
                setQuery(event.nativeEvent.text)
              },
              onSearchButtonPress: (event: { nativeEvent: { text: string } }) => {
                setQuery(event.nativeEvent.text)
              },
              placeholder: "Search",
              placement: "stacked",
            }
          : undefined,
      }),
    [usesHeaderSearch],
  )

  return (
    <>
      <Stack.Screen options={headerOptions} />
      <FlatList
        style={{ flex: 1, backgroundColor: PlatformColor("systemGroupedBackground") }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 18, paddingTop: usesHeaderSearch ? 24 : 18, gap: 12, paddingBottom: 40 }}
        keyboardDismissMode="on-drag"
        data={searchState.results}
        keyExtractor={(item) => item.entry.id}
        renderItem={({ item }) => <MediaSearchResultRow result={item} onPress={() => openEntry(item.entry.id)} />}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
      />
    </>
  )
}
