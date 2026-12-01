export function Badge({ children, variant = 'neutral', className = '' }) {
  const styles = {
    neutral: 'bg-[#F2F6FA] text-[#142D4E] border-[#142D4E]/10',
    teal: 'bg-[#256D85]/10 text-[#256D85] border-[#256D85]/20',
    mint: 'bg-[#62B6A6]/18 text-[#142D4E] border-[#62B6A6]/35',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border-rose-200',
    navy: 'bg-[#142D4E] text-white border-[#142D4E]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
