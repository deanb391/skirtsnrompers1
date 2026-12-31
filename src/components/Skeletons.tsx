import React from "react";

function Bone({ className = "" }: { className?: string; key?: React.Key }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-surface-container-high/90 ${className}`}
    />
  );
}

export function CategoryTabsSkeleton() {
  const widths = ["w-28", "w-20", "w-20", "w-28", "w-20", "w-28"];
  return (
    <div className="flex flex-wrap justify-center gap-2 mt-8 mb-12" aria-busy="true" aria-label="Loading categories">
      {widths.map((w, i) => (
        <Bone key={i} className={`h-10 ${w} rounded-full`} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-surface-container-lowest rounded-[2rem] p-4 card-shadow border border-surface-dim/75 flex flex-col justify-between text-left"
        >
          <Bone className="aspect-square w-full rounded-2xl" />
          <div className="pt-4 space-y-2.5 flex-1">
            <Bone className="h-2.5 w-14 rounded-full" />
            <Bone className="h-4 w-3/4 rounded-md" />
            <div className="space-y-1.5 pt-0.5">
              <Bone className="h-3 w-full rounded-md" />
              <Bone className="h-3 w-4/5 rounded-md" />
            </div>
          </div>
          <div className="pt-4 mt-2">
            <Bone className="h-10 w-full rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminListSkeleton() {
  const groups = [
    { rows: 2, titleWidth: "w-16" },
    { rows: 3, titleWidth: "w-24" },
    { rows: 2, titleWidth: "w-20" },
  ];

  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading inventory">
      {groups.map((group, gIdx) => (
        <div key={gIdx}>
          <div className="flex items-center justify-between px-4 pb-2.5">
            <Bone className={`h-3 ${group.titleWidth} rounded-full`} />
            <Bone className="h-3 w-6 rounded-full" />
          </div>
          <div className="bg-surface-container-lowest rounded-3xl border border-surface-dim/70 overflow-hidden divide-y divide-surface-container-high/80 card-shadow">
            {Array.from({ length: group.rows }).map((_, rIdx) => (
              <div key={rIdx} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
                <Bone className="w-12 h-12 rounded-xl shrink-0" />
                <div className="flex-1 min-w-0 space-y-2">
                  <Bone className="h-3.5 w-44 max-w-[65%] rounded-md" />
                  <Bone className="h-3 w-28 max-w-[45%] rounded-md" />
                </div>
                <Bone className="h-4 w-4 rounded-full shrink-0" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminAuthSkeleton() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-6">
      <div className="w-full max-w-sm bg-surface-container-lowest rounded-[2rem] border border-surface-dim/70 p-8 card-shadow space-y-5">
        <Bone className="h-6 w-36 rounded-md mx-auto" />
        <Bone className="h-3 w-48 rounded-md mx-auto" />
        <div className="space-y-3 pt-2">
          <Bone className="h-11 w-full rounded-xl" />
          <Bone className="h-11 w-full rounded-xl" />
        </div>
        <Bone className="h-11 w-full rounded-full" />
      </div>
    </div>
  );
}
