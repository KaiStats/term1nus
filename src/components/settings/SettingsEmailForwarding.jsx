import React, { useState } from "react";
import { Copy, Check, Mail } from "lucide-react";

export default function SettingsEmailForwarding({ user }) {
  const [copied, setCopied] = useState(false);
  const forwardingAddress = user?.id ? `log+${user.id}@scopeguard.app` : "log@scopeguard.app";

  const handleCopy = () => {
    navigator.clipboard.writeText(forwardingAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-5 max-w-lg">
      <div>
        <h2 className="text-white font-bold text-lg">Email Forwarding</h2>
        <p className="text-white/30 text-sm mt-0.5">Forward client emails directly into ScopeGuard</p>
      </div>

      <div className="bg-slate-900 border border-white/5 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-3 bg-slate-800 border border-white/10 rounded-xl px-4 py-3">
          <Mail className="w-4 h-4 text-primary flex-shrink-0" />
          <span className="text-primary font-mono text-sm flex-1 truncate">{forwardingAddress}</span>
          <button onClick={handleCopy} className="text-white/30 hover:text-white transition-colors flex-shrink-0">
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-white/60 text-sm font-semibold">How to set up email forwarding:</p>
          {[
            "Copy your unique forwarding address above",
            "In Gmail: Settings → Forwarding → Add a forwarding address",
            "Or create a filter: when From = [client email], forward to your ScopeGuard address",
            "New emails will be auto-classified and added to your requests feed",
          ].map((step, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
              <p className="text-white/50 text-sm">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}