import { PlaceholderScreen } from "@/components/placeholder-screen"

export default function InsightsScreen() {
  return (
    <PlaceholderScreen
      eyebrow="Phase 6"
      title="Analytics and AI"
      summary="The insights tab will unify media analytics, food analytics, AI queries, and AI action confirmation behind shared metric code and native renderers."
      bullets={[
        "KPIs and drill-down math stay in shared hooks and domain helpers.",
        "Native chart renderers replace web chart components without changing metric definitions.",
        "AI routes move to Expo API handlers so Gemini and service-role logic no longer depend on Next.js.",
      ]}
    />
  )
}
