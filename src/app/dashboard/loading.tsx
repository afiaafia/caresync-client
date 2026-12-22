export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-28 animate-pulse rounded-[2rem] border border-amber-900/10 bg-white/80 dark:border-amber-400/15 dark:bg-slate-900/80" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            className="h-32 animate-pulse rounded-2xl border border-slate-200/70 bg-white/75 dark:border-slate-800 dark:bg-slate-900/70"
            key={n}
          />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-[2rem] border border-slate-200/70 bg-white/75 dark:border-slate-800 dark:bg-slate-900/70" />
    </div>
  );
}
