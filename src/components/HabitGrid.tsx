import { useState, useMemo } from 'react';
import { addWeeks, subWeeks } from 'date-fns';
import { useHabits } from '../hooks/useHabits';
import { useCompletions } from '../hooks/useCompletions';
import { useStreaks } from '../hooks/useStreaks';
import { getWeekDays, formatDayName, formatDayNumber } from '../utils/dates';
import { type Category, CATEGORIES } from '../types';
import { CategorySection } from './CategorySection';
import { AddHabitModal } from './AddHabitModal';

export function HabitGrid() {
  const [currentWeekStart, setCurrentWeekStart] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category>('health');

  const weekDays = useMemo(() => getWeekDays(currentWeekStart), [currentWeekStart]);
  const weekStart = weekDays[0];
  const weekEnd = weekDays[6];

  const { habits, loading: habitsLoading, addHabit, deleteHabit } = useHabits();
  const habitIds = useMemo(() => habits.map((h) => h.id), [habits]);

  const {
    isCompleted,
    toggleCompletion,
    loading: completionsLoading,
  } = useCompletions(habitIds, weekStart, weekEnd);

  const { streaks, refetch: refetchStreaks } = useStreaks(habitIds);

  const habitsByCategory = useMemo(() => {
    const grouped: Record<Category, typeof habits> = {
      wealth: [],
      health: [],
      mental: [],
      friendships: [],
    };
    habits.forEach((habit) => {
      grouped[habit.category].push(habit);
    });
    return grouped;
  }, [habits]);

  const handleToggle = async (habitId: string, date: Date) => {
    await toggleCompletion(habitId, date);
    refetchStreaks();
  };

  const handleAddHabit = (category: Category) => {
    setSelectedCategory(category);
    setModalOpen(true);
  };

  const handleCreateHabit = async (name: string, category: Category) => {
    await addHabit(name, category);
  };

  const goToPreviousWeek = () => setCurrentWeekStart((d) => subWeeks(d, 1));
  const goToNextWeek = () => setCurrentWeekStart((d) => addWeeks(d, 1));
  const goToCurrentWeek = () => setCurrentWeekStart(new Date());

  if (habitsLoading || completionsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Week Navigation */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={goToPreviousWeek}
          className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-gray-800">
            {weekDays[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} -{' '}
            {weekDays[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </h1>
          <button
            onClick={goToCurrentWeek}
            className="text-sm text-blue-500 hover:text-blue-600 font-medium"
          >
            Today
          </button>
        </div>
        <button
          onClick={goToNextWeek}
          className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Day Headers - matches HabitRow layout inside CategorySection (which has p-4) */}
      <div className="flex items-center gap-3 mb-4 mx-4 px-4">
        <div className="flex-1" />
        <div className="flex items-center gap-1.5">
          {weekDays.map((day) => (
            <div key={day.toISOString()} className="w-9 text-center">
              <div className="text-xs text-gray-500 font-medium">{formatDayName(day)}</div>
              <div className="text-sm text-gray-700 font-semibold">{formatDayNumber(day)}</div>
            </div>
          ))}
        </div>
        <div className="min-w-[3rem]" />
        <div className="w-6" />
      </div>

      {/* Category Sections */}
      {CATEGORIES.map((cat) => (
        <CategorySection
          key={cat.key}
          category={cat.key}
          habits={habitsByCategory[cat.key]}
          weekDays={weekDays}
          isCompleted={isCompleted}
          onToggle={handleToggle}
          streaks={streaks}
          onDeleteHabit={deleteHabit}
          onAddHabit={handleAddHabit}
        />
      ))}

      <AddHabitModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdd={handleCreateHabit}
        defaultCategory={selectedCategory}
      />
    </div>
  );
}
