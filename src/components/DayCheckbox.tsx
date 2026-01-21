import { isToday } from '../utils/dates';

interface DayCheckboxProps {
  date: Date;
  checked: boolean;
  onToggle: () => void;
}

export function DayCheckbox({ date, checked, onToggle }: DayCheckboxProps) {
  const today = isToday(date);

  return (
    <button
      onClick={onToggle}
      className={`
        w-9 h-9 rounded-lg border-2 transition-all duration-150
        flex items-center justify-center
        ${today ? 'ring-2 ring-blue-400 ring-offset-1' : ''}
        ${
          checked
            ? 'bg-green-500 border-green-500 text-white'
            : 'bg-white border-gray-200 hover:border-gray-300'
        }
      `}
      aria-label={checked ? 'Mark as incomplete' : 'Mark as complete'}
    >
      {checked && (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
            d="M5 13l4 4L19 7"
          />
        </svg>
      )}
    </button>
  );
}
