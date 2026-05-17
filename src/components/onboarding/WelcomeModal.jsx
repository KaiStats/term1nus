import React from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Camera, ArrowRight } from "lucide-react";

export default function WelcomeModal({ onClose, clientName }) {
  const navigate = useNavigate();

  const handleGo = () => {
    onClose();
    navigate("/dashboard");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl max-w-md w-full p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-extrabold text-white mb-2">You're protected.</h2>
          <p className="text-white/50 text-sm leading-relaxed">
            Your first Scope Snapshot is ready.
            {clientName ? ` Send it to ${clientName} to prevent scope creep before it starts.` : " Send it to your client to prevent scope creep before it starts."}
          </p>
        </div>

        <div className="bg-white/5 rounded-xl p-4 mb-6 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Camera className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-white text-sm font-semibold mb-0.5">Scope Snapshot created</p>
            <p className="text-white/40 text-xs leading-relaxed">
              Every time a client asks for something outside this snapshot, you have documented proof.
              Term1nus will help you turn it into a change order in seconds.
            </p>
          </div>
        </div>

        <button
          onClick={handleGo}
          className="w-full bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2"
        >
          Take me to my dashboard
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}