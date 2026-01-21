import type { Habit } from '../types';
import { DayCheckbox } from './DayCheckbox';
import { StreakBadge } from './StreakBadge';

interface HabitRowProps {
  habit: Habit;
  weekDays: Date[];
  isCompleted: (habitId: string, date: Date) => boolean;
  onToggle: (habitId: string, date: Date) => void;
  streak: number;
  onDelete: (habitId: string) => void;
}

export function HabitRow({
  habit,
  weekDays,
  isCompleted,
  onToggle,
  streak,
  onDelete,
}: HabitRowProps) {
  return (
    <div className="flex items-center gap-3 py-2 group">
      <div className="flex-1 min-w-0">
        <span className="text-gray-800 font-medium truncate block">
          {habit.name}
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        {weekDays.map((day) => (
          <DayCheckbox
            key={day.toISOString()}
            date={day}
            checked={isCompleted(habit.id, day)}
            onToggle={() => onToggle(habit.id, day)}
          />
        ))}
      </div>
      <StreakBadge streak={streak} />
      <button
        onClick={() => onDelete(habit.id)}
        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity p-1"
        aria-label="Delete habit"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
      </button>
    </div>
  );
}
