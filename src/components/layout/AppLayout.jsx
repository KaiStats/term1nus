import React, { useState } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import { Shield, LayoutDashboard, FolderOpen, Bell, FileText, Receipt, Settings, ChevronDown, LogOut, User, Menu, X, Plus, Camera } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/AuthContext";
import QuickLogModal from "@/components/requests/QuickLogModal";

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Projects", icon: FolderOpen, path: "/projects" },
  { label: "Scope Snapshots", icon: Camera, path: "/scope-snapshots" },
  { label: "Requests", icon: Bell, path: "/requests" },
  { label: "Change Orders", icon: FileText, path: "/change-orders" },
  { label: "Invoices", icon: Receipt, path: "/invoices" },
  { label: "Settings", icon: Settings, path: "/settings" },
];

export default function AppLayout() {
  const location = useLocation();
  const { logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickLogOpen, setQuickLogOpen] = useState(false);

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  const { data: pendingRequests } = useQuery({
    queryKey: ["pending-requests-count"],
    queryFn: () => base44.entities.Request.filter({ user_decision: "pending" }),
    refetchInterval: 60000,
  });

  const hasNotifications = (pendingRequests?.length ?? 0) > 0;

  return (
    <div className="min-h-dvh bg-slate-950 flex flex-col">
      {/* Top Header */}
      <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-slate-900/80 backdrop-blur-sm border-b border-white/5 flex items-center px-4 gap-4" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        {/* Mobile menu toggle */}
        <button className="md:hidden text-white/50 hover:text-white" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-7 h-7 rounded-xl bg-primary/20 flex items-center justify-center">
            <Shield className="w-3.5 h-3.5 text-primary" />
          </div>
          <span className="text-white font-bold text-base hidden sm:block tracking-tight">Term1nus</span>
        </Link>

        <div className="flex-1" />

        {/* Notification bell */}
        <Link to="/requests" className="relative w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors">
          <Bell className="w-4 h-4 text-white/60" />
          {hasNotifications && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          )}
        </Link>

        {/* Profile menu */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-primary/30 flex items-center justify-center">
              <User className="w-3 h-3 text-primary" />
            </div>
            <span className="text-white/70 text-sm hidden sm:block max-w-[120px] truncate">
              {user?.full_name || user?.email || "Account"}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-white/40" />
          </button>

          {profileOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
              <div className="absolute right-0 top-full mt-2 w-48 bg-slate-800 border border-white/10 rounded-xl shadow-xl z-20 overflow-hidden">
                <div className="px-4 py-3 border-b border-white/5">
                  <p className="text-white text-sm font-semibold truncate">{user?.full_name || "User"}</p>
                  <p className="text-white/40 text-xs truncate">{user?.email}</p>
                </div>
                <Link to="/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-white/70 hover:text-white hover:bg-white/5 text-sm transition-colors">
                  <Settings className="w-4 h-4" />
                  Settings
                </Link>
                <button
                  onClick={() => logout('/')}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-red-400 hover:bg-white/5 text-sm transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      <div className="flex flex-1 pt-14">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex flex-col w-56 fixed left-0 top-14 bottom-0 bg-slate-900/60 border-r border-white/5 py-4 px-3">
          <nav className="flex-1 space-y-1">
            {NAV_ITEMS.map(({ label, icon: Icon, path }) => {
              const active = location.pathname === path;
              return (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? "bg-primary/15 text-primary"
                      : "text-white/50 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {label}
                  {label === "Requests" && hasNotifications && (
                    <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {pendingRequests?.length > 9 ? "9+" : pendingRequests?.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Quick log button */}
          <button
            onClick={() => setQuickLogOpen(true)}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 text-primary text-sm font-semibold transition-colors mt-4"
          >
            <Plus className="w-4 h-4" />
            Log a request
          </button>

          {/* Legal disclaimer */}
          <p className="text-white/20 text-[10px] leading-relaxed mt-4 px-1">
            Term1nus helps document agreed scope and reduce disputes. Not legal advice. Consult your own contracts and legal counsel.
          </p>
        </aside>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <>
            <div className="fixed inset-0 bg-black/60 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
            <aside className="fixed left-0 top-14 bottom-0 w-64 bg-slate-900 border-r border-white/5 z-40 md:hidden py-4 px-3 flex flex-col">
              <nav className="flex-1 space-y-1">
                {NAV_ITEMS.map(({ label, icon: Icon, path }) => {
                  const active = location.pathname === path;
                  return (
                    <Link
                      key={path}
                      to={path}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        active ? "bg-primary/15 text-primary" : "text-white/50 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {label}
                    </Link>
                  );
                })}
              </nav>
              <button
                onClick={() => { setQuickLogOpen(true); setSidebarOpen(false); }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 text-primary text-sm font-semibold transition-colors mt-4"
              >
                <Plus className="w-4 h-4" />
                Log a request
              </button>
            </aside>
          </>
        )}

        {/* Main content */}
        <main className="flex-1 md:ml-56 overflow-auto">
          <Outlet context={{ openQuickLog: () => setQuickLogOpen(true) }} />
        </main>
      </div>

      {/* Mobile bottom nav — safe area insets for iPhone notch */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-sm border-t border-white/5 z-40 flex items-center justify-around px-1 pt-2 pb-[max(8px,env(safe-area-inset-bottom))]">
        {NAV_ITEMS.map(({ label, icon: Icon, path }) => {
          const active = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={`flex flex-col items-center gap-0.5 px-1.5 py-1.5 rounded-xl transition-colors min-w-[40px] min-h-[44px] justify-center ${
                active ? "text-primary" : "text-white/30 hover:text-white/60"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[9px] font-medium leading-tight">{label.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>

      {/* Floating + button on mobile */}
      <button
        onClick={() => setQuickLogOpen(true)}
        className="md:hidden fixed z-50 bg-primary rounded-full shadow-lg flex items-center justify-center"
        style={{ bottom: `calc(max(8px, env(safe-area-inset-bottom)) + 72px)`, right: "16px", width: "52px", height: "52px" }}
      >
        <Plus className="w-6 h-6 text-white" />
      </button>

      {quickLogOpen && <QuickLogModal onClose={() => setQuickLogOpen(false)} />}
    </div>
  );
}