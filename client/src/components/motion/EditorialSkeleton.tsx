import { Card, CardContent, CardHeader } from '../ui/card';
import { Skeleton } from '../ui/skeleton';

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading your daily journal…">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <Skeleton className="h-[185px] rounded-2xl" />
        <Skeleton className="h-[185px] rounded-2xl" />
        <Skeleton className="h-[382px] rounded-2xl md:col-span-2 md:row-span-2" />
        <Skeleton className="h-[185px] rounded-2xl md:col-span-2" />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b pb-5">
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-6 w-40" />
          </div>
          <Skeleton className="h-12 w-56 rounded-lg" />
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[200px] rounded-xl" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ReadingsSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading your readings…">
      {[0, 1, 2].map((g) => (
        <Card key={g}>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-5 w-24 rounded-md" />
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[0, 1, 2, 3].map((slot) => (
              <Skeleton key={slot} className="h-[88px] rounded-lg" />
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function ReportsSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Calculating your reports…">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <Skeleton className="h-[180px] rounded-2xl" />
        <Skeleton className="h-[180px] rounded-2xl" />
        <Skeleton className="h-[180px] rounded-2xl md:col-span-2" />
      </div>
      {[0, 1].map((section) => (
        <Card key={section}>
          <CardHeader className="flex flex-row items-center justify-between border-b pb-5">
            <div className="space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-3.5 w-32" />
            </div>
            <Skeleton className="h-6 w-20 rounded-md" />
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 pt-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((c) => (
              <Skeleton key={c} className="h-[92px] rounded-lg" />
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
