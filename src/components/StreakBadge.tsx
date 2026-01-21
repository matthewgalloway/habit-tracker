interface StreakBadgeProps {
  streak: number;
}

export function StreakBadge({ streak }: StreakBadgeProps) {
  if (streak === 0) {
    return (
      <span className="text-sm text-gray-400 font-medium min-w-[3rem] text-right">
        —
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-sm font-bold text-orange-500 min-w-[3rem] text-right">
      🔥 {streak}
    </span>
  );
}
