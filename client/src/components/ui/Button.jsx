export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  isLoading = false,
  disabled = false,
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-[#256D85] text-white hover:bg-[#1d586c] shadow-sm shadow-[#256D85]/20 focus-visible:ring-[#256D85]',
    secondary:
      'bg-[#142D4E] text-white hover:bg-[#0f223b] shadow-sm focus-visible:ring-[#142D4E]',
    accent:
      'bg-[#62B6A6] text-[#142D4E] font-semibold hover:bg-[#53a696] shadow-sm focus-visible:ring-[#62B6A6]',
    outline:
      'border border-[#142D4E]/20 bg-white text-[#142D4E] hover:bg-[#F2F6FA] focus-visible:ring-[#256D85]',
    ghost:
      'bg-transparent text-[#142D4E]/80 hover:bg-[#142D4E]/5 hover:text-[#142D4E] focus-visible:ring-[#256D85]',
  };

  const sizes = {
    sm: 'px-3.5 py-2 text-sm rounded-lg',
    md: 'px-5 py-2.5 text-sm rounded-xl',
    lg: 'px-6 py-3.5 text-base rounded-xl',
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {isLoading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
