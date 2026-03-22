import type { ReactNode } from "react"
import { StyleSheet, View } from "react-native"

import {
  MEDIA_DETAIL_BORDER,
  MEDIA_DETAIL_SURFACE,
  MEDIA_PANEL_RADIUS,
} from "@/features/media/media-ui"

export function MediaDetailSurface({ children }: { children: ReactNode }) {
  return (
    <View
      style={{
        gap: 14,
        padding: 18,
        borderRadius: MEDIA_PANEL_RADIUS,
        borderCurve: "continuous",
        backgroundColor: MEDIA_DETAIL_SURFACE,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: MEDIA_DETAIL_BORDER,
      }}
    >
      {children}
    </View>
  )
}
