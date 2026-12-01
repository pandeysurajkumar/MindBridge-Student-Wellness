import { useEffect, useState } from 'react';
import { Users, UserCheck, Shield, Clock, Lock } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { fetchAdminDashboard } from '../../services/dashboardService';

export function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchAdminDashboard()
      .then((data) => {
        if (active) setDashboardData(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load administrator dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Spinner label="Loading administrator overview..." />;
  }

  const counts = dashboardData?.overview?.counts || {
    totalUsers: 0,
    students: 0,
    counsellors: 0,
    pendingCounsellors: 0,
    staff: 0,
  };
  const recentCounsellors = dashboardData?.overview?.recentCounsellors || [];

  const statCards = [
    { label: 'Total Accounts', value: counts.totalUsers, icon: Users },
    { label: 'Students', value: counts.students, icon: Shield },
    { label: 'Counsellors', value: counts.counsellors, icon: UserCheck },
    { label: 'Pending Counsellor Reviews', value: counts.pendingCounsellors, icon: Clock },
  ];

  return (
    <div className="space-y-6">
      {error && <Alert variant="error">{error}</Alert>}

      <Card className="p-6 sm:p-8 bg-gradient-to-r from-[#142D4E] to-[#256D85] text-white border-none">
        <div className="space-y-2">
          <Badge variant="mint">Administrator Governance &bull; Phase 1</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold">Platform Administration</h1>
          <p className="text-sm text-white/80 max-w-2xl">
            Monitor institutional user counts, review Phase 1 security posture,
            and preview counsellor verification workflows.
          </p>
        </div>
      </Card>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-[#142D4E]/60">{stat.label}</p>
                <p className="mt-1 text-2xl font-bold text-[#142D4E]">{stat.value}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-[#256D85]/10 text-[#256D85] flex items-center justify-center">
                <Icon className="h-5 w-5" />
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Counsellor Management Placeholder */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#142D4E]">
                Counsellor Management
              </h2>
              <p className="text-xs text-[#142D4E]/60">
                Verification queue preview (approval actions planned for Phase 2)
              </p>
            </div>
            <Badge variant="neutral">Phase 1 Read-Only</Badge>
          </div>

          {recentCounsellors.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#142D4E]/20 bg-[#F2F6FA] p-5 text-center text-xs text-[#142D4E]/65">
              No counsellor records found yet. Run the demo seed script to inspect
              synthetic counsellor entries.
            </div>
          ) : (
            <div className="divide-y divide-[#142D4E]/8">
              {recentCounsellors.map((c) => (
                <div key={c._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#142D4E]">{c.fullName}</p>
                    <p className="text-xs text-[#142D4E]/60">
                      {c.institution} &bull; {c.email}
                    </p>
                  </div>
                  <Badge variant={c.verificationStatus === 'verified' ? 'mint' : 'warning'}>
                    {c.verificationStatus}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Platform Overview */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#142D4E]">Platform Security Posture</h2>
            <Badge variant="teal">Active</Badge>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl bg-[#F2F6FA] p-3.5">
              <span className="text-[#142D4E]/75">Public Registration Role</span>
              <Badge variant="mint">Student Only</Badge>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#F2F6FA] p-3.5">
              <span className="text-[#142D4E]/75">Counsellor Verification Policy</span>
              <Badge variant="teal">Admin Approval Required</Badge>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#F2F6FA] p-3.5">
              <span className="text-[#142D4E]/75">Staff Accounts (Admin / Moderator)</span>
              <span className="font-bold text-[#142D4E]">{counts.staff}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#142D4E]/60 pt-1">
            <Lock className="h-3.5 w-3.5 text-[#256D85]" />
            <span>Administrative privileges cannot be obtained through public signup.</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
