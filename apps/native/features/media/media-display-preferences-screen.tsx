import { Pressable, ScrollView, Switch, Text, View } from "react-native"

import { router } from "expo-router"

import { useMediaDiary } from "@/features/media/media-diary-provider"
import type { MediaDisplayPreferences } from "@/features/media/media-types"

const PREFERENCE_LABELS: Array<{
  key: keyof MediaDisplayPreferences
  title: string
}> = [
  { key: "showPlatform", title: "Show platform" },
  { key: "showMedium", title: "Show medium" },
  { key: "showType", title: "Show type" },
  { key: "showLanguage", title: "Show language" },
  { key: "showTimeTaken", title: "Show time taken" },
  { key: "showAverageRating", title: "Show average rating" },
  { key: "showDates", title: "Show dates" },
]

export function MediaDisplayPreferencesScreen() {
  const { displayPreferences, setDisplayPreference } = useMediaDiary()

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F8FAFC" }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 40 }}
    >
      <View
        style={{
          gap: 14,
          padding: 18,
          borderRadius: 24,
          borderCurve: "continuous",
          backgroundColor: "#FFFFFF",
          boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
        }}
      >
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
          Display preferences
        </Text>
        <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#475569" }}>
          These settings control which secondary metadata rows show up on cards and detail summaries.
        </Text>

        {PREFERENCE_LABELS.map((item) => (
          <View
            key={item.key}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              borderRadius: 18,
              borderCurve: "continuous",
              paddingHorizontal: 14,
              paddingVertical: 10,
              backgroundColor: "#F8FAFC",
            }}
          >
            <Text selectable style={{ fontSize: 15, color: "#0F172A" }}>
              {item.title}
            </Text>
            <Switch
              value={displayPreferences[item.key]}
              onValueChange={(value) => {
                void setDisplayPreference(item.key, value)
              }}
            />
          </View>
        ))}
      </View>

      <Pressable
        onPress={() => router.back()}
        style={{
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 18,
          borderCurve: "continuous",
          paddingVertical: 16,
          backgroundColor: "#2563EB",
        }}
      >
        <Text selectable style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}>
          Done
        </Text>
      </Pressable>
    </ScrollView>
  )
}
