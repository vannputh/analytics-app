import { Stack } from "expo-router"

export default function InsightsFiltersLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Filters" }} />
      <Stack.Screen name="[group]" options={{ title: "Options" }} />
    </Stack>
  )
}
