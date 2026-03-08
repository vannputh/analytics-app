export default function MediaPage() {
  return (
    <main className="min-h-screen bg-background px-6 py-16">
      <div className="mx-auto flex max-w-2xl flex-col gap-6 rounded-3xl border bg-card p-8">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">
          Media Moved
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">The media diary now lives in Expo.</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          The full media workspace, including add/edit flows, quick progress actions, watch-this,
          and batch tools, now ships in the native app under `apps/native`.
        </p>
        <div className="rounded-2xl bg-muted/50 px-4 py-3">
          <p className="text-sm font-mono">Run `bun run native:start` to open the native media diary.</p>
        </div>
      </div>
    </main>
  )
}
