import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Lock,
  Sparkles,
  HeartHandshake,
  Compass,
  UserCheck,
  GraduationCap,
  CheckCircle2,
  BookOpen,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../hooks/useAuth';
import { getDashboardRouteForRole } from '../constants/roles';

const FEATURES = [
  {
    icon: Compass,
    title: 'Guided Self-Reflection',
    description:
      'Structured wellness check-ins and reflection prompts tailored for academic workloads, exam periods, and campus life transitions.',
    badge: 'Phase 2 Roadmap',
  },
  {
    icon: UserCheck,
    title: 'Verified Campus Counsellors',
    description:
      'Connect with verified institutional counsellors through a vetted onboarding and credential approval pipeline.',
    badge: 'RBAC Verified',
  },
  {
    icon: Sparkles,
    title: 'AI Wellness Companion',
    description:
      'Supportive, non-clinical coping suggestions and campus resource navigation—never a replacement for human professionals.',
    badge: 'Phase 3 Roadmap',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Isolated Access Control',
    description:
      'Dedicated workspaces for Students, Counsellors, Moderators, and Administrators backed by JWT and server-side RBAC.',
    badge: 'Active in Phase 1',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Create Your Student Account',
    description:
      'Register with your institutional details, course or department, and privacy consent in under a minute.',
  },
  {
    step: '02',
    title: 'Access Your Wellness Workspace',
    description:
      'Sign in securely to enter your personalized student dashboard and manage your campus profile.',
  },
  {
    step: '03',
    title: 'Grow With Structured Support',
    description:
      'As upcoming phases roll out, track mood patterns, complete self-assessments, and book verified counsellors.',
  },
];

const SECURITY_PILLARS = [
  'bcrypt-hashed credentials with per-user salting',
  'Signed JWT authentication with strict expiration',
  'Server-side input validation and API rate limiting',
  'Zero public self-assignment of Counsellor or Admin roles',
];

