import { ActionSheetIOS, Alert, Pressable, View } from "react-native"

import { router } from "expo-router"

import { useMediaDiary } from "@/features/media/media-diary-provider"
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

export function HeaderActions() {
  const { filters, selectionMode, setSelectionMode } = useMediaDiary()
  const activeFilterCount = countActiveFilters(filters)
  const filterIcon =
    activeFilterCount > 0
      ? "line.3.horizontal.decrease.circle.fill"
      : "line.3.horizontal.decrease.circle"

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
