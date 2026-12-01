import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export function Alert({ variant = 'info', title, children, className = '' }) {
  const config = {
    error: {
      wrapper: 'bg-rose-50 border-rose-200 text-rose-800',
      Icon: AlertCircle,
    },
    success: {
      wrapper: 'bg-[#62B6A6]/15 border-[#62B6A6]/40 text-[#142D4E]',
      Icon: CheckCircle2,
    },
    info: {
      wrapper: 'bg-[#256D85]/8 border-[#256D85]/20 text-[#142D4E]',
      Icon: Info,
    },
  };

  const { wrapper, Icon } = config[variant] || config.info;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-xl border p-3.5 text-sm ${wrapper} ${className}`}
    >
      <Icon className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div className="text-sm leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
