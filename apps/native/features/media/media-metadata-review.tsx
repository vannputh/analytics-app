import { Pressable, Text, View } from "react-native"

import type { MediaMetadata, MediaMetadataOverrideField } from "@analytics/domain"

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
        borderRadius: 24,
        borderCurve: "continuous",
        backgroundColor: "#FFFFFF",
        boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
      }}
    >
      <View style={{ gap: 4 }}>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
          Review metadata changes
        </Text>
        <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#475569" }}>
          Select the fetched fields you want to overwrite.
        </Text>
      </View>

      <View style={{ gap: 10 }}>
        {conflictFields.map((field) => {
          const active = overrideFields.includes(field)

          return (
            <Pressable
              key={field}
              onPress={() => onToggleField(field)}
              style={{
                gap: 6,
                borderRadius: 18,
                borderCurve: "continuous",
                padding: 14,
                backgroundColor: active ? "#DBEAFE" : "#F8FAFC",
              }}
            >
              <Text selectable style={{ fontSize: 14, fontWeight: "700", color: "#0F172A" }}>
                {field.replace(/_/g, " ")}
              </Text>
              <Text selectable style={{ fontSize: 13, lineHeight: 18, color: "#334155" }}>
                {formatMetadataValue(pendingMetadata[field])}
              </Text>
            </Pressable>
          )
        })}
      </View>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <Pressable
          onPress={onDiscard}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderCurve: "continuous",
            paddingVertical: 14,
            backgroundColor: "#E2E8F0",
          }}
        >
          <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#0F172A" }}>
            Discard
          </Text>
        </Pressable>
        <Pressable
          onPress={onApply}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderCurve: "continuous",
            paddingVertical: 14,
            backgroundColor: "#2563EB",
          }}
        >
          <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#FFFFFF" }}>
            Apply
          </Text>
        </Pressable>
      </View>
    </View>
  )
}
