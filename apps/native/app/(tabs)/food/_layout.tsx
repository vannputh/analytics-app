import { Pressable } from "react-native"

import { router, Stack } from "expo-router"

import { FoodDiaryProvider, useFoodDiary } from "@/features/food/food-diary-provider"
import { FOOD_PRIMARY_TINT } from "@/features/food/food-ui"
import { Symbol } from "@/components/symbol"

function HeaderAddButton() {
  const { selectedDate } = useFoodDiary()

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={10}
      onPress={() =>
        router.push({
          pathname: "/food/add",
          params: selectedDate ? { date: selectedDate } : undefined,
        })
      }
      style={{
        width: 34,
        height: 34,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Symbol name="plus.circle.fill" size={22} tintColor={FOOD_PRIMARY_TINT} />
    </Pressable>
  )
}

export default function FoodLayout() {
  return (
    <FoodDiaryProvider>
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            title: "Food",
            headerLargeTitle: true,
            headerRight: () => <HeaderAddButton />,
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
    </FoodDiaryProvider>
  )
}
