export function NewsListSkeleton() {
  return (
    <div className="space-y-8" aria-hidden>
      <div className="animate-pulse space-y-3">
        <div className="h-10 w-64 rounded-xl bg-slate-200" />
        <div className="h-4 w-full max-w-xl rounded bg-slate-100" />
      </div>
      <div className="flex gap-2 overflow-hidden">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-10 w-24 shrink-0 animate-pulse rounded-full bg-slate-200" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="h-[440px] animate-pulse rounded-[24px] bg-slate-200 lg:col-span-2" />
        <div className="grid gap-4">
          <div className="h-[210px] animate-pulse rounded-[24px] bg-slate-200" />
          <div className="h-[210px] animate-pulse rounded-[24px] bg-slate-200" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="animate-pulse overflow-hidden rounded-[22px] border border-slate-200 bg-white">
            <div className="aspect-video bg-slate-100" />
            <div className="space-y-2 p-4">
              <div className="h-3 w-20 rounded bg-slate-200" />
              <div className="h-5 w-4/5 rounded bg-slate-200" />
              <div className="h-4 w-full rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function NewsDetailSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse space-y-6" aria-hidden>
      <div className="h-3 w-40 rounded bg-slate-200" />
      <div className="h-14 w-4/5 rounded-xl bg-slate-200" />
      <div className="h-[420px] rounded-[24px] bg-slate-200 sm:h-[640px]" />
      <div className="space-y-3">
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-11/12 rounded bg-slate-100" />
        <div className="h-4 w-4/5 rounded bg-slate-100" />
      </div>
    </div>
  )
}
