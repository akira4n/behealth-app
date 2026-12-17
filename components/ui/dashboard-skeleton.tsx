export function DashboardShellSkeleton() {
  return (
    <div className="dash-root" aria-busy="true" aria-label="Memuat dashboard">
      <div className="dash-backdrop" aria-hidden="true" />
      <div className="app-shell">
        <aside className="left-rail">
          <div className="space-y-6">
            <div className="h-9 w-36 animate-pulse rounded-xl bg-emerald-tint/60" />
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="h-11 w-full animate-pulse rounded-xl bg-dash-canvas"
                />
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <div className="h-10 w-full animate-pulse rounded-xl bg-dash-canvas" />
            <div className="h-14 w-full animate-pulse rounded-2xl bg-dash-canvas" />
          </div>
        </aside>

        <main className="dash-main">
          <div className="space-y-4">
            <div className="h-8 w-56 animate-pulse rounded-full bg-emerald-tint/70" />
            <div className="h-72 w-full animate-pulse rounded-3xl bg-white/80" />
            <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-36 animate-pulse rounded-2xl bg-white/80"
                />
              ))}
            </div>
            <div className="h-44 w-full animate-pulse rounded-3xl bg-white/80" />
          </div>
        </main>
      </div>
    </div>
  );
}
