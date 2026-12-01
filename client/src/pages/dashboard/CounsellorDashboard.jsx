import { useEffect, useState } from 'react';
import { CalendarClock, ShieldCheck, UserCheck, Lock } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { fetchCounsellorDashboard } from '../../services/dashboardService';
import { useAuth } from '../../hooks/useAuth';

export function CounsellorDashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchCounsellorDashboard()
      .then((data) => {
        if (active) setDashboardData(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load counsellor dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Spinner label="Loading counsellor workspace..." />;
  }

  const profile = dashboardData?.profile || user;
  const verification = dashboardData?.verificationSummary;
  const isVerified = verification?.status === 'verified';

  return (
    <div className="space-y-6">
      {error && <Alert variant="error">{error}</Alert>}

      <Card className="p-6 sm:p-8 bg-gradient-to-r from-[#142D4E] to-[#256D85] text-white border-none">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <Badge variant="mint">Counsellor Portal &bull; Phase 1</Badge>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Welcome, {profile?.fullName}
            </h1>
            <p className="text-sm text-white/80">
              {profile?.institution} &bull; {profile?.courseDepartment}
            </p>
          </div>
          <Badge variant={isVerified ? 'mint' : 'warning'} className="self-start sm:self-center">
            <UserCheck className="h-3.5 w-3.5" />
            Verification: {verification?.status || profile?.verificationStatus}
          </Badge>
        </div>
      </Card>

      <Alert variant={isVerified ? 'success' : 'info'} title="Credential Verification Status">
        {verification?.note}
      </Alert>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#256D85]/10 text-[#256D85] flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#142D4E]">Profile Overview</h2>
              <p className="text-xs text-[#142D4E]/60">Institutional counsellor identity</p>
            </div>
          </div>
          <dl className="grid gap-3 text-sm pt-2">
            <div>
              <dt className="text-xs text-[#142D4E]/55">Email</dt>
              <dd className="font-medium text-[#142D4E]">{profile?.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#142D4E]/55">Department / Unit</dt>
              <dd className="font-medium text-[#142D4E]">{profile?.courseDepartment}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#142D4E]/55">Bio</dt>
              <dd className="text-[#142D4E]/80">
                {profile?.bio || 'Add your professional campus bio from the Profile page.'}
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#256D85]/10 text-[#256D85] flex items-center justify-center">
                <CalendarClock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#142D4E]">Appointments</h2>
                <p className="text-xs text-[#142D4E]/60">Phase 3 placeholder module</p>
              </div>
            </div>
            <Badge variant="neutral">Phase 3</Badge>
          </div>
          <div className="rounded-xl border border-dashed border-[#142D4E]/20 bg-[#F2F6FA] p-6 text-center space-y-2">
            <Lock className="h-5 w-5 mx-auto text-[#256D85]" />
            <p className="text-sm font-semibold text-[#142D4E]">
              Appointment Scheduling Coming in Phase 3
            </p>
            <p className="text-xs text-[#142D4E]/65">
              Student booking slots, availability management, and triage summaries
              will be activated after Phase 1 &amp; 2 foundations.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
