import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useCurrentUser } from '../hooks/useAuth';
import { BrandMark } from './BrandMark';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { data: user, isLoading } = useCurrentUser();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="bg-background flex min-h-screen flex-col items-center justify-center gap-4">
        <BrandMark size={38} />
        <p className="text-muted-foreground text-sm">Opening your Sweety Journal…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
