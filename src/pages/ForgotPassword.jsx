import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Shield, Loader2, CheckCircle2 } from "lucide-react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await base44.auth.resetPasswordRequest(email);
    } catch (_) {
      // Always show success — never reveal if email is registered
    } finally {
      setLoading(false);
      setSent(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4 py-12">
      <div className="flex items-center gap-2 mb-8">
        <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center">
          <Shield className="w-4 h-4 text-primary" />
        </div>
        <span className="text-white font-bold text-xl tracking-tight">Term1nus</span>
      </div>

      <div className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-2xl p-8 shadow-2xl">
        {sent ? (
          <div className="flex flex-col items-center text-center gap-4 py-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-400" />
            <div>
              <p className="text-white font-bold text-lg">Check your inbox</p>
              <p className="text-white/40 text-sm mt-1">
                If an account exists for <span className="text-white/70">{email}</span>, we've sent a reset link.
              </p>
            </div>
            <Link to="/login" className="text-primary hover:text-primary/80 text-sm font-semibold transition-colors mt-2">
              ← Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-white font-extrabold text-2xl mb-1">Reset password</h1>
            <p className="text-white/40 text-sm mb-6">Enter your email and we'll send a reset link.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-white/40 text-xs font-medium block mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-primary/50 placeholder-white/20 transition-colors"
                />
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-bold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</> : "Send reset link"}
              </button>
            </form>

            <p className="text-center text-white/30 text-sm mt-6">
              <Link to="/login" className="text-primary hover:text-primary/80 font-semibold transition-colors">
                ← Back to sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}