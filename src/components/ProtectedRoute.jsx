import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4">
        <Loader2 className="h-8 w-8 animate-spin text-navy-900" />
        <p className="mt-3 text-sm font-medium text-slate-600">Verifying admin session…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/manage-nolibya-x9k2-portal-login" replace state={{ from: location }} />;
  }

  return children;
}
