import { ActivityIndicator, Text, View } from "react-native"

interface AuthStartupScreenProps {
  detail: string
  loading?: boolean
  title: string
}

export function AuthStartupScreen({
  detail,
  loading = false,
  title,
}: AuthStartupScreenProps) {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        padding: 24,
        backgroundColor: "#000000",
      }}
    >
      <View
        style={{
          flex: 1,
          width: "100%",
          maxWidth: 420,
          alignSelf: "center",
          justifyContent: "flex-end",
          gap: 24,
        }}
      >
        <Text
          selectable
          style={{
            textAlign: "center",
            fontSize: 28,
            fontWeight: "700",
            letterSpacing: -0.8,
            color: "#FFFFFF",
            textTransform: "lowercase",
          }}
        >
          analytics
        </Text>

        <View
          style={{
            minHeight: 560,
            gap: 16,
            padding: 24,
            justifyContent: "flex-end",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,
            borderCurve: "continuous",
            backgroundColor: "#FFFFFF",
          }}
        >
          <Text selectable style={{ fontSize: 28, fontWeight: "700", color: "#111111" }}>
            {title}
          </Text>
          <Text selectable style={{ fontSize: 15, lineHeight: 22, color: "#52525B" }}>
            {detail}
          </Text>

          <View
            style={{
              minHeight: 54,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              borderRadius: 18,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: "#E4E4E7",
              paddingHorizontal: 16,
              paddingVertical: 14,
              backgroundColor: "#FAFAFA",
            }}
          >
            {loading ? <ActivityIndicator color="#111111" /> : null}
            <Text selectable style={{ flex: 1, fontSize: 14, lineHeight: 20, color: "#52525B" }}>
              {loading
                ? "Checking your saved session and approval status."
                : "Set the Expo public Supabase and API variables, then restart the native app."}
            </Text>
          </View>
        </View>
      </View>
    </View>
  )
}
