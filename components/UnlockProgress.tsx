"use client";

export function UnlockProgress({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  if (total === 0) return null;

  const pct = Math.min((current / total) * 100, 100);
  const isComplete = current >= total;

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-1 bg-[#1E3A2F]/10 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            isComplete ? "bg-[#1E3A2F]" : "bg-[#1E3A2F]/30"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="font-number text-xs text-muted-foreground tabular-nums">
        {current}/{total}
      </span>
    </div>
  );
}
