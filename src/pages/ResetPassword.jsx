import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Shield, Loader2, CheckCircle2 } from "lucide-react";

export default function ResetPassword() {
  const resetToken = new URLSearchParams(window.location.search).get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  if (!resetToken) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <div className="text-center space-y-4">
          <p className="text-white/60 text-sm">Invalid or expired reset link.</p>
          <Link to="/forgot-password" className="text-primary hover:text-primary/80 text-sm font-semibold transition-colors">
            Request a new one →
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      await base44.auth.resetPassword({ resetToken, newPassword: password });
      setDone(true);
    } catch (err) {
      setError(err?.message || "Reset failed. The link may have expired.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-primary/50 placeholder-white/20 transition-colors";

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4 py-12">
      <div className="flex items-center gap-2 mb-8">
        <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center">
          <Shield className="w-4 h-4 text-primary" />
        </div>
        <span className="text-white font-bold text-xl tracking-tight">Term1nus</span>
      </div>

      <div className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-2xl p-8 shadow-2xl">
        {done ? (
          <div className="flex flex-col items-center text-center gap-4 py-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-400" />
            <div>
              <p className="text-white font-bold text-lg">Password updated</p>
              <p className="text-white/40 text-sm mt-1">You can now sign in with your new password.</p>
            </div>
            <Link to="/login"
              className="mt-2 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl px-6 py-2.5 text-sm transition-all">
              Sign in
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-white font-extrabold text-2xl mb-1">New password</h1>
            <p className="text-white/40 text-sm mb-6">Choose a strong password for your account.</p>

            {error && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-white/40 text-xs font-medium block mb-1.5">New password</label>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="Min. 8 characters" className={inputCls} autoFocus />
              </div>
              <div>
                <label className="text-white/40 text-xs font-medium block mb-1.5">Confirm password</label>
                <input type="password" required value={confirm} onChange={e => setConfirm(e.target.value)}
                  placeholder="••••••••" className={inputCls} />
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-bold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Updating…</> : "Update password"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}