import { View } from "react-native"

import { FOOD_SURFACE_BACKGROUND } from "@/features/food/food-ui"

export function FoodSurface({
  children,
  gap = 16,
  padding = 18,
}: {
  children: React.ReactNode
  gap?: number
  padding?: number
}) {
  return (
    <View
      style={{
        gap,
        padding,
        borderRadius: 24,
        borderCurve: "continuous",
        backgroundColor: FOOD_SURFACE_BACKGROUND,
        boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
      }}
    >
      {children}
    </View>
  )
}
