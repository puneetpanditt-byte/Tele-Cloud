import React from "react";

export default function LoadingSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-14 w-full rounded-xl bg-slate-200/70 dark:bg-slate-800/70"
        />
      ))}
    </div>
  );
}
