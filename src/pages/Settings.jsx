import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { User, Bell, CreditCard, Mail, Puzzle, Shield, BarChart2, Menu, X, FileText, Layout, Zap, Camera, Gift } from "lucide-react";
import { Link } from "react-router-dom";
import SettingsProfile from "@/components/settings/SettingsProfile";
import SettingsNotifications from "@/components/settings/SettingsNotifications";
import SettingsPlan from "@/components/settings/SettingsPlan";
import SettingsEmailForwarding from "@/components/settings/SettingsEmailForwarding";
import SettingsIntegrations from "@/components/settings/SettingsIntegrations";
import SettingsDataPrivacy from "@/components/settings/SettingsDataPrivacy";
import SettingsScopeTemplates from "@/components/settings/SettingsScopeTemplates";
import SettingsEmailTemplates from "@/components/settings/SettingsEmailTemplates";
import SettingsStripe from "@/components/settings/SettingsStripe";
import SettingsScopeSettings from "@/components/settings/SettingsScopeSettings";
import SettingsReferral from "@/components/settings/SettingsReferral";

const NAV = [
  { key: "profile", label: "Profile", icon: User },
  { key: "scope_templates", label: "Scope Templates", icon: Layout },
  { key: "email_templates", label: "Email Templates", icon: FileText },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "stripe", label: "Stripe", icon: Zap },
  { key: "scope_settings", label: "Snapshot Settings", icon: Camera },
  { key: "plan", label: "Plan & Billing", icon: CreditCard },
  { key: "referral", label: "Refer a Friend", icon: Gift },
  { key: "privacy", label: "Data & Privacy", icon: Shield },
];

export default function Settings() {
  const urlParams = new URLSearchParams(window.location.search);
  const initialSection = urlParams.get("section") || "profile";
  const [section, setSection] = useState(initialSection);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { data: user, refetch } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  const renderSection = () => {
    switch (section) {
      case "profile": return <SettingsProfile user={user} onSaved={refetch} />;
      case "scope_templates": return <SettingsScopeTemplates user={user} onSaved={refetch} />;
      case "email_templates": return <SettingsEmailTemplates user={user} />;
      case "notifications": return <SettingsNotifications user={user} onSaved={refetch} />;
      case "stripe": return <SettingsStripe user={user} onSaved={refetch} />;
      case "scope_settings": return <SettingsScopeSettings user={user} onSaved={refetch} />;
      case "plan": return <SettingsPlan user={user} />;
      case "referral": return <SettingsReferral user={user} />;
      case "privacy": return <SettingsDataPrivacy user={user} />;
      default: return null;
    }
  };

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white font-extrabold text-2xl">Settings</h1>
          <p className="text-white/30 text-sm mt-0.5">Manage your account and preferences</p>
        </div>
        <button onClick={() => setMobileMenuOpen(v => !v)} className="md:hidden text-white/40 hover:text-white">
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <nav className={`${mobileMenuOpen ? "block" : "hidden"} md:block w-full md:w-52 flex-shrink-0 space-y-0.5`}>
          <Link to="/settings/analytics"
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left text-white/40 hover:text-white/70 hover:bg-white/5 mb-2">
            <BarChart2 className="w-4 h-4 flex-shrink-0" />
            Analytics
          </Link>
          {NAV.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => { setSection(key); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                section === key
                  ? "bg-primary/15 text-primary"
                  : "text-white/40 hover:text-white/70 hover:bg-white/5"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </button>
          ))}
        </nav>

        {/* Content */}
        {!mobileMenuOpen && (
          <div className="flex-1 min-w-0 bg-slate-900/50 border border-white/5 rounded-2xl p-5 md:p-6">
            {renderSection()}
          </div>
        )}
      </div>
    </div>
  );
}