export default function AnalyticsPage() {
  return (
    <main className="min-h-screen bg-background px-6 py-16">
      <div className="mx-auto flex max-w-2xl flex-col gap-6 rounded-3xl border bg-card p-8">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">
          Insights Moved
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Media analytics now lives in the native Insights tab.
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">
          The shipped analytics experience is now the Expo-native dashboard under `apps/native`,
          with session-local filters, KPI cards, monthly bars, and ranked breakdowns.
        </p>
        <div className="rounded-2xl bg-muted/50 px-4 py-3">
          <p className="text-sm font-mono">Run `bun run native:start` to open the native Insights tab.</p>
        </div>
      </div>
    </main>
  )
}
