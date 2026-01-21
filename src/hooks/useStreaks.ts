import { useMemo } from 'react';
import { supabase } from '../services/supabase';
import { calculateStreak } from '../utils/streaks';
import { useState, useEffect, useCallback } from 'react';

export function useStreaks(habitIds: string[]) {
  const [allCompletions, setAllCompletions] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);

  const fetchAllCompletions = useCallback(async () => {
    if (habitIds.length === 0) {
      setAllCompletions({});
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('habit_completions')
        .select('habit_id, completed_date')
        .in('habit_id', habitIds)
        .order('completed_date', { ascending: false });

      if (error) throw error;

      const grouped: Record<string, string[]> = {};
      habitIds.forEach((id) => {
        grouped[id] = [];
      });

      data?.forEach((completion) => {
        if (grouped[completion.habit_id]) {
          grouped[completion.habit_id].push(completion.completed_date);
        }
      });

      setAllCompletions(grouped);
    } catch (err) {
      console.error('Failed to fetch completions for streaks:', err);
    } finally {
      setLoading(false);
    }
  }, [habitIds]);

  useEffect(() => {
    fetchAllCompletions();
  }, [fetchAllCompletions]);

  const streaks = useMemo(() => {
    const result: Record<string, number> = {};
    Object.entries(allCompletions).forEach(([habitId, dates]) => {
      result[habitId] = calculateStreak(dates);
    });
    return result;
  }, [allCompletions]);

  return { streaks, loading, refetch: fetchAllCompletions };
}
