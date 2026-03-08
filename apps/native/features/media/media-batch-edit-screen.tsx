import { useState } from "react"
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native"

import { router } from "expo-router"

import { normalizeLanguage } from "@analytics/domain"

import {
  DEFAULT_BATCH_EDIT_FORM_STATE,
  type BatchEditFormState,
} from "@/features/media/media-types"
import { useMediaDiary } from "@/features/media/media-diary-provider"

function Surface({ children }: { children: React.ReactNode }) {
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
      {children}
    </View>
  )
}

function Input({
  onChangeText,
  placeholder,
  value,
}: {
  onChangeText(value: string): void
  placeholder: string
  value: string
}) {
  return (
    <TextInput
      autoCapitalize="none"
      autoCorrect={false}
      onChangeText={onChangeText}
      placeholder={placeholder}
      value={value}
      style={{
        borderRadius: 18,
        borderCurve: "continuous",
        backgroundColor: "#F8FAFC",
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
      }}
    />
  )
}

function toNumber(value: string) {
  if (!value.trim()) {
    return null
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function MediaBatchEditScreen() {
  const { batchEditSelectedEntries, selectedEntries } = useMediaDiary()
  const [form, setForm] = useState<BatchEditFormState>(DEFAULT_BATCH_EDIT_FORM_STATE)
  const [saving, setSaving] = useState(false)

  async function handleApply() {
    setSaving(true)

    try {
      await batchEditSelectedEntries({
        appendGenres: form.appendGenres
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        episodes: toNumber(form.episodes),
        language: form.language.trim() ? normalizeLanguage(form.language) : undefined,
        medium: form.medium.trim() || undefined,
        platform: form.platform.trim() || undefined,
        price: toNumber(form.price),
        status: form.status.trim() || undefined,
        type: form.type.trim() || undefined,
      })

      router.back()
    } catch (error) {
      Alert.alert("Batch edit failed", error instanceof Error ? error.message : "Unknown error")
    } finally {
      setSaving(false)
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F8FAFC" }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 40 }}
    >
      <Surface>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
          Batch edit {selectedEntries.length} entries
        </Text>
        <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#475569" }}>
          Leave a field empty to keep the current value. Genres are appended without duplicates.
        </Text>
      </Surface>

      <Surface>
        <Input
          value={form.status}
          onChangeText={(value) => setForm((current) => ({ ...current, status: value }))}
          placeholder="Status"
        />
        <Input
          value={form.medium}
          onChangeText={(value) => setForm((current) => ({ ...current, medium: value }))}
          placeholder="Medium"
        />
        <Input
          value={form.type}
          onChangeText={(value) => setForm((current) => ({ ...current, type: value }))}
          placeholder="Type"
        />
        <Input
          value={form.platform}
          onChangeText={(value) => setForm((current) => ({ ...current, platform: value }))}
          placeholder="Platform"
        />
        <Input
          value={form.language}
          onChangeText={(value) => setForm((current) => ({ ...current, language: value }))}
          placeholder="Language"
        />
        <Input
          value={form.episodes}
          onChangeText={(value) => setForm((current) => ({ ...current, episodes: value }))}
          placeholder="Episodes"
        />
        <Input
          value={form.price}
          onChangeText={(value) => setForm((current) => ({ ...current, price: value }))}
          placeholder="Price"
        />
        <Input
          value={form.appendGenres}
          onChangeText={(value) => setForm((current) => ({ ...current, appendGenres: value }))}
          placeholder="Append genres"
        />
      </Surface>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <Pressable
          onPress={() => router.back()}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderCurve: "continuous",
            paddingVertical: 16,
            backgroundColor: "#E2E8F0",
          }}
        >
          <Text selectable style={{ fontSize: 16, fontWeight: "700", color: "#0F172A" }}>
            Cancel
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            void handleApply()
          }}
          disabled={saving}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderCurve: "continuous",
            paddingVertical: 16,
            backgroundColor: saving ? "#93C5FD" : "#2563EB",
          }}
        >
          <Text selectable style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}>
            {saving ? "Applying…" : "Apply"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  )
}
