import { startOfWeek, addDays, format, parseISO, isEqual } from 'date-fns';

export function getWeekDays(date: Date = new Date()): Date[] {
  const weekStart = startOfWeek(date, { weekStartsOn: 1 }); // Monday
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

export function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function formatDayName(date: Date): string {
  return format(date, 'EEE');
}

export function formatDayNumber(date: Date): string {
  return format(date, 'd');
}

export function isToday(date: Date): boolean {
  return isEqual(
    new Date(date.getFullYear(), date.getMonth(), date.getDate()),
    new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())
  );
}

export function parseDate(dateString: string): Date {
  return parseISO(dateString);
}
