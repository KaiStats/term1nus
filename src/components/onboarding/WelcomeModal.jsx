import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";

const WINS = [
  "Your scope is now documented.",
  "Your client has been notified.",
  "Any extra requests = billable.",
];

export default function WelcomeModal({ onClose, clientName }) {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(0);

  // Stagger the win items appearing
  useEffect(() => {
    const t1 = setTimeout(() => setVisible(1), 300);
    const t2 = setTimeout(() => setVisible(2), 700);
    const t3 = setTimeout(() => setVisible(3), 1100);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  const handleGo = () => {
    onClose();
    navigate("/dashboard");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl max-w-sm w-full p-8 shadow-2xl text-center">

        {/* Icon */}
        <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4 relative">
          <Shield className="w-8 h-8 text-primary" />
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
            <Sparkles className="w-3 h-3 text-white" />
          </div>
        </div>

        <h2 className="text-2xl font-extrabold text-white mb-1">You're protected! 🎉</h2>
        <p className="text-white/40 text-sm mb-6 leading-relaxed">
          {clientName
            ? `${clientName} will receive your Scope Snapshot shortly. The moment they acknowledge it, you have a paper trail.`
            : "Your Scope Snapshot is ready. Send it to your client to start tracking any changes."}
        </p>

        {/* Animated win items */}
        <div className="space-y-2 mb-6 text-left">
          {WINS.map((win, i) => (
            <div
              key={win}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl bg-emerald-500/8 border border-emerald-500/15 transition-all duration-500 ${
                visible > i ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
              }`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="text-white/70 text-sm font-medium">{win}</span>
            </div>
          ))}
        </div>

        <button
          onClick={handleGo}
          className="w-full bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2"
        >
          Go to my dashboard
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}