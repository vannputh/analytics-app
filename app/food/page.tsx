export default function FoodPage() {
  return (
    <main className="min-h-screen bg-background px-6 py-16">
      <div className="mx-auto flex max-w-2xl flex-col gap-6 rounded-3xl border bg-card p-8">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">
          Food Moved
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          The food diary now lives in Expo.
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">
          The shipped food experience is now the native calendar-first diary in `apps/native`,
          including add/edit flows, detail screens, quick add, duplicate, and delete actions.
        </p>
        <p className="text-sm leading-6 text-muted-foreground">
          The legacy browser analytics screen at `/food/analytics` remains temporarily available
          while native food analytics is still being migrated.
        </p>
        <div className="rounded-2xl bg-muted/50 px-4 py-3">
          <p className="text-sm font-mono">Run `bun run native:start` to open the native food diary.</p>
        </div>
      </div>
    </main>
  )
}
