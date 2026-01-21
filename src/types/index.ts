export type Category = 'wealth' | 'health' | 'mental' | 'friendships';

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  category: Category;
  created_at: string;
  is_active: boolean;
}

export interface HabitCompletion {
  id: string;
  habit_id: string;
  completed_date: string;
  created_at: string;
}

export interface HabitWithCompletions extends Habit {
  completions: HabitCompletion[];
  streak: number;
}

export const CATEGORIES: { key: Category; label: string; color: string }[] = [
  { key: 'wealth', label: 'Wealth', color: 'emerald' },
  { key: 'health', label: 'Health', color: 'rose' },
  { key: 'mental', label: 'Mental', color: 'violet' },
  { key: 'friendships', label: 'Friendships', color: 'amber' },
];
