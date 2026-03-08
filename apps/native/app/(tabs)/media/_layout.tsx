import { ActionSheetIOS, Alert, Pressable, View } from "react-native"

import { router, Stack } from "expo-router"
import { Image } from "expo-image"

import { MediaDiaryProvider, useMediaDiary } from "@/features/media/media-diary-provider"
import { MEDIA_PRIMARY_TINT } from "@/features/media/media-ui"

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
      <Image
        source={`sf:${icon}`}
        style={{ width: 20, height: 20, tintColor: MEDIA_PRIMARY_TINT }}
        contentFit="contain"
      />
    </Pressable>
  )
}

function HeaderActions() {
  const { filters, selectionMode, setSelectionMode } = useMediaDiary()
  const activeFilterCount = countActiveFilters(filters)

  function openOverflowActions() {
    const selectLabel = selectionMode ? "Done Selecting" : "Select Entries"
    const filtersLabel =
      activeFilterCount > 0 ? `Filters (${activeFilterCount})` : "Filters"

    const handleIndex = (index: number) => {
      if (index === 0) {
        router.push("/media/filters")
        return
      }

      if (index === 1) {
        router.push("/media/display-preferences")
        return
      }

      if (index === 2) {
        setSelectionMode(!selectionMode)
      }
    }

    if (process.env.EXPO_OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          cancelButtonIndex: 3,
          options: [filtersLabel, "Display Preferences", selectLabel, "Cancel"],
        },
        (selectedIndex) => {
          if (selectedIndex === 3) {
            return
          }

          handleIndex(selectedIndex)
        },
      )
      return
    }

    Alert.alert("Media actions", undefined, [
      {
        text: filtersLabel,
        onPress: () => handleIndex(0),
      },
      {
        text: "Display Preferences",
        onPress: () => handleIndex(1),
      },
      {
        text: selectLabel,
        onPress: () => handleIndex(2),
      },
      { text: "Cancel", style: "cancel" },
    ])
  }

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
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
