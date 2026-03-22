import type { ReactNode } from "react"
import { Text, View } from "react-native"

import { MediaButton } from "@/features/media/media-button"
import { MediaDetailSurface } from "@/features/media/components/media-detail-surface"

const C = {
  text: "#FFFFFF",
}

export function MediaDetailMetadataSection({
  children,
  loading,
  onFetchOmdb,
  onFetchTmdb,
}: {
  children?: ReactNode
  loading: boolean
  onFetchOmdb(): void
  onFetchTmdb(): void
}) {
  return (
    <MediaDetailSurface>
      <Text selectable style={{ fontSize: 17, fontWeight: "600", color: C.text }}>
        Metadata refresh
      </Text>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <MediaButton
          label={loading ? "Loading…" : "TMDB"}
          onPress={onFetchTmdb}
          style={{ flex: 1 }}
          tone="dark"
          variant="primary"
        />
        <MediaButton
          label={loading ? "Loading…" : "OMDB"}
          onPress={onFetchOmdb}
          style={{ flex: 1 }}
          tone="dark"
          variant="secondary"
        />
      </View>
      {children}
    </MediaDetailSurface>
  )
}
