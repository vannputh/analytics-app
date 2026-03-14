import { Pressable, Text, View } from "react-native"

import { Image } from "expo-image"

import type { FoodEntry } from "@analytics/domain"

import {
  FOOD_MUTED_SURFACE,
  FOOD_SURFACE_BACKGROUND,
  FOOD_TEXT_MUTED,
  FOOD_TEXT_PRIMARY,
} from "@/features/food/food-ui"
import { Symbol } from "@/components/symbol"

export function FoodEntryCard({
  entry,
  onPress,
}: {
  entry: FoodEntry
  onPress(): void
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        flexDirection: "row",
        gap: 14,
        padding: 14,
        borderRadius: 22,
        borderCurve: "continuous",
        backgroundColor: FOOD_SURFACE_BACKGROUND,
        boxShadow: "0 12px 24px rgba(15, 23, 42, 0.08)",
      }}
    >
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 18,
          borderCurve: "continuous",
          overflow: "hidden",
          backgroundColor: FOOD_MUTED_SURFACE,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {entry.primary_image_url ? (
          <Image source={entry.primary_image_url} style={{ width: "100%", height: "100%" }} contentFit="cover" />
        ) : (
          <Symbol name="fork.knife.circle.fill" size={28} tintColor="#94A3B8" />
        )}
      </View>

      <View style={{ flex: 1, gap: 6 }}>
        <View style={{ gap: 2 }}>
          <Text selectable style={{ fontSize: 16, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
            {entry.branch ? `${entry.name} - ${entry.branch}` : entry.name}
          </Text>
          <Text selectable style={{ fontSize: 13, color: FOOD_TEXT_MUTED }}>
            {[entry.category, entry.city].filter(Boolean).join(" • ") || "Food entry"}
          </Text>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {typeof entry.overall_rating === "number" ? (
            <Text selectable style={{ fontSize: 12, fontWeight: "600", color: FOOD_TEXT_PRIMARY }}>
              {`Rating ${entry.overall_rating.toFixed(1)}`}
            </Text>
          ) : null}
          {typeof entry.total_price === "number" ? (
            <Text selectable style={{ fontSize: 12, color: FOOD_TEXT_MUTED }}>
              {`$${entry.total_price.toFixed(2)}`}
            </Text>
          ) : null}
          {entry.favorite_item ? (
            <Text selectable style={{ fontSize: 12, color: FOOD_TEXT_MUTED }}>
              {`Favorite: ${entry.favorite_item}`}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  )
}
