import { ActivityIndicator, Pressable, Text, View } from "react-native"

import {
  MEDIUM_OPTIONS,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
  type MediaDraft,
} from "@analytics/domain"

import { MediaChoiceRow } from "@/features/media/components/media-choice-row"
import { MediaFormField } from "@/features/media/primitives/media-form-field"
import { MediaTextField } from "@/features/media/primitives/media-text-field"
import { MediaSurface } from "@/features/media/media-surface"
import type { MetadataSearchResult } from "@/features/media/media-types"
import {
  MEDIA_FORM_FILL,
  MEDIA_HAIRLINE,
  MEDIA_PRIMARY_TINT,
  MEDIA_PRIMARY_TINT_MUTED,
} from "@/features/media/media-ui"

export function MediaEditorCoreSection({
  draft,
  onChangeTitle,
  onSearchResultPress,
  onSelectMedium,
  onSelectStatus,
  onSelectType,
  searchError,
  searchLoading,
  searchResults,
}: {
  draft: MediaDraft
  onChangeTitle(value: string): void
  onSearchResultPress(result: MetadataSearchResult): void
  onSelectMedium(value: string): void
  onSelectStatus(value: string): void
  onSelectType(value: string): void
  searchError: string | null
  searchLoading: boolean
  searchResults: MetadataSearchResult[]
}) {
  return (
    <MediaSurface>
      <MediaFormField label="Title">
        <MediaTextField
          autoCapitalize="sentences"
          value={draft.title}
          onChangeText={onChangeTitle}
          placeholder="Title"
        />
        {searchLoading ? <ActivityIndicator color={MEDIA_PRIMARY_TINT} /> : null}
        {searchError ? (
          <View
            style={{
              borderRadius: 16,
              borderCurve: "continuous",
              backgroundColor: "rgba(185, 28, 28, 0.08)",
              paddingHorizontal: 14,
              paddingVertical: 12,
            }}
          >
            <Text selectable style={{ fontSize: 13, lineHeight: 18, color: "#991B1B" }}>
              {searchError}
            </Text>
          </View>
        ) : null}
        {searchResults.length > 0 ? (
          <View
            style={{
              overflow: "hidden",
              borderRadius: 18,
              borderCurve: "continuous",
              backgroundColor: MEDIA_FORM_FILL,
              borderWidth: 1,
              borderColor: MEDIA_HAIRLINE,
            }}
          >
            {searchResults.map((result, index) => (
              <Pressable
                key={result.id}
                accessibilityRole="button"
                onPress={() => onSearchResultPress(result)}
                style={{
                  gap: 3,
                  paddingHorizontal: 16,
                  paddingVertical: 13,
                  borderBottomWidth: index === searchResults.length - 1 ? 0 : 1,
                  borderBottomColor: MEDIA_HAIRLINE,
                }}
              >
                <Text selectable style={{ fontSize: 15, fontWeight: "700", color: MEDIA_PRIMARY_TINT }}>
                  {result.title}
                </Text>
                <Text
                  selectable
                  style={{ fontSize: 13, lineHeight: 18, color: MEDIA_PRIMARY_TINT_MUTED }}
                >
                  {[result.year, result.media_type === "tv" ? "TV Show" : "Movie"]
                    .filter(Boolean)
                    .join(" • ")}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </MediaFormField>

      <MediaFormField label="Status">
        <MediaChoiceRow options={STATUS_OPTIONS} value={draft.status ?? null} onSelect={onSelectStatus} />
      </MediaFormField>

      <MediaFormField label="Medium">
        <MediaChoiceRow options={MEDIUM_OPTIONS} value={draft.medium ?? null} onSelect={onSelectMedium} />
      </MediaFormField>

      <MediaFormField label="Type">
        <MediaChoiceRow options={TYPE_OPTIONS} value={draft.type ?? null} onSelect={onSelectType} />
      </MediaFormField>
    </MediaSurface>
  )
}
