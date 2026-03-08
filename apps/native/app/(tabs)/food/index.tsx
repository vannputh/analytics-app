import { PlaceholderScreen } from "@/components/placeholder-screen"

export default function FoodScreen() {
  return (
    <PlaceholderScreen
      eyebrow="Phase 5"
      title="Food workspace"
      summary="This tab is reserved for the native food diary, calendar, place enrichment, image flows, and detail surfaces."
      bullets={[
        "Local-first place autocomplete and Google fallback stay behaviorally identical.",
        "Food entry forms move to native sheets with image, crop, and camera-friendly flows.",
        "Detail dialogs become route-based native detail screens with segmented sections.",
      ]}
    />
  )
}
