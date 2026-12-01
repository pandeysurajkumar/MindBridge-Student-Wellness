import { Link } from 'react-router-dom';

export function Logo({ light = false, size = 'md' }) {
  const iconBox = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-xl';
  const titleSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#256D85] rounded-lg"
    >
      <div
        className={`${iconBox} bg-gradient-to-br from-[#256D85] to-[#62B6A6] flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 15c2.5-5 5.5-7 8-7s5.5 2 8 7" />
          <path d="M12 8V4" />
          <circle cx="12" cy="14" r="2.5" />
          <path d="M2 18h20" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${titleSize} font-bold tracking-tight ${
            light ? 'text-white' : 'text-[#142D4E]'
          }`}
        >
          Mind<span className={light ? 'text-[#62B6A6]' : 'text-[#256D85]'}>Bridge</span>
        </span>
        <span
          className={`text-[10px] font-medium tracking-wider uppercase mt-0.5 ${
            light ? 'text-white/70' : 'text-[#142D4E]/60'
          }`}
        >
          Student Wellness
        </span>
      </div>
    </Link>
  );
}
