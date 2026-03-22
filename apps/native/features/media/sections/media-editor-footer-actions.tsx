import { View } from "react-native"

import { MediaActionButton } from "@/features/media/primitives/media-action-button"

export function MediaEditorFooterActions({
  mode,
  onCancel,
  onSave,
  saving,
}: {
  mode: "create" | "edit"
  onCancel(): void
  onSave(): void
  saving: boolean
}) {
  return (
    <View style={{ flexDirection: "row", gap: 12 }}>
      <MediaActionButton label="Cancel" onPress={onCancel} style={{ flex: 1 }} variant="muted" />
      <MediaActionButton
        label={saving ? "Saving…" : mode === "edit" ? "Save changes" : "Create entry"}
        onPress={onSave}
        style={{ flex: 1 }}
        variant="solid"
      />
    </View>
  )
}
