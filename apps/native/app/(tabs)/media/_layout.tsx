import { Stack } from "expo-router"

import { MediaDiaryProvider } from "@/features/media/media-diary-provider"
import { HeaderActions } from "@/features/media/media-header-actions"


export default function MediaLayout() {
  return (
    <MediaDiaryProvider>
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            title: "Media",
            headerLargeTitle: true,
            headerRight: () => <HeaderActions />,
          }}
        />
        <Stack.Screen
          name="add"
          options={{
            title: "Add Entry",
            presentation: "formSheet",
          }}
        />
        <Stack.Screen
          name="filters"
          options={{
            title: "Filters",
            presentation: "formSheet",
          }}
        />
        <Stack.Screen
          name="batch-edit"
          options={{
            title: "Batch Edit",
            presentation: "formSheet",
          }}
        />
        <Stack.Screen
          name="display-preferences"
          options={{
            title: "Display",
            presentation: "formSheet",
          }}
        />
        <Stack.Screen
          name="watch-this"
          options={{
            title: "Watch This",
            presentation: "formSheet",
          }}
        />
        <Stack.Screen
          name="entry/[id]"
          options={{
            title: "Entry",
          }}
        />
        <Stack.Screen
          name="entry/[id]/edit"
          options={{
            title: "Edit Entry",
            presentation: "formSheet",
          }}
        />
      </Stack>
    </MediaDiaryProvider>
  )
}
