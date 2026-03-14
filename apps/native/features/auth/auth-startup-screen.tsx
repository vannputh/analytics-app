import { ActivityIndicator, Text, View } from "react-native"

import { AuthScreenShell } from "@/features/auth/auth-screen-shell"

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
    <AuthScreenShell title={title} detail={detail}>
      {({ dense, inputPaddingVertical }) => (
        <View>
          <View
            style={{
              minHeight: dense ? 50 : 54,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              borderRadius: 18,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: "#E4E4E7",
              paddingHorizontal: 16,
              paddingVertical: inputPaddingVertical,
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
      )}
    </AuthScreenShell>
  )
}
