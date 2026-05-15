import React, { useEffect, useRef } from "react";
import { Shield, X } from "lucide-react";
import { spawnParticles } from "@/components/ui/WinConfetti";

/**
 * The 10x UX moment — shown when a request is out-of-scope AND in the scope snapshot.
 * Makes the freelancer feel PROTECTED, not stressed.
 */
export default function ProtectedMoment({ request, snapshotTitle, snapshotReference, onClose, onBill }) {
  const shownRef = useRef(false);

  useEffect(() => {
    if (!shownRef.current) {
      shownRef.current = true;
      // Slight delay so the modal renders first
      setTimeout(() => spawnParticles(120), 200);
    }
  }, []);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-emerald-500/30 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
        {/* Green glow header */}
        <div className="bg-gradient-to-b from-emerald-500/20 to-transparent px-6 pt-8 pb-6 text-center relative">
          <button onClick={onClose} className="absolute top-4 right-4 text-white/30 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>

          {/* Big shield icon with pulse */}
          <div className="relative inline-flex items-center justify-center mb-4">
            <div className="absolute w-24 h-24 rounded-full bg-emerald-400/20 animate-ping" style={{ animationDuration: "2s" }} />
            <div className="absolute w-20 h-20 rounded-full bg-emerald-400/15" />
            <div className="relative w-16 h-16 rounded-2xl bg-emerald-500/25 border border-emerald-500/40 flex items-center justify-center">
              <Shield className="w-8 h-8 text-emerald-400" />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-500/30 rounded-full px-4 py-1.5 mb-3">
            <span className="text-emerald-400 text-xs font-bold tracking-widest uppercase">🛡️ Protected by Scope Snapshot</span>
          </div>

          <h2 className="text-white font-extrabold text-2xl leading-tight">
            You have legal backing<br />to charge for this.
          </h2>
        </div>

        <div className="px-6 pb-6 space-y-4">
          {/* Snapshot reference */}
          <div className="bg-slate-800 rounded-2xl p-4 space-y-2">
            <p className="text-white/30 text-xs font-semibold uppercase tracking-wide">Scope Snapshot</p>
            <p className="text-white font-semibold text-sm">{snapshotTitle || "Your scope snapshot"}</p>
            {snapshotReference && (
              <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/20 rounded-xl p-2.5 mt-2">
                <span className="text-red-400 text-xs flex-shrink-0 mt-0.5">📌</span>
                <p className="text-red-400 text-xs leading-relaxed">
                  NOT INCLUDED: <span className="font-semibold">"{snapshotReference}"</span>
                </p>
              </div>
            )}
          </div>

          {/* Request preview */}
          <div className="bg-slate-800/60 rounded-xl p-3">
            <p className="text-white/30 text-xs font-semibold mb-1">Client request</p>
            <p className="text-white/70 text-sm leading-relaxed line-clamp-3">{request?.raw_text}</p>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button onClick={onBill}
              className="py-3.5 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-400 font-bold text-sm transition-all flex items-center justify-center gap-2">
              💰 Create change order
            </button>
            <button onClick={onClose}
              className="py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/50 font-semibold text-sm transition-all">
              Review later
            </button>
          </div>

          <p className="text-white/20 text-xs text-center">
            This request will be saved to your Requests log automatically.
          </p>
        </div>
      </div>
    </div>
  );
}