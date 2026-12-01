import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardRouteForRole } from '../../constants/roles';
import { Spinner } from '../ui/Spinner';

export function PublicOnlyRoute() {
  const { user, isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[#F2F6FA] flex items-center justify-center">
        <Spinner label="Checking session..." />
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardRouteForRole(user.role)} replace />;
  }

  return <Outlet />;
}
