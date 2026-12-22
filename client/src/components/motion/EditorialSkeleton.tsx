function Bone({ className = '' }: { className?: string }) {
  return (
    <div
      className={`sweety-shimmer rounded-lg ${className}`}
      aria-hidden="true"
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-7" role="status" aria-label="Loading your daily journal…">
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Bone className="h-[116px] rounded-2xl" />
        <Bone className="h-[116px] rounded-2xl" />
        <Bone className="h-[116px] rounded-2xl" />
        <Bone className="h-[116px] rounded-2xl" />
      </div>
      <div className="sweety-card p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <Bone className="h-3 w-24" />
            <Bone className="h-8 w-48" />
            <Bone className="h-4 w-72" />
          </div>
          <Bone className="h-16 w-64 rounded-2xl" />
        </div>
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Bone key={i} className="h-[228px] rounded-2xl" />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Bone className="h-[290px] rounded-2xl" />
        <Bone className="h-[290px] rounded-2xl" />
      </div>
    </div>
  );
}

export function ReadingsSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading your readings…">
      {[0, 1, 2].map((g) => (
        <div key={g} className="sweety-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line bg-ivory/75 px-5 py-3">
            <Bone className="h-4 w-44" />
            <Bone className="h-5 w-24 rounded-full" />
          </div>
          <div className="divide-y divide-line/70 px-5">
            {[0, 1].map((row) => (
              <div key={row} className="flex items-center justify-between py-4">
                <div className="space-y-2">
                  <Bone className="h-4 w-32" />
                  <Bone className="h-3 w-24" />
                </div>
                <Bone className="h-7 w-20" />
              </div>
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
      {[0, 1, 2].map((section) => (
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
