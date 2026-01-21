import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabase';
import type { HabitCompletion } from '../types';
import { formatDate } from '../utils/dates';

export function useCompletions(habitIds: string[], startDate: Date, endDate: Date) {
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompletions = useCallback(async () => {
    if (habitIds.length === 0) {
      setCompletions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('habit_completions')
        .select('*')
        .in('habit_id', habitIds)
        .gte('completed_date', formatDate(startDate))
        .lte('completed_date', formatDate(endDate));

      if (error) throw error;
      setCompletions(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch completions');
    } finally {
      setLoading(false);
    }
  }, [habitIds, startDate, endDate]);

  useEffect(() => {
    fetchCompletions();
  }, [fetchCompletions]);

  const toggleCompletion = async (habitId: string, date: Date) => {
    const dateStr = formatDate(date);
    const existing = completions.find(
      (c) => c.habit_id === habitId && c.completed_date === dateStr
    );

    try {
      if (existing) {
        // Remove completion
        const { error } = await supabase
          .from('habit_completions')
          .delete()
          .eq('id', existing.id);

        if (error) throw error;
        setCompletions((prev) => prev.filter((c) => c.id !== existing.id));
      } else {
        // Add completion
        const { data, error } = await supabase
          .from('habit_completions')
          .insert({ habit_id: habitId, completed_date: dateStr })
          .select()
          .single();

        if (error) throw error;
        setCompletions((prev) => [...prev, data]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle completion');
      throw err;
    }
  };

  const isCompleted = (habitId: string, date: Date): boolean => {
    const dateStr = formatDate(date);
    return completions.some(
      (c) => c.habit_id === habitId && c.completed_date === dateStr
    );
  };

  const getCompletionsForHabit = (habitId: string): string[] => {
    return completions
      .filter((c) => c.habit_id === habitId)
      .map((c) => c.completed_date);
  };

  return {
    completions,
    loading,
    error,
    toggleCompletion,
    isCompleted,
    getCompletionsForHabit,
    refetch: fetchCompletions,
  };
}
