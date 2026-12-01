export function Card({ children, className = '', hover = false }) {
  return (
    <div
      className={`rounded-2xl bg-white border border-[#142D4E]/8 shadow-[0_4px_24px_-6px_rgba(20,45,78,0.08)] ${
        hover ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-8px_rgba(20,45,78,0.14)]' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
