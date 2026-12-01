import { Outlet, Link } from 'react-router-dom';
import { ShieldCheck, Lock, HeartHandshake } from 'lucide-react';
import { Logo } from '../components/ui/Logo';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#F2F6FA] flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <aside className="hidden lg:flex lg:w-5/12 xl:w-[44%] bg-[#142D4E] text-white flex-col justify-between p-10 xl:p-14 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#256D85]/35 blur-3xl" />
        <div className="absolute -left-20 bottom-10 h-64 w-64 rounded-full bg-[#62B6A6]/20 blur-3xl" />

        <div className="relative z-10">
          <Logo light />
        </div>

        <div className="relative z-10 space-y-6 max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium text-[#62B6A6] border border-white/10">
            Higher Education Student Wellness
          </span>
          <h1 className="text-3xl xl:text-4xl font-bold leading-tight">
            Your Well-being Matters. Your Support Starts Here.
          </h1>
          <p className="text-sm leading-relaxed text-white/75">
            MindBridge connects university students with structured self-reflection
            tools, verified campus counsellors, and safe institutional support.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3 rounded-xl bg-white/6 p-3.5 border border-white/10">
              <Lock className="h-5 w-5 text-[#62B6A6] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">Privacy-First Architecture</p>
                <p className="text-xs text-white/70">
                  bcrypt credential protection, JWT session security, and strict role isolation.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl bg-white/6 p-3.5 border border-white/10">
              <HeartHandshake className="h-5 w-5 text-[#62B6A6] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">Supportive, Not Clinical Replacement</p>
                <p className="text-xs text-white/70">
                  Designed to complement verified human counselling and campus resources.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-white/65">
          <ShieldCheck className="h-4 w-4 text-[#62B6A6]" />
          <span>Role-based access protected &bull; Phase 1 Foundation</span>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="flex-1 flex flex-col justify-between px-4 py-8 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <Logo size="sm" />
          </div>
          <Link
            to="/"
            className="text-sm font-medium text-[#256D85] hover:text-[#142D4E] transition-colors"
          >
            &larr; Back to Home
          </Link>
        </div>

        <div className="mx-auto w-full max-w-md py-8 animate-fade-up">
          <Outlet />
        </div>

        <p className="text-center text-xs text-[#142D4E]/55">
          MindBridge is a student wellness support platform, not an AI therapist.
        </p>
      </main>
    </div>
  );
}
