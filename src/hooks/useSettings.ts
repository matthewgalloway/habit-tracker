import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabase';

export interface UserSettings {
  id: string;
  user_id: string;
  email_reminders_enabled: boolean;
  reminder_time: string;
  timezone: string;
}

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', userData.user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      setSettings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateSettings = async (updates: Partial<Omit<UserSettings, 'id' | 'user_id'>>) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error('Not authenticated');

      if (settings) {
        const { data, error } = await supabase
          .from('user_settings')
          .update(updates)
          .eq('user_id', userData.user.id)
          .select()
          .single();

        if (error) throw error;
        setSettings(data);
        return data;
      } else {
        const { data, error } = await supabase
          .from('user_settings')
          .insert({ user_id: userData.user.id, ...updates })
          .select()
          .single();

        if (error) throw error;
        setSettings(data);
        return data;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update settings');
      throw err;
    }
  };

  return { settings, loading, error, updateSettings, refetch: fetchSettings };
}
