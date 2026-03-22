import { StyleSheet, Text, View } from "react-native"

import type { MediaMetadata, MediaMetadataOverrideField } from "@analytics/domain"

import { MediaButton } from "@/features/media/media-button"

const C = {
  surface: "#1C1C1E",
  border: "rgba(255,255,255,0.12)",
  label: "#A1A1AA",
  text: "#FFFFFF",
}

function formatMetadataValue(value: unknown) {
  if (Array.isArray(value)) {
    return value.join(", ")
  }

  if (value === null || value === undefined || value === "") {
    return "Empty"
  }

  return String(value)
}

export function MediaMetadataReview({
  conflictFields,
  onApply,
  onDiscard,
  onToggleField,
  overrideFields,
  pendingMetadata,
}: {
  conflictFields: MediaMetadataOverrideField[]
  onApply(): void
  onDiscard(): void
  onToggleField(field: MediaMetadataOverrideField): void
  overrideFields: MediaMetadataOverrideField[]
  pendingMetadata: MediaMetadata | null
}) {
  if (!pendingMetadata || conflictFields.length === 0) {
    return null
  }

  return (
    <View
      style={{
        gap: 14,
        padding: 18,
        borderRadius: 20,
        borderCurve: "continuous",
        backgroundColor: C.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: C.border,
      }}
    >
      <View style={{ gap: 4 }}>
        <Text selectable style={{ fontSize: 17, fontWeight: "600", color: C.text }}>
          Review metadata changes
        </Text>
        <Text selectable style={{ fontSize: 15, lineHeight: 22, color: C.label }}>
          Select the fetched fields you want to overwrite.
        </Text>
      </View>

      <View style={{ gap: 10 }}>
        {conflictFields.map((field) => {
          const active = overrideFields.includes(field)

          return (
            <MediaButton
              key={field}
              align="leading"
              detail={formatMetadataValue(pendingMetadata[field])}
              label={field.replace(/_/g, " ")}
              onPress={() => onToggleField(field)}
              selected={active}
              tone="dark"
              variant="chip"
            />
          )
        })}
      </View>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <MediaButton label="Discard" onPress={onDiscard} style={{ flex: 1 }} tone="dark" variant="secondary" />
        <MediaButton label="Apply" onPress={onApply} style={{ flex: 1 }} tone="dark" variant="primary" />
      </View>
    </View>
  )
}
