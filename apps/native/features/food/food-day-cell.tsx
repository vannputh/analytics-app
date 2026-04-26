import { Pressable, Text, View } from "react-native"

import { FOOD_MUTED_SURFACE, FOOD_PRIMARY_TINT, FOOD_TEXT_MUTED, FOOD_TEXT_PRIMARY } from "@/features/food/food-ui"

interface FoodDayCellProps {
  compact?: boolean
  count: number
  day: number
  isCurrentMonth: boolean
  isSelected: boolean
  isToday: boolean
  onPress(): void
}

export function FoodDayCell({
  compact = false,
  count,
  day,
  isCurrentMonth,
  isSelected,
  isToday,
  onPress,
}: FoodDayCellProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        minHeight: compact ? 58 : 74,
        flex: 1,
        gap: compact ? 6 : 8,
        paddingHorizontal: compact ? 5 : 8,
        paddingVertical: compact ? 8 : 10,
        borderRadius: compact ? 16 : 18,
        borderCurve: "continuous",
        backgroundColor: isSelected ? "#DBEAFE" : isToday ? "#EFF6FF" : "#FFFFFF",
        borderWidth: 1,
        borderColor: isSelected ? FOOD_PRIMARY_TINT : "#E2E8F0",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text
          selectable
          style={{
            fontSize: 14,
            fontWeight: isToday || isSelected ? "700" : "600",
            color: isCurrentMonth ? FOOD_TEXT_PRIMARY : FOOD_TEXT_MUTED,
            opacity: isCurrentMonth ? 1 : 0.55,
            fontVariant: ["tabular-nums"],
          }}
        >
          {day}
        </Text>
        {count > 0 ? (
          <View
            style={{
              minWidth: 22,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 999,
              borderCurve: "continuous",
              backgroundColor: isSelected ? FOOD_PRIMARY_TINT : FOOD_MUTED_SURFACE,
              paddingHorizontal: 6,
              paddingVertical: compact ? 1 : 2,
            }}
          >
            <Text
              selectable
              style={{
                fontSize: compact ? 10 : 11,
                fontWeight: "700",
                color: isSelected ? "#FFFFFF" : FOOD_TEXT_PRIMARY,
                fontVariant: ["tabular-nums"],
              }}
            >
              {count}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={{ flexDirection: "row", gap: compact ? 3 : 4 }}>
        {Array.from({ length: Math.min(count, 3) }).map((_, index) => (
          <View
            key={index}
            style={{
              width: compact ? 5 : 6,
              height: compact ? 5 : 6,
              borderRadius: 999,
              backgroundColor: isSelected ? FOOD_PRIMARY_TINT : "#F59E0B",
            }}
          />
        ))}
      </View>
    </Pressable>
  )
}
