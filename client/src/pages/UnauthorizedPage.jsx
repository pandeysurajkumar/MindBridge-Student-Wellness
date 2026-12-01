import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../hooks/useAuth';
import { getDashboardRouteForRole } from '../constants/roles';

export function UnauthorizedPage() {
  const { user } = useAuth();
  const homeRoute = user ? getDashboardRouteForRole(user.role) : '/';

  return (
    <div className="min-h-screen bg-[#F2F6FA] flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 text-center space-y-5">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-[#142D4E]">Access Restricted</h1>
          <p className="text-sm text-[#142D4E]/70">
            Your current account role does not have permission to view this
            protected workspace.
          </p>
        </div>
        <Link to={homeRoute} className="inline-block">
          <Button variant="primary">
            <ArrowLeft className="h-4 w-4" />
            Return to Your Workspace
          </Button>
        </Link>
      </Card>
    </div>
  );
}
