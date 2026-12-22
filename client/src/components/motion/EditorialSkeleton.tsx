function Bone({ className = '' }: { className?: string }) {
  return <div className={`sweety-shimmer rounded-lg ${className}`} aria-hidden="true" />;
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading your daily journal…">
      {/* Hero Botanical Summary Banner Skeleton */}
      <Bone className="h-[210px] rounded-3xl" />

      {/* Four Moments Skeleton */}
      <div className="sweety-card p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <Bone className="h-3 w-24" />
            <Bone className="h-8 w-48" />
          </div>
          <Bone className="h-14 w-64 rounded-2xl" />
        </div>
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Bone key={i} className="h-[232px] rounded-2xl" />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Bone className="h-[285px] rounded-2xl" />
        <Bone className="h-[285px] rounded-2xl" />
      </div>
    </div>
  );
}

export function ReadingsSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading your readings…">
      {[0, 1, 2].map((g) => (
        <div key={g} className="sweety-card overflow-hidden p-5">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <Bone className="h-4 w-44" />
            <Bone className="h-5 w-28 rounded-full" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[0, 1, 2, 3].map((slot) => (
              <Bone key={slot} className="h-[88px] rounded-xl" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ReportsSkeleton() {
  return (
    <div className="space-y-7" role="status" aria-label="Calculating your reports…">
      <Bone className="h-[140px] rounded-2xl" />
      {[0, 1].map((section) => (
        <div key={section} className="sweety-card p-6 sm:p-7">
          <div className="flex items-center justify-between border-b border-line pb-5">
            <div className="flex items-center gap-3">
              <Bone className="h-10 w-10 rounded-xl" />
              <div className="space-y-2">
                <Bone className="h-6 w-40" />
                <Bone className="h-3.5 w-32" />
              </div>
            </div>
            <Bone className="h-6 w-24 rounded-full" />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            {[0, 1, 2, 3].map((c) => (
              <Bone key={c} className="h-[108px] rounded-2xl" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
