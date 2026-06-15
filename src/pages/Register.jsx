import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Shield, Loader2 } from "lucide-react";

export default function Register() {
  const [step, setStep] = useState("register"); // "register" | "otp"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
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
      await base44.auth.register({ email, password });
      setStep("otp");
    } catch (err) {
      setError(err?.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await base44.auth.verifyOtp({ email, otpCode: otp });
      base44.auth.setToken(res.access_token);
      window.location.href = "/onboarding";
    } catch (err) {
      setError(err?.message || "Invalid code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError("");
    try {
      await base44.auth.resendOtp(email);
    } catch (err) {
      setError(err?.message || "Could not resend code.");
    } finally {
      setResending(false);
    }
  };

  const handleGoogle = () => {
    base44.auth.loginWithProvider("google", "/onboarding");
  };

  // text-base (16px) prevents iOS Safari auto-zoom on input focus
  const inputCls = "w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white text-base outline-none focus:border-primary/50 placeholder-white/20 transition-colors";

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4 py-12">
      <div className="flex items-center gap-2 mb-8">
        <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center">
          <Shield className="w-4 h-4 text-primary" />
        </div>
        <span className="text-white font-bold text-xl tracking-tight">Term1nus</span>
      </div>

      <div className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-2xl p-8 shadow-2xl">
        {step === "register" ? (
          <>
            <h1 className="text-white font-extrabold text-2xl mb-1">Create account</h1>
            <p className="text-white/40 text-sm mb-6">Protect your scope. Get paid for every change.</p>

            {error && (
              <div role="alert" className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleRegister} noValidate className="space-y-4">
              <div>
                <label htmlFor="email" className="text-white/40 text-xs font-medium block mb-1.5">Email</label>
                <input id="email" name="email" type="email" required autoComplete="email"
                  value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com" className={inputCls} />
              </div>
              <div>
                <label htmlFor="password" className="text-white/40 text-xs font-medium block mb-1.5">Password</label>
                <input id="password" name="password" type="password" required autoComplete="new-password"
                  value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="Min. 8 characters" className={inputCls} />
              </div>
              <div>
                <label htmlFor="confirm" className="text-white/40 text-xs font-medium block mb-1.5">Confirm password</label>
                <input id="confirm" name="confirm" type="password" required autoComplete="new-password"
                  value={confirm} onChange={e => setConfirm(e.target.value)}
                  placeholder="••••••••" className={inputCls} />
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-bold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating account…</> : "Create account"}
              </button>
            </form>

            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-white/20 text-xs">or</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <button onClick={handleGoogle} disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold rounded-xl py-3 text-sm transition-all disabled:opacity-50">
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>

            <p className="text-center text-white/30 text-sm mt-6">
              Already have an account?{" "}
              <Link to="/login" className="text-primary hover:text-primary/80 font-semibold transition-colors">Sign in</Link>
            </p>
          </>
        ) : (
          <>
            <h1 className="text-white font-extrabold text-2xl mb-1">Check your email</h1>
            <p className="text-white/40 text-sm mb-6">
              We sent a 6-digit code to <span className="text-white/70">{email}</span>
            </p>

            {error && (
              <div role="alert" className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleVerify} noValidate className="space-y-4">
              <div>
                <label htmlFor="otp" className="text-white/40 text-xs font-medium block mb-1.5">Verification code</label>
                <input id="otp" name="otp" type="text" required maxLength={6} autoComplete="one-time-code"
                  inputMode="numeric" pattern="[0-9]*"
                  value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456" className={`${inputCls} text-center text-2xl tracking-widest font-bold`} autoFocus />
              </div>
              <button type="submit" disabled={loading || otp.length < 6}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-bold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying…</> : "Verify email"}
              </button>
            </form>

            <div className="flex items-center justify-between mt-5">
              <button onClick={() => { setStep("register"); setError(""); setOtp(""); }}
                className="text-white/30 hover:text-white/60 text-sm transition-colors">
                ← Change email
              </button>
              <button onClick={handleResend} disabled={resending}
                className="text-primary/70 hover:text-primary text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-1">
                {resending ? <><Loader2 className="w-3 h-3 animate-spin" /> Sending…</> : "Resend code"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}