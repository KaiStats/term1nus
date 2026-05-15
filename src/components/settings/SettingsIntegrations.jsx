import React from "react";
import { ExternalLink, Check, Lock } from "lucide-react";

const INTEGRATIONS = [
  {
    key: "stripe",
    name: "Stripe",
    description: "Accept payments directly on invoices via card or ACH",
    logo: "💳",
    plan: "pro",
    connected: false,
  },
  {
    key: "slack",
    name: "Slack",
    description: "Get notified in Slack when new scope creep is detected",
    logo: "💬",
    plan: "pro",
    connected: false,
  },
  {
    key: "zapier",
    name: "Zapier",
    description: "Connect ScopeGuard to 5,000+ apps via Zapier",
    logo: "⚡",
    plan: "pro",
    connected: false,
  },
  {
    key: "gcal",
    name: "Google Calendar",
    description: "Sync project deadlines to your Google Calendar",
    logo: "📅",
    plan: "free",
    connected: false,
  },
  {
    key: "webhook",
    name: "Custom Webhook",
    description: "Send real-time events to your own endpoint",
    logo: "🔗",
    plan: "agency",
    connected: false,
  },
];

const PLAN_BADGE = {
  free: null,
  pro: "bg-primary/15 text-primary border border-primary/20",
  agency: "bg-secondary/15 text-secondary border border-secondary/20",
};

export default function SettingsIntegrations({ user }) {
  const userPlan = user?.plan_tier || "free";
  const canAccess = (plan) => {
    if (plan === "free") return true;
    if (plan === "pro") return userPlan === "pro" || userPlan === "agency";
    if (plan === "agency") return userPlan === "agency";
    return false;
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="text-white font-bold text-lg">Integrations</h2>
        <p className="text-white/30 text-sm mt-0.5">Connect your favorite tools</p>
      </div>

      <div className="space-y-2">
        {INTEGRATIONS.map(integration => {
          const accessible = canAccess(integration.plan);
          return (
            <div key={integration.key} className={`bg-slate-900 border border-white/5 rounded-xl p-4 flex items-center gap-4 ${!accessible ? "opacity-50" : ""}`}>
              <div className="text-2xl w-10 text-center flex-shrink-0">{integration.logo}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-white font-semibold text-sm">{integration.name}</p>
                  {PLAN_BADGE[integration.plan] && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${PLAN_BADGE[integration.plan]}`}>
                      {integration.plan.toUpperCase()}
                    </span>
                  )}
                </div>
                <p className="text-white/40 text-xs mt-0.5">{integration.description}</p>
              </div>
              <div className="flex-shrink-0">
                {!accessible ? (
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 text-white/25 text-xs font-medium">
                    <Lock className="w-3 h-3" /> Locked
                  </span>
                ) : integration.connected ? (
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
                    <Check className="w-3 h-3" /> Connected
                  </span>
                ) : (
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/50 text-xs font-medium transition-all">
                    Connect <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}