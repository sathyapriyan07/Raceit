interface SkeletonProps {
  className?: string
  aspectRatio?: string
}

export default function Skeleton({ className = '', aspectRatio }: SkeletonProps) {
  return (
    <div
      className={`skeleton ${className}`}
      style={aspectRatio ? { aspectRatio } : undefined}
    />
  )
}

export function CardSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton aspectRatio="16/9" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
    </div>
  )
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="w-8 h-8 rounded-full" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-[60vh] w-full rounded-none" />
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  )
}
