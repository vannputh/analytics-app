import { Redirect, Tabs } from "expo-router"

import { useAuth } from "@/components/auth-provider"
import { AuthStartupScreen } from "@/features/auth/auth-startup-screen"

export default function WebTabLayout() {
  const { configurationError, initialized, isApproved } = useAuth()

  if (!initialized) {
    return (
      <AuthStartupScreen
        loading
        title="Opening your diary"
        detail="Preparing your account, restoring your session, and checking approval before the app loads."
      />
    )
  }

  if (configurationError || !isApproved) {
    return <Redirect href="/login" />
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#2563EB",
      }}
    >
      <Tabs.Screen name="media" options={{ title: "Media" }} />
      <Tabs.Screen name="food" options={{ title: "Food" }} />
      <Tabs.Screen name="insights" options={{ title: "Insights" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  )
}
