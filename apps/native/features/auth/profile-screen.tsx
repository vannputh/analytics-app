import { Alert, Pressable, ScrollView, Text, View } from "react-native"

import * as Haptics from "expo-haptics"
import { Image } from "expo-image"

import { useAuth } from "@/components/auth-provider"

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: string
  label: string
  value: string
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 14,
          borderCurve: "continuous",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#E2E8F0",
        }}
      >
        <Image source={icon} style={{ width: 18, height: 18, tintColor: "#0F172A" }} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text selectable style={{ fontSize: 13, fontWeight: "600", color: "#64748B", textTransform: "uppercase" }}>
          {label}
        </Text>
        <Text selectable style={{ fontSize: 16, lineHeight: 22, color: "#0F172A" }}>
          {value}
        </Text>
      </View>
    </View>
  )
}

export function NativeProfileScreen() {
  const { profile, signOut, user } = useAuth()

  async function handleSignOut() {
    try {
      await Haptics.selectionAsync()
      await signOut()
    } catch (error) {
      Alert.alert("Unable to sign out", error instanceof Error ? error.message : "Unknown error")
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F8FAFC" }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, gap: 20 }}
    >
      <View
        style={{
          gap: 12,
          padding: 22,
          borderRadius: 28,
          borderCurve: "continuous",
          backgroundColor: "#0F172A",
        }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 22,
            borderCurve: "continuous",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255,255,255,0.12)",
          }}
        >
          <Image source="sf:person.crop.circle.fill" style={{ width: 30, height: 30, tintColor: "#FFFFFF" }} />
        </View>
        <View style={{ gap: 4 }}>
          <Text selectable style={{ fontSize: 12, fontWeight: "700", letterSpacing: 1, color: "#93C5FD", textTransform: "uppercase" }}>
            Account
          </Text>
          <Text selectable style={{ fontSize: 28, fontWeight: "700", color: "#FFFFFF" }}>
            Signed in on this device
          </Text>
          <Text selectable style={{ fontSize: 15, lineHeight: 22, color: "#CBD5E1" }}>
            Expo is now the primary auth entry. Your account state and sign-out action live here.
          </Text>
        </View>
      </View>

      <View
        style={{
          gap: 4,
          padding: 18,
          borderRadius: 24,
          borderCurve: "continuous",
          backgroundColor: "#FFFFFF",
          boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
        }}
      >
        <InfoRow icon="sf:envelope.fill" label="Email" value={user?.email ?? profile?.email ?? "Unknown"} />
        <InfoRow icon="sf:checkmark.seal.fill" label="Status" value={profile?.status ?? "Unknown"} />
        <InfoRow icon="sf:person.badge.shield.checkmark.fill" label="Role" value={profile?.is_admin ? "Admin" : "Member"} />
      </View>

      <Pressable
        onPress={handleSignOut}
        style={{
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 22,
          borderCurve: "continuous",
          paddingVertical: 18,
          backgroundColor: "#DC2626",
        }}
      >
        <Text selectable style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}>
          Sign Out
        </Text>
      </Pressable>
    </ScrollView>
  )
}
