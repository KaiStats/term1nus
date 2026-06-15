import React, { Suspense } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ErrorBoundary from '@/components/ErrorBoundary';

// Public pages — lazy loaded for performance
const Landing = React.lazy(() => import('./pages/Landing'));
const About = React.lazy(() => import('./pages/About'));
const Contact = React.lazy(() => import('./pages/Contact'));
const ClientSign = React.lazy(() => import('./pages/ClientSign'));
const Terms = React.lazy(() => import('./pages/Terms'));
const Privacy = React.lazy(() => import('./pages/Privacy'));

// Auth pages — lazy loaded
const Login = React.lazy(() => import('./pages/Login'));
const Register = React.lazy(() => import('./pages/Register'));
const ForgotPassword = React.lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = React.lazy(() => import('./pages/ResetPassword'));

// App pages — lazy loaded
const Onboarding = React.lazy(() => import('./pages/Onboarding'));
const Dashboard = React.lazy(() => import('./pages/Dashboard.jsx'));
const Projects = React.lazy(() => import('./pages/Projects.jsx'));
const ScopeSnapshots = React.lazy(() => import('./pages/ScopeSnapshots.jsx'));
const ScopeSnapshotDetail = React.lazy(() => import('./pages/ScopeSnapshotDetail.jsx'));
const ProjectDetail = React.lazy(() => import('./pages/ProjectDetail'));
const Requests = React.lazy(() => import('./pages/Requests'));
const ChangeOrders = React.lazy(() => import('./pages/ChangeOrders'));
const Invoices = React.lazy(() => import('./pages/Invoices'));
const Settings = React.lazy(() => import('./pages/Settings'));
const Billing = React.lazy(() => import('./pages/Billing'));
const Analytics = React.lazy(() => import('./pages/Analytics'));

// Layout
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-slate-950">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Don't redirect — let the router handle it so "/" shows the Landing page
    }
  }

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/sign" element={<ClientSign />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute unauthenticatedElement={null} />}>
      {/* Onboarding (no sidebar) */}
      <Route path="/onboarding" element={<Onboarding />} />

      {/* Authenticated app with sidebar layout */}
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/detail" element={<ProjectDetail />} />
        <Route path="/scope-snapshots" element={<ScopeSnapshots />} />
        <Route path="/scope-snapshots/detail" element={<ScopeSnapshotDetail />} />
        <Route path="/requests" element={<Requests />} />
        <Route path="/change-orders" element={<ChangeOrders />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/settings/analytics" element={<Analytics />} />
        <Route path="/billing" element={<Billing />} />
      </Route>
      </Route>{/* end ProtectedRoute */}

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ErrorBoundary>
            <Suspense fallback={
              <div style={{ minHeight: '100vh', background: '#1a1d29', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem' }}>
                <style>{`@keyframes t1spin{to{transform:rotate(360deg)}}`}</style>
                <div style={{ width: 40, height: 40, border: '3px solid #d4af37', borderTopColor: 'transparent', borderRadius: '50%', animation: 't1spin 1s linear infinite' }} />
                <p style={{ color: '#8b90a8', fontSize: 14 }}>Loading Term1nus...</p>
              </div>
            }>
              <AuthenticatedApp />
            </Suspense>
          </ErrorBoundary>
        </Router>
        <Toaster />
        <SonnerToaster position="top-right" richColors theme="dark" />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App