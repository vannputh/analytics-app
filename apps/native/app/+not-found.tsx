import { Link } from "expo-router"
import { ScrollView, Text, View } from "react-native"

export default function NotFound() {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F8FAFC" }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 24, gap: 18 }}
    >
      <View style={{ gap: 10 }}>
        <Text selectable style={{ fontSize: 28, fontWeight: "700", color: "#0F172A" }}>
          Screen not found
        </Text>
        <Text selectable style={{ fontSize: 16, lineHeight: 22, color: "#475569" }}>
          This Expo migration shell does not have a route for the requested path yet.
        </Text>
      </View>
      <Link href="/login" style={{ color: "#2563EB", fontSize: 16, fontWeight: "600" }}>
        Go to login
      </Link>
    </ScrollView>
  )
}
