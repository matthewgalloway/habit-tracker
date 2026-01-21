import { type Habit, type Category, CATEGORIES } from '../types';
import { HabitRow } from './HabitRow';

interface CategorySectionProps {
  category: Category;
  habits: Habit[];
  weekDays: Date[];
  isCompleted: (habitId: string, date: Date) => boolean;
  onToggle: (habitId: string, date: Date) => void;
  streaks: Record<string, number>;
  onDeleteHabit: (habitId: string) => void;
  onAddHabit: (category: Category) => void;
}

const categoryColors: Record<Category, { bg: string; text: string; border: string }> = {
  wealth: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  health: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
  mental: { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200' },
  friendships: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
};

export function CategorySection({
  category,
  habits,
  weekDays,
  isCompleted,
  onToggle,
  streaks,
  onDeleteHabit,
  onAddHabit,
}: CategorySectionProps) {
  const categoryInfo = CATEGORIES.find((c) => c.key === category);
  const colors = categoryColors[category];

  return (
    <div className={`rounded-xl border ${colors.border} ${colors.bg} p-4 mb-4`}>
      <div className="flex items-center justify-between mb-3">
        <h2 className={`font-semibold text-lg ${colors.text}`}>
          {categoryInfo?.label}
        </h2>
        <button
          onClick={() => onAddHabit(category)}
          className={`text-sm ${colors.text} hover:underline font-medium`}
        >
          + Add habit
        </button>
      </div>
      {habits.length === 0 ? (
        <p className="text-gray-500 text-sm py-2">No habits yet. Add one to get started!</p>
      ) : (
        <div className="space-y-1">
          {habits.map((habit) => (
            <HabitRow
              key={habit.id}
              habit={habit}
              weekDays={weekDays}
              isCompleted={isCompleted}
              onToggle={onToggle}
              streak={streaks[habit.id] || 0}
              onDelete={onDeleteHabit}
            />
          ))}
        </div>
      )}
    </div>
  );
}
