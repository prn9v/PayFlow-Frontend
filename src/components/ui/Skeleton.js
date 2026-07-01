'use client';

export function Skeleton({ className = '', ...props }) {
  return (
    <div
      className={`bg-border/40 relative overflow-hidden rounded-md before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.5s_infinite] before:bg-gradient-to-r before:from-transparent before:via-bg-card/30 before:to-transparent ${className}`}
      {...props}
    />
  );
}

export function SkeletonCard({ className = '' }) {
  return (
    <div className={`p-6 bg-bg-card border border-border rounded-xl shadow-sm ${className}`}>
      <Skeleton className="h-6 w-1/3 mb-4" />
      <Skeleton className="h-8 w-2/3 mb-2" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`flex flex-col gap-2.5 w-full ${className}`}>
      {Array.from({ length: lines }).map((_, idx) => (
        <Skeleton
          key={idx}
          className={`h-4 ${
            idx === lines - 1 && lines > 1 ? 'w-[70%]' : 'w-full'
          }`}
        />
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4, className = '' }) {
  return (
    <div className={`border border-border rounded-xl overflow-hidden bg-bg-card shadow-sm ${className}`}>
      {/* Header */}
      <div className="flex gap-4 p-4 border-b border-border bg-bg-sidebar">
        {Array.from({ length: cols }).map((_, idx) => (
          <Skeleton key={`h-${idx}`} className="h-4 flex-1" />
        ))}
      </div>
      {/* Rows */}
      <div className="flex flex-col">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={`r-${rIdx}`} className="flex gap-4 p-4 border-b border-border last:border-b-0 items-center">
            {Array.from({ length: cols }).map((_, cIdx) => (
              <Skeleton key={`c-${rIdx}-${cIdx}`} className="h-5 flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
