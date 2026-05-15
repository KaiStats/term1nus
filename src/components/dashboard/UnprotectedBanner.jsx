import React from "react";
import { useNavigate } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

export default function UnprotectedBanner({ count, onNewSnapshot }) {
  const navigate = useNavigate();

  if (count === 0) return null;

  return (
    <div className="flex items-center gap-4 bg-amber-500/10 border border-amber-500/25 rounded-2xl px-5 py-4">
      <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
        <ShieldAlert className="w-5 h-5 text-amber-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-amber-300 font-bold text-sm">
          {count === 1
            ? "1 project has no Scope Snapshot"
            : `${count} projects have no Scope Snapshot`}
        </p>
        <p className="text-amber-400/60 text-xs mt-0.5">
          Unprotected projects are vulnerable to scope creep. Send a snapshot now.
        </p>
      </div>
      <button
        onClick={onNewSnapshot || (() => navigate("/scope-snapshots"))}
        className="flex-shrink-0 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 text-xs font-bold px-4 py-2 rounded-xl transition-all"
      >
        Fix now →
      </button>
    </div>
  );
}