export default function SkeletonCard() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_-4px_rgba(6,37,71,0.08)]">
      <div className="relative aspect-[16/9] w-full skeleton-shimmer">
        <div className="absolute left-3 top-3 h-5 w-20 rounded-full bg-white/60" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 h-5 w-28 rounded-full skeleton-shimmer" />
        <div className="h-5 w-11/12 rounded-md skeleton-shimmer" />
        <div className="mt-2 h-5 w-3/4 rounded-md skeleton-shimmer" />
        <div className="mt-4 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="h-6 w-6 rounded-lg skeleton-shimmer" />
            <div className="h-4 w-2/3 rounded-md skeleton-shimmer" />
          </div>
          <div className="flex items-center gap-2.5">
            <div className="h-6 w-6 rounded-lg skeleton-shimmer" />
            <div className="h-4 w-1/2 rounded-md skeleton-shimmer" />
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <div className="h-4 w-24 rounded-md skeleton-shimmer" />
          <div className="h-6 w-16 rounded-full skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}
