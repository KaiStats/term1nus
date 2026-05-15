import React from "react";

export function SkeletonBox({ className = "" }) {
  return <div className={`bg-white/5 rounded-xl animate-pulse ${className}`} />;
}

export function SkeletonMetricCards() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
      {[1,2,3,4].map(i => (
        <div key={i} className="bg-slate-900 border border-white/5 rounded-xl p-4 space-y-2">
          <SkeletonBox className="h-3 w-20" />
          <SkeletonBox className="h-7 w-28" />
          <SkeletonBox className="h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonList({ rows = 4 }) {
  return (
    <div className="bg-slate-900 border border-white/5 rounded-xl divide-y divide-white/5">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3.5">
          <SkeletonBox className="h-4 w-16 flex-shrink-0" />
          <div className="flex-1 space-y-1.5">
            <SkeletonBox className="h-3.5 w-3/4" />
            <SkeletonBox className="h-3 w-1/2" />
          </div>
          <SkeletonBox className="h-5 w-16 flex-shrink-0 rounded-full" />
        </div>
      ))}
    </div>
  );
}