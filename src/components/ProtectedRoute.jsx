import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

const DefaultFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
  </div>
);

export default function ProtectedRoute({ fallback = <DefaultFallback />, unauthenticatedElement }) {
  const { isAuthenticated, isLoadingAuth, authChecked, authError, checkUserAuth } = useAuth();

  useEffect(() => {
    if (!authChecked && !isLoadingAuth) {
      checkUserAuth();
    }
  }, [authChecked, isLoadingAuth, checkUserAuth]);

  // bfcache guard: if browser restores page from back-forward cache while
  // the user is no longer authenticated, force a hard reload to clear state.
  useEffect(() => {
    const handlePageShow = (e) => {
      if (e.persisted && authChecked && !isAuthenticated) {
        window.location.replace('/login');
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [authChecked, isAuthenticated]);

  // Back-button protection: if auth resolves as unauthenticated, hard-replace
  // history so the user can't navigate back to a protected page.
  useEffect(() => {
    if (authChecked && !isLoadingAuth && !isAuthenticated && !authError) {
      window.location.replace('/login');
    }
  }, [authChecked, isLoadingAuth, isAuthenticated, authError]);

  if (isLoadingAuth || !authChecked) {
    return fallback;
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    }
    base44.auth.redirectToLogin(window.location.href);
    return null;
  }

  if (!isAuthenticated) {
    base44.auth.redirectToLogin(window.location.href);
    return null;
  }

  return <Outlet />;
}