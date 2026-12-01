import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Smile,
  ClipboardCheck,
  Sparkles,
  User,
  Building2,
  BookOpen,
  Lock,
  ArrowUpRight,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { fetchStudentDashboard } from '../../services/dashboardService';
import { useAuth } from '../../hooks/useAuth';

const MODULE_ICONS = {
  'mood-tracking': Smile,
  assessments: ClipboardCheck,
  'ai-support': Sparkles,
};

export function StudentDashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchStudentDashboard()
      .then((data) => {
        if (active) setDashboardData(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load student dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Spinner label="Loading your student wellness dashboard..." />;
  }

  const profile = dashboardData?.profile || user;
  const upcomingModules = dashboardData?.upcomingModules || [];

  return (
    <div className="space-y-6">
      {error && <Alert variant="error">{error}</Alert>}

      {/* Welcome Banner */}
      <Card className="p-6 sm:p-8 bg-gradient-to-r from-[#142D4E] to-[#256D85] text-white border-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Badge variant="mint">Student Workspace &bull; Phase 1</Badge>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Welcome back, {profile?.fullName?.split(' ')[0] || 'Student'}
            </h1>
            <p className="text-sm text-white/80 max-w-2xl">
              Your Well-being Matters. Your Support Starts Here. Manage your
              academic profile and preview upcoming wellness modules below.
            </p>
          </div>
          <Link to="/profile">
            <Button variant="accent" size="sm">
              <User className="h-4 w-4" />
              Manage Profile
            </Button>
          </Link>
        </div>
      </Card>

      {/* Profile Summary & Quick Access */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#142D4E]">Profile Summary</h2>
            <Badge variant="teal">Student</Badge>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <User className="h-4 w-4 text-[#256D85] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-[#142D4E]/55">Full Name</p>
                <p className="font-medium text-[#142D4E]">{profile?.fullName}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Building2 className="h-4 w-4 text-[#256D85] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-[#142D4E]/55">Institution</p>
                <p className="font-medium text-[#142D4E]">{profile?.institution}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <BookOpen className="h-4 w-4 text-[#256D85] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-[#142D4E]/55">Course / Department</p>
                <p className="font-medium text-[#142D4E]">
                  {profile?.courseDepartment}
                </p>
              </div>
            </div>
          </div>
          <Link to="/profile" className="block pt-2">
            <Button variant="outline" size="sm" className="w-full">
              Edit Profile Details
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </Link>
        </Card>

        <Card className="p-6 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#142D4E]">Quick Access</h2>
            <Badge variant="neutral">Phase 1 Active</Badge>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              to="/profile"
              className="rounded-xl border border-[#142D4E]/10 bg-[#F2F6FA] p-4 hover:border-[#256D85]/40 transition-colors"
            >
              <p className="text-sm font-semibold text-[#142D4E]">
                Update Campus Details
              </p>
              <p className="mt-1 text-xs text-[#142D4E]/65">
                Keep your institution, department, and contact bio up to date.
              </p>
            </Link>
            <div className="rounded-xl border border-[#142D4E]/10 bg-[#F2F6FA] p-4">
              <p className="text-sm font-semibold text-[#142D4E]">
                Non-Clinical Support Notice
              </p>
              <p className="mt-1 text-xs text-[#142D4E]/65">
                MindBridge supports student well-being and is not an AI therapist or emergency service.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Future Phase Placeholders */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#142D4E]">
              Upcoming Wellness Modules
            </h2>
            <p className="text-xs text-[#142D4E]/60">
              Preview placeholders reserved for Phases 2–4
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {upcomingModules.map((module) => {
            const Icon = MODULE_ICONS[module.id] || Sparkles;
            return (
              <Card key={module.id} className="p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-xl bg-[#256D85]/10 text-[#256D85] flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant="neutral">{module.phase}</Badge>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#142D4E]">
                    {module.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#142D4E]/65">
                    {module.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#142D4E]/8 flex items-center justify-between text-xs text-[#142D4E]/55">
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5" />
                    Unlocks in {module.phase}
                  </span>
                  <span className="font-medium text-[#256D85]">{module.status}</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
