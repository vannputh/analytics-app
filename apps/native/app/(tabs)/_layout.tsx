import { Redirect } from "expo-router"
import { NativeTabs, Icon, Label } from "expo-router/unstable-native-tabs"

import { useAuth } from "@/components/auth-provider"
import { AuthStartupScreen } from "@/features/auth/auth-startup-screen"

export default function TabLayout() {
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
    <NativeTabs minimizeBehavior="onScrollDown" tintColor="#2563EB">
      <NativeTabs.Trigger name="media">
        <Label>Media</Label>
        <Icon sf={{ default: "film", selected: "film.fill" }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="food">
        <Label>Food</Label>
        <Icon sf={{ default: "fork.knife", selected: "fork.knife.circle.fill" }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="insights">
        <Label>Insights</Label>
        <Icon sf={{ default: "chart.xyaxis.line", selected: "chart.bar.fill" }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <Label>Profile</Label>
        <Icon sf={{ default: "person.crop.circle", selected: "person.crop.circle.fill" }} />
      </NativeTabs.Trigger>
    </NativeTabs>
  )
}
