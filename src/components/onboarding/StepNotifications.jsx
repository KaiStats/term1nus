import React from "react";

const options = [
  {
    key: "push",
    label: "Instant push notifications",
    desc: "Get alerted the moment scope creep is detected.",
  },
  {
    key: "daily",
    label: "Daily summary email at 6pm",
    desc: "A digest of all requests and flags from the day.",
  },
  {
    key: "weekly",
    label: "Weekly recap on Sundays",
    desc: "A full overview of your projects and scope health.",
  },
];

export default function StepNotifications({ prefs, onChange, onFinish, loading }) {
  return (
    <div>
      <h2 className="text-2xl font-extrabold text-white mb-2">How do you want ScopeGuard to alert you?</h2>
      <p className="text-white/40 text-sm mb-8">You can change these anytime in Settings.</p>

      <div className="space-y-3 mb-8">
        {options.map(({ key, label, desc }) => (
          <div
            key={key}
            className={`flex items-center justify-between gap-4 rounded-2xl p-4 border cursor-pointer transition-all ${
              prefs[key]
                ? "bg-primary/10 border-primary/30"
                : "bg-slate-800 border-white/5 hover:border-white/15"
            }`}
            onClick={() => onChange(key, !prefs[key])}
          >
            <div>
              <p className="text-white text-sm font-semibold mb-0.5">{label}</p>
              <p className="text-white/40 text-xs">{desc}</p>
            </div>
            {/* Toggle */}
            <div
              className={`w-11 h-6 rounded-full flex-shrink-0 transition-all duration-200 relative ${prefs[key] ? "bg-primary" : "bg-white/10"}`}
            >
              <div
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200 ${prefs[key] ? "left-[calc(100%-1.375rem)]" : "left-0.5"}`}
              />
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onFinish}
        disabled={loading}
        className="w-full bg-primary hover:bg-primary/90 disabled:opacity-60 text-white font-semibold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2"
      >
        {loading ? (
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : "Take me to my dashboard →"}
      </button>
    </div>
  );
}