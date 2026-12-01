import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Logo } from '../ui/Logo';

export function Footer() {
  return (
    <footer className="bg-[#142D4E] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-4">
            <Logo light />
            <p className="max-w-md text-sm leading-relaxed text-white/75">
              Your Well-being Matters. Your Support Starts Here. MindBridge is a
              digital student mental wellness support ecosystem built for higher
              education institutions.
            </p>
            <div className="inline-flex items-start gap-2.5 rounded-xl bg-white/8 border border-white/12 p-3 text-xs text-white/80 max-w-md">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#62B6A6] mt-0.5" />
              <span>
                <strong>Wellness Disclaimer:</strong> MindBridge is a student
                wellness support platform, not an AI therapist or emergency
                clinical service. In crisis situations, please contact campus
                emergency services or local helplines immediately.
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#62B6A6]">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <a href="/#features" className="hover:text-white transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#privacy" className="hover:text-white transition-colors">
                  Privacy &amp; Security
                </a>
              </li>
              <li>
                <a href="/#student-support" className="hover:text-white transition-colors">
                  Student Support
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#62B6A6]">
              Account Access
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Member Sign In
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-white transition-colors">
                  Password Recovery
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/12 pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-white/60">
          <p>&copy; {new Date().getFullYear()} MindBridge Higher-Ed Wellness Ecosystem. Phase 1 Foundation.</p>
          <p>Synthetic Demonstration Build &bull; Higher Education Capstone</p>
        </div>
      </div>
    </footer>
  );
}
