import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { getSlaStatusInfo } from '../utils/dateAndSla';

const SLA_TONE_STYLES = {
  danger: {
    className: 'bg-[#FBEAEA] text-[#C44B4B]',
    Icon: AlertTriangle,
  },
  warning: {
    className: 'bg-[#FDF3D7] text-[#A57518]',
    Icon: Clock,
  },
  info: {
    className: 'bg-[#E6F2FA] text-[#3477A3]',
    Icon: Clock,
  },
  resolved: {
    className: 'bg-[#E7F6EA] text-[#3D8C4D]',
    Icon: CheckCircle2,
  },
  neutral: {
    className: 'bg-[#F1F5F9] text-[#475569]',
    Icon: Clock,
  },
};

export function SLAIndicator({ ticket, className = '' }) {
  const info = getSlaStatusInfo(ticket);
  const style = SLA_TONE_STYLES[info.tone] || SLA_TONE_STYLES.neutral;
  const Icon = style.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${style.className} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{info.label}</span>
    </span>
  );
}
