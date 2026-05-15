import React from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Mail, Plus, Mic } from "lucide-react";

const tips = [
  {
    icon: Mail,
    title: "Forward client emails",
    desc: "Forward any client email to your Terminus address to log it instantly.",
  },
  {
    icon: Plus,
    title: "Add requests manually",
    desc: "Log a new client request in under 10 seconds from any project.",
  },
  {
    icon: Mic,
    title: "Use voice notes on the go",
    desc: "Record a quick voice note and Terminus transcribes and logs it.",
  },
];

export default function WelcomeModal({ onClose }) {
  const navigate = useNavigate();

  const handleGo = () => {
    onClose();
    navigate("/dashboard");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl max-w-md w-full p-8 shadow-2xl">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center mb-4">
            <Shield className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-2xl font-extrabold text-white mb-2">Welcome to Terminus.</h2>
          <p className="text-white/50 text-sm">
            Your first project is loaded. Let's catch your first scope creep.
          </p>
        </div>

        {/* Tips */}
        <div className="space-y-3 mb-7">
          {tips.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-4 bg-white/5 rounded-xl p-4">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Icon className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold mb-0.5">{title}</p>
                <p className="text-white/40 text-xs leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleGo}
          className="w-full bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl py-3 text-sm transition-all"
        >
          Take me to my dashboard →
        </button>
      </div>
    </div>
  );
}