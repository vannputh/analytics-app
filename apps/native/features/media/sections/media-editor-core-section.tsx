import { ActivityIndicator, Text, View } from "react-native"

import {
  MEDIUM_OPTIONS,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
  type MediaDraft,
} from "@analytics/domain"

import { MediaChoiceRow } from "@/features/media/components/media-choice-row"
import { MediaEditorSearchResultRow } from "@/features/media/media-editor-search-result-row"
import { MediaFormField } from "@/features/media/primitives/media-form-field"
import { createMediaSearchListItemFromMetadataResult } from "@/features/media/media-search-list-item"
import { MediaTextField } from "@/features/media/primitives/media-text-field"
import { MediaSurface } from "@/features/media/media-surface"
import type { MetadataSearchResult } from "@/features/media/media-types"
import { MEDIA_PRIMARY_TINT } from "@/features/media/media-ui"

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
          <View style={{ gap: 10 }}>
            {searchResults.map((result) => (
              <MediaEditorSearchResultRow
                key={result.id}
                item={createMediaSearchListItemFromMetadataResult(result)}
                onPress={() => onSearchResultPress(result)}
              />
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
