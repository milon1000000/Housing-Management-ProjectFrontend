import { Skeleton } from "@/components/ui/skeleton";

export function AnalyticsSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      {/* Hero Banner Skeleton */}
      <div className="rounded-2xl bg-[#4A1224]/90 p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-3">
          <Skeleton className="h-8 w-64 rounded-lg bg-white/15" />
          <Skeleton className="h-4 w-88 max-w-full rounded bg-white/10" />
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-7 w-28 rounded-lg bg-white/15" />
            <Skeleton className="h-7 w-20 rounded-lg bg-white/10" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-22 w-44 rounded-xl bg-white/10" />
          <Skeleton className="h-22 w-44 rounded-xl bg-white/10" />
        </div>
      </div>

      {/* 4 KPI Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-[#EFE7DD] bg-white p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24 rounded bg-[#EFE7DD]" />
              <Skeleton className="size-7 rounded-lg bg-[#F4E1E4]" />
            </div>
            <div className="flex items-end justify-between">
              <Skeleton className="h-8 w-20 rounded-md bg-[#EFE7DD]" />
              <Skeleton className="h-7 w-16 rounded bg-[#F6EAD9]/80" />
            </div>
            <Skeleton className="h-3.5 w-28 rounded bg-[#EFE7DD]" />
          </div>
        ))}
      </div>

      {/* Bottom 2-Column Charts Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-[#EFE7DD] bg-white p-6 space-y-5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-48 rounded bg-[#EFE7DD]" />
            <Skeleton className="h-8 w-28 rounded-lg bg-[#EFE7DD]" />
          </div>
          <Skeleton className="h-64 w-full rounded-xl bg-[#FBF6EE]" />
        </div>
        <div className="lg:col-span-5 rounded-2xl border border-[#EFE7DD] bg-white p-6 space-y-5">
          <Skeleton className="h-5 w-44 rounded bg-[#EFE7DD]" />
          <div className="flex justify-center py-4">
            <Skeleton className="size-48 rounded-full bg-[#FBF6EE]" />
          </div>
          <div className="flex justify-center gap-4">
            <Skeleton className="h-3.5 w-16 rounded bg-[#EFE7DD]" />
            <Skeleton className="h-3.5 w-16 rounded bg-[#EFE7DD]" />
            <Skeleton className="h-3.5 w-16 rounded bg-[#EFE7DD]" />
          </div>
        </div>
      </div>
    </div>
  );
}
