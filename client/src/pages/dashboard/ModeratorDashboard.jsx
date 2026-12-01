import { useEffect, useState } from 'react';
import { ShieldCheck, Lock } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { fetchModeratorDashboard } from '../../services/dashboardService';

export function ModeratorDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchModeratorDashboard()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load moderator workspace.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Spinner label="Loading moderator workspace..." />;
  }

  return (
    <div className="space-y-6">
      {error && <Alert variant="error">{error}</Alert>}

      <Card className="p-6 sm:p-8 bg-gradient-to-r from-[#142D4E] to-[#256D85] text-white border-none">
        <Badge variant="mint">Moderator Workspace &bull; Phase 1</Badge>
        <h1 className="mt-2 text-2xl sm:text-3xl font-bold">
          Community Trust &amp; Safety
        </h1>
        <p className="mt-1 text-sm text-white/80">
          Dedicated role-protected workspace for student community moderation.
        </p>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#256D85]/10 text-[#256D85] flex items-center justify-center">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#142D4E]">Moderation Queue</h2>
            <p className="text-xs text-[#142D4E]/60">
              {data?.moderationQueue?.status || 'Phase 1 Placeholder'}
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-dashed border-[#142D4E]/20 bg-[#F2F6FA] p-6 text-center space-y-2">
          <Lock className="h-5 w-5 mx-auto text-[#256D85]" />
          <p className="text-sm font-semibold text-[#142D4E]">
            Peer Forum Moderation Activates in Phase 3
          </p>
          <p className="text-xs text-[#142D4E]/65">
            {data?.moderationQueue?.note}
          </p>
        </div>
      </Card>
    </div>
  );
}
