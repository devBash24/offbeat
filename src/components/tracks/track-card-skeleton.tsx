import { Skeleton } from "../ui/skeleton"

export function TrackCardSkeleton() {
  return (
    <li className="rounded-lg border bg-card p-3">
      <Skeleton className="w-full rounded-md" style={{ aspectRatio: '1 / 1' }} />
      <Skeleton className="mt-2 h-4 w-3/4" />
      <Skeleton className="mt-1 h-3 w-1/2" />
      <div className="mt-3 flex gap-2">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-8 w-8 ml-auto" />
      </div>
    </li>
  )
}