export function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const dashboardRoute = user ? getDashboardRouteForRole(user.role) : '/register';

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-white via-[#F2F6FA] to-[#F2F6FA] pt-12 pb-20 sm:pt-16 lg:pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6 animate-fade-up">
              <Badge variant="teal">
                <GraduationCap className="h-3.5 w-3.5" />
                Higher Education Mental Wellness Ecosystem
              </Badge>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#142D4E] sm:text-5xl lg:text-[3.25rem] leading-[1.12]">
                Your Well-being Matters.{' '}
                <span className="text-[#256D85]">Your Support Starts Here.</span>
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-[#142D4E]/75 max-w-xl">
                <strong>MindBridge</strong> is a student-first digital mental
                wellness ecosystem built for colleges and universities—combining
                structured self-care, campus counsellor connectivity, and
                privacy-conscious support tools.
              </p>

              {/* Important Non-Therapist Clarity Notice */}
              <div className="flex items-start gap-3 rounded-2xl border border-[#256D85]/20 bg-white p-4 shadow-xs max-w-xl">
                <AlertTriangle className="h-5 w-5 shrink-0 text-[#256D85] mt-0.5" />
                <p className="text-xs sm:text-sm leading-relaxed text-[#142D4E]/80">
                  <strong>Important Clarity:</strong> MindBridge is a student
                  wellness support platform, <strong>not an AI therapist</strong>{' '}
                  or a substitute for clinical diagnosis or emergency care.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                {isAuthenticated ? (
                  <Link to={dashboardRoute}>
                    <Button size="lg" variant="primary">
                      Open My Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/register">
                      <Button size="lg" variant="primary">
                        Get Started as a Student
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link to="/login">
                      <Button size="lg" variant="outline">
                        Member Sign In
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="lg:col-span-6 relative">
              <div className="relative mx-auto max-w-lg">
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#256D85]/15 via-[#62B6A6]/20 to-transparent blur-2xl" />
                <Card className="relative p-6 sm:p-8 border-[#142D4E]/10 bg-white/95">
                  <div className="flex items-center justify-between border-b border-[#142D4E]/8 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-[#256D85]/10 flex items-center justify-center text-[#256D85]">
                        <HeartHandshake className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#142D4E]">
                          MindBridge Student Space
                        </p>
                        <p className="text-xs text-[#142D4E]/60">
                          Calm, structured campus support
                        </p>
                      </div>
                    </div>
                    <Badge variant="mint">Phase 1 Live</Badge>
                  </div>

                  {/* Stylized Wellness Visual */}
                  <div className="mt-6 space-y-4">
                    <div className="rounded-2xl bg-gradient-to-br from-[#142D4E] to-[#256D85] p-5 text-white">
                      <div className="flex items-center justify-between">
                        <span className="text-xs uppercase tracking-wider text-white/70">
                          Wellness Ecosystem Preview
                        </span>
                        <span className="rounded-full bg-[#62B6A6]/25 px-2.5 py-0.5 text-[11px] font-medium text-[#62B6A6]">
                          Protected Space
                        </span>
                      </div>
                      <p className="mt-2 text-lg font-semibold">
                        Supporting Higher-Ed Students Every Semester
                      </p>
                      <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                        <div className="rounded-xl bg-white/10 p-2.5">
                          <p className="text-xs text-white/70">Access</p>
                          <p className="text-sm font-bold mt-0.5">4 Roles</p>
                        </div>
                        <div className="rounded-xl bg-white/10 p-2.5">
                          <p className="text-xs text-white/70">Security</p>
                          <p className="text-sm font-bold mt-0.5">JWT + bcrypt</p>
                        </div>
                        <div className="rounded-xl bg-white/10 p-2.5">
                          <p className="text-xs text-white/70">Design</p>
                          <p className="text-sm font-bold mt-0.5">Student-First</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-[#142D4E]/8 bg-[#F2F6FA] p-3.5">
                        <div className="flex items-center gap-2 text-[#256D85]">
                          <BookOpen className="h-4 w-4" />
                          <span className="text-xs font-semibold">Campus Context</span>
                        </div>
                        <p className="mt-1.5 text-xs text-[#142D4E]/70">
                          Tailored to university schedules, departments, and student support services.
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#142D4E]/8 bg-[#F2F6FA] p-3.5">
                        <div className="flex items-center gap-2 text-[#256D85]">
                          <Clock className="h-4 w-4" />
                          <span className="text-xs font-semibold">4-Phase Rollout</span>
                        </div>
                        <p className="mt-1.5 text-xs text-[#142D4E]/70">
                          Foundation &amp; Auth active now; mood check-ins &amp; AI guidance ahead.
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Floating Accent Pill */}
                <div className="hidden sm:flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-lg border border-[#142D4E]/8 absolute -bottom-5 -left-6 animate-float-slow">
                  <div className="h-8 w-8 rounded-full bg-[#62B6A6]/20 flex items-center justify-center text-[#256D85]">
                    <Lock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#142D4E]">Confidential Access</p>
                    <p className="text-[11px] text-[#142D4E]/60">Role-verified endpoints</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Project Introduction + Features */}
      <section id="features" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <Badge variant="mint">Platform Capabilities</Badge>
            <h2 className="text-3xl font-bold text-[#142D4E] sm:text-4xl">
              Built for Modern Campus Mental Wellness
            </h2>
            <p className="text-sm sm:text-base text-[#142D4E]/70 leading-relaxed">
              Higher education brings unique academic and personal pressures.
              MindBridge introduces a calm, structured digital bridge between
              students, verified campus counsellors, and institutional care teams.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} hover className="p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="h-11 w-11 rounded-xl bg-[#256D85]/10 flex items-center justify-center text-[#256D85]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <Badge variant="neutral">{feature.badge}</Badge>
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-[#142D4E]">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#142D4E]/70">
                      {feature.description}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-[#F2F6FA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <Badge variant="teal">Simple Onboarding</Badge>
            <h2 className="text-3xl font-bold text-[#142D4E] sm:text-4xl">
              How MindBridge Works
            </h2>
            <p className="text-sm sm:text-base text-[#142D4E]/70">
              A clear, accessible workflow designed around student privacy and
              institutional trust.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <Card key={item.step} className="p-7 relative overflow-hidden">
                <span className="text-4xl font-extrabold text-[#62B6A6]/35">
                  {item.step}
                </span>
                <h3 className="mt-3 text-lg font-bold text-[#142D4E]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#142D4E]/70">
                  {item.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy & Security Highlights */}
      <section id="privacy" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-5">
              <Badge variant="mint">Privacy &amp; Security First</Badge>
              <h2 className="text-3xl font-bold text-[#142D4E] sm:text-4xl">
                Engineered to Protect Student Trust
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#142D4E]/75">
                Mental wellness technology demands strong safeguards from day one.
                MindBridge enforces strict authentication, password hashing, rate
                limiting, and role-based authorization across every protected route.
              </p>
              <ul className="space-y-3 pt-2">
                {SECURITY_PILLARS.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-[#142D4E]">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#62B6A6]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <Card className="p-7 bg-[#142D4E] text-white border-none">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-[#62B6A6]/20 flex items-center justify-center text-[#62B6A6]">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Role Governance Model</h3>
                    <p className="text-xs text-white/70">
                      Controlled onboarding across all 4 ecosystem roles
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-white/8 p-4 border border-white/10">
                    <p className="text-sm font-semibold text-[#62B6A6]">Student</p>
                    <p className="mt-1 text-xs text-white/75">
                      Open registration with institutional &amp; course context.
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/8 p-4 border border-white/10">
                    <p className="text-sm font-semibold text-[#62B6A6]">Counsellor</p>
                    <p className="mt-1 text-xs text-white/75">
                      Requires credential verification prior to clinical support access.
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/8 p-4 border border-white/10">
                    <p className="text-sm font-semibold text-[#62B6A6]">Moderator</p>
                    <p className="mt-1 text-xs text-white/75">
                      Dedicated community safety oversight (internally provisioned).
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/8 p-4 border border-white/10">
                    <p className="text-sm font-semibold text-[#62B6A6]">Administrator</p>
                    <p className="mt-1 text-xs text-white/75">
                      Internal institutional governance; never available via signup.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Student Support & CTA Section */}
      <section id="student-support" className="py-20 bg-[#F2F6FA]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Card className="p-8 sm:p-12 bg-gradient-to-br from-[#256D85] to-[#142D4E] text-white border-none text-center space-y-6">
            <Badge variant="mint" className="mx-auto">
              Student Support &amp; Well-being
            </Badge>
            <h2 className="text-3xl font-bold sm:text-4xl">
              Take the First Step Toward Balanced Campus Life
            </h2>
            <p className="mx-auto max-w-2xl text-sm sm:text-base leading-relaxed text-white/80">
              Whether you are navigating exam stress, adjusting to a new campus,
              or building healthier daily routines, MindBridge gives you a calm,
              supportive starting point. Remember: MindBridge is a wellness support
              companion—not an AI therapist—and always encourages connecting with
              verified human counsellors when deeper care is needed.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link to={isAuthenticated ? dashboardRoute : '/register'}>
                <Button size="lg" variant="accent">
                  {isAuthenticated ? 'Go to Dashboard' : 'Create Student Account'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              {!isAuthenticated && (
                <Link to="/login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="bg-white/10 text-white border-white/25 hover:bg-white/20"
                  >
                    Sign In to Existing Account
                  </Button>
                </Link>
              )}
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
