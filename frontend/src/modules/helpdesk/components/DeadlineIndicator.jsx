import { CalendarClock } from 'lucide-react';
import { getDeadlineStatus } from '../utils/dateAndSla';

const TONE_CLASSES = {
  danger: 'bg-[#FBEAEA] text-[#C44B4B]',
  warning: 'bg-[#FDF3D7] text-[#A57518]',
  resolved: 'bg-[#E7F6EA] text-[#3D8C4D]',
  neutral: 'bg-[#F1F5F9] text-[#475569]',
};

export function DeadlineIndicator({ dueDate, isDone = false, className = '' }) {
  const info = getDeadlineStatus(dueDate, isDone);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
        TONE_CLASSES[info.tone] || TONE_CLASSES.neutral
      } ${className}`}
    >
      <CalendarClock className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{info.label}</span>
    </span>
  );
}
