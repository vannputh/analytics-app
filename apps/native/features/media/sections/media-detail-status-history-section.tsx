import { Text, View } from "react-native"

import { MediaDetailSurface } from "@/features/media/components/media-detail-surface"
import { MEDIA_DETAIL_SURFACE_RAISED } from "@/features/media/media-ui"

const C = {
  label: "#A1A1AA",
  text: "#FFFFFF",
}

export function MediaDetailStatusHistorySection({
  statusHistory,
}: {
  statusHistory: string[]
}) {
  return (
    <MediaDetailSurface>
      <Text selectable style={{ fontSize: 17, fontWeight: "600", color: C.text }}>
        Status history
      </Text>
      {statusHistory.length === 0 ? (
        <Text selectable style={{ fontSize: 15, lineHeight: 22, color: C.label }}>
          No status changes recorded yet.
        </Text>
      ) : (
        <View style={{ gap: 10 }}>
          {statusHistory.map((item) => (
            <View
              key={item}
              style={{
                borderRadius: 12,
                borderCurve: "continuous",
                padding: 14,
                backgroundColor: MEDIA_DETAIL_SURFACE_RAISED,
              }}
            >
              <Text selectable style={{ fontSize: 14, lineHeight: 20, color: C.text }}>
                {item}
              </Text>
            </View>
          ))}
        </View>
      )}
    </MediaDetailSurface>
  )
}
