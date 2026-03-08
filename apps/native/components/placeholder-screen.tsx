import { BlurView } from "expo-blur"
import { ScrollView, Text, View } from "react-native"

interface PlaceholderScreenProps {
  eyebrow: string
  title: string
  summary: string
  bullets: string[]
}

export function PlaceholderScreen({
  eyebrow,
  title,
  summary,
  bullets,
}: PlaceholderScreenProps) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F3F4F6" }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, gap: 20 }}
    >
      <View
        style={{
          gap: 10,
          padding: 20,
          borderRadius: 28,
          borderCurve: "continuous",
          backgroundColor: "#0F172A",
        }}
      >
        <Text
          selectable
          style={{
            color: "#C7D2FE",
            fontSize: 12,
            fontWeight: "700",
            letterSpacing: 1,
            textTransform: "uppercase",
          }}
        >
          {eyebrow}
        </Text>
        <Text selectable style={{ color: "#FFFFFF", fontSize: 30, fontWeight: "700" }}>
          {title}
        </Text>
        <Text selectable style={{ color: "#CBD5E1", fontSize: 16, lineHeight: 22 }}>
          {summary}
        </Text>
      </View>

      <BlurView
        intensity={55}
        tint="light"
        style={{
          gap: 14,
          padding: 18,
          borderRadius: 24,
          borderCurve: "continuous",
          overflow: "hidden",
          backgroundColor: "rgba(255,255,255,0.78)",
          boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
        }}
      >
        <Text selectable style={{ color: "#111827", fontSize: 18, fontWeight: "700" }}>
          Migration checkpoints
        </Text>
        {bullets.map((bullet) => (
          <View
            key={bullet}
            style={{
              flexDirection: "row",
              gap: 12,
              alignItems: "flex-start",
            }}
          >
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                marginTop: 8,
                backgroundColor: "#2563EB",
              }}
            />
            <Text
              selectable
              style={{
                flex: 1,
                color: "#1F2937",
                fontSize: 15,
                lineHeight: 22,
              }}
            >
              {bullet}
            </Text>
          </View>
        ))}
      </BlurView>
    </ScrollView>
  )
}
