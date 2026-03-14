import { ActionSheetIOS, Alert, Pressable, View } from "react-native"

import { router, Stack, useNavigation } from "expo-router"
import { useEffect, useRef } from "react"

import { MediaDiaryProvider, useMediaDiary } from "@/features/media/media-diary-provider"
import { MEDIA_PRIMARY_TINT } from "@/features/media/media-ui"
import { Symbol } from "@/components/symbol"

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

function HeaderIconButton({
  icon,
  onPress,
}: {
  icon: string
  onPress(): void
}) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={10}
      onPress={onPress}
      style={{
        width: 34,
        height: 34,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Symbol name={icon} size={22} tintColor={MEDIA_PRIMARY_TINT} />
    </Pressable>
  )
}

function HeaderActions() {
  const { filters, searchQuery, selectionMode, setSearchQuery, setSelectionMode } = useMediaDiary()
  const navigation = useNavigation()
  const searchBarRef = useRef<{ focus?: () => void } | null>(null)
  const activeFilterCount = countActiveFilters(filters)
  const filterIcon =
    activeFilterCount > 0
      ? "line.3.horizontal.decrease.circle.fill"
      : "line.3.horizontal.decrease.circle"

  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <HeaderIconButton
          icon="magnifyingglass.circle.fill"
          onPress={() => {
            searchBarRef.current?.focus?.()
          }}
        />
      ),
      headerSearchBarOptions: {
        autoCapitalize: "none",
        cancelButtonText: "Cancel",
        hideNavigationBar: false,
        hideWhenScrolling: true,
        obscureBackground: false,
        ref: searchBarRef,
        tintColor: MEDIA_PRIMARY_TINT,
        onCancelButtonPress: () => setSearchQuery(""),
        onChangeText: (event: { nativeEvent: { text?: string } }) => {
          setSearchQuery(event.nativeEvent.text ?? "")
        },
        placeholder: "Search media diary",
        placement: "automatic",
      },
    })
  }, [navigation, setSearchQuery])

  function openOverflowActions() {
    const selectLabel = selectionMode ? "Done Selecting" : "Select Entries"

    const handleIndex = (index: number) => {
      if (index === 0) {
        router.push("/media/display-preferences")
        return
      }

      if (index === 1) {
        setSelectionMode(!selectionMode)
      }
    }

    if (process.env.EXPO_OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          cancelButtonIndex: 2,
          options: ["Display Preferences", selectLabel, "Cancel"],
        },
        (selectedIndex) => {
          if (selectedIndex === 2) {
            return
          }

          handleIndex(selectedIndex)
        },
      )
      return
    }

    Alert.alert("Media actions", undefined, [
      {
        text: "Display Preferences",
        onPress: () => handleIndex(0),
      },
      {
        text: selectLabel,
        onPress: () => handleIndex(1),
      },
      { text: "Cancel", style: "cancel" },
    ])
  }

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <HeaderIconButton icon={filterIcon} onPress={() => router.push("/media/filters")} />
      <HeaderIconButton icon="plus.circle.fill" onPress={() => router.push("/media/add")} />
      <HeaderIconButton icon="ellipsis.circle" onPress={openOverflowActions} />
    </View>
  )
}

export default function MediaLayout() {
  return (
    <MediaDiaryProvider>
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            title: "Media",
            headerLargeTitle: true,
            headerTitleAlign: "left",
            headerShadowVisible: false,
            headerBackButtonDisplayMode: "minimal",
            headerRight: () => <HeaderActions />,
          }}
        />
        <Stack.Screen
          name="add"
          options={{
            title: "Add Entry",
            presentation: "formSheet",
          }}
        />
        <Stack.Screen
          name="filters"
          options={{
            title: "Filters",
            presentation: "formSheet",
          }}
        />
        <Stack.Screen
          name="batch-edit"
          options={{
            title: "Batch Edit",
            presentation: "formSheet",
          }}
        />
        <Stack.Screen
          name="display-preferences"
          options={{
            title: "Display",
            presentation: "formSheet",
          }}
        />
        <Stack.Screen
          name="watch-this"
          options={{
            title: "Watch This",
            presentation: "formSheet",
          }}
        />
        <Stack.Screen
          name="entry/[id]"
          options={{
            title: "Entry",
          }}
        />
        <Stack.Screen
          name="entry/[id]/edit"
          options={{
            title: "Edit Entry",
            presentation: "formSheet",
          }}
        />
      </Stack>
    </MediaDiaryProvider>
  )
}
