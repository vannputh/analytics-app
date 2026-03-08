export default function RootPage() {
  return (
    <main className="min-h-screen bg-background px-6 py-16">
      <div className="mx-auto flex max-w-2xl flex-col gap-6 rounded-3xl border bg-card p-8">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">
          Expo Cutover
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">This app now opens in Expo first.</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          The legacy Next.js landing page and web login flow have been removed. Use the native app
          in `apps/native` for sign-in, request access, and your first-run experience.
        </p>
        <div className="rounded-2xl bg-muted/50 px-4 py-3">
          <p className="text-sm font-mono">Run `bun run native:start` to launch the Expo app.</p>
        </div>
      </div>
    </main>
  )
}
