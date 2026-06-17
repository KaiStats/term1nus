import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Shield, CheckCircle2, XCircle, Loader2, AlertTriangle } from "lucide-react";

export default function ClientSign() {
  const params = new URLSearchParams(window.location.search);
  const snapshotId = params.get("id");
  const token = params.get("token");

  const [status, setStatus] = useState("loading"); // loading | preview | signing | signed | error
  const [scopeData, setScopeData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [agreed, setAgreed] = useState(false);

  const isDemoMode = !snapshotId && !token;

  useEffect(() => {
    if (isDemoMode) {
      setStatus("demo");
      return;
    }
    if (!snapshotId || !token) {
      setStatus("error");
      setErrorMsg("This signing link is incomplete. Please use the full link sent to your client.");
      return;
    }
    loadPreview();
  }, []);

  const loadPreview = async () => {
    setStatus("loading");
    const res = await base44.functions.invoke("clientSign", {
      snapshot_id: snapshotId,
      token,
      action: "preview",
    });
    if (res.data?.title) {
      setScopeData(res.data);
      setStatus("preview");
    } else {
      setStatus("error");
      setErrorMsg("This signing link is invalid, expired, or has already been used.");
    }
  };

  const handleSign = async () => {
    if (!agreed) return;
    setStatus("signing");
    const res = await base44.functions.invoke("clientSign", {
      snapshot_id: snapshotId,
      token,
      action: "sign",
    });
    if (res.data?.success) {
      setStatus("signed");
    } else {
      setStatus("error");
      setErrorMsg("This signing link is invalid, expired, or has already been used.");
    }
  };

  return (
    <div className="min-h-dvh bg-slate-950 flex items-center justify-center px-4 py-16" style={{ paddingBottom: 'calc(4rem + env(safe-area-inset-bottom))' }}>
      <div className="w-full max-w-2xl">
        {/* Brand */}
        <div className="text-center mb-10">
          <span className="text-2xl font-black tracking-tighter">
            <span className="text-white">Term</span>
            <span className="text-emerald-400">1</span>
            <span className="text-white">nus</span>
          </span>
          <p className="text-white/30 text-sm mt-1">Scope Protection for Freelancers</p>
        </div>

        {/* Demo / no-params mode */}
        {status === "demo" && (
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-10 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
              <Shield className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-white font-bold text-xl">Client Signing Page</h1>
            <p className="text-white/50 text-sm max-w-sm mx-auto">
              This page is where your clients review and sign their Scope Snapshot. Generate a signing link from the Scope Snapshot detail page, then share it with your client.
            </p>
            <a href="/scope-snapshots" className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 rounded-xl bg-primary/20 border border-primary/30 text-primary text-sm font-bold hover:bg-primary/30 transition-all">
              Go to Scope Snapshots →
            </a>
          </div>
        )}

        {/* Loading */}
        {status === "loading" && (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        )}

        {/* Error / 404 */}
        {status === "error" && (
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-10 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7 text-red-400" />
            </div>
            <h1 className="text-white font-bold text-xl">Link Not Found</h1>
            <p className="text-white/40 text-sm max-w-sm mx-auto">{errorMsg || "This signing link is invalid, expired, or has already been used."}</p>
          </div>
        )}

        {/* Preview — client reviews and signs */}
        {status === "preview" && scopeData && (
          <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-slate-800/60 border-b border-white/5 px-6 py-5">
              <div className="flex items-center gap-3 mb-1">
                <Shield className="w-5 h-5 text-emerald-400" />
                <h1 className="text-white font-bold text-lg">{scopeData.title}</h1>
              </div>
              {scopeData.description && (
                <p className="text-white/40 text-sm mt-1 ml-8">{scopeData.description}</p>
              )}
              <p className="text-white/20 text-xs mt-3 ml-8">
                This link expires in 72 hours from when it was generated. Please review and sign promptly.
              </p>
            </div>

            <div className="p-6 space-y-5">
              {/* Included */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <p className="text-emerald-400 font-semibold text-sm uppercase tracking-wide">Included in this project</p>
                </div>
                {scopeData.included_items.length === 0 ? (
                  <p className="text-white/20 text-sm ml-6">No items listed.</p>
                ) : (
                  <ul className="space-y-2 ml-6">
                    {scopeData.included_items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-emerald-400 text-xs mt-1 flex-shrink-0">✓</span>
                        <span className="text-white/70 text-sm">{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Excluded */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <XCircle className="w-4 h-4 text-red-400" />
                  <p className="text-red-400 font-semibold text-sm uppercase tracking-wide">NOT included — extra charges apply</p>
                </div>
                {scopeData.excluded_items.length === 0 ? (
                  <p className="text-white/20 text-sm ml-6">No exclusions listed.</p>
                ) : (
                  <ul className="space-y-2 ml-6">
                    {scopeData.excluded_items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-red-400 text-xs mt-1 flex-shrink-0">✕</span>
                        <span className="text-white/70 text-sm">{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Acknowledgment checkbox */}
              <div className="border border-white/10 rounded-xl p-4 bg-white/[0.02]">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={e => setAgreed(e.target.checked)}
                    className="mt-1 accent-emerald-500 flex-shrink-0"
                    style={{ width: 20, height: 20, minHeight: 'unset' }}
                  />
                  <span className="text-white/60 text-sm leading-relaxed">
                    I have read and understood the scope of work above. I agree that any work <strong className="text-white/80">not explicitly listed</strong> in the "Included" section is out of scope and subject to a separate change order.
                  </span>
                </label>
              </div>

              <button
                onClick={handleSign}
                disabled={!agreed || status === "signing"}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 text-white font-bold text-sm transition-all"
                style={{ minHeight: 56, fontSize: 16 }}
              >
                {status === "signing" ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Signing…</>
                ) : (
                  <>✍️ Sign & Acknowledge Scope</>
                )}
              </button>

              <p className="text-white/20 text-xs text-center">
                This constitutes your electronic acknowledgment of the scope. You will not be able to reuse this link after signing.
              </p>
            </div>
          </div>
        )}

        {/* Signed success */}
        {status === "signed" && (
          <div className="bg-slate-900 border border-emerald-500/20 rounded-2xl p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
            <h1 className="text-white font-bold text-xl">Scope Acknowledged</h1>
            <p className="text-white/40 text-sm max-w-sm mx-auto">
              Thank you. Your signature has been recorded and the freelancer has been notified. This link is now deactivated.
            </p>
            <p className="text-white/20 text-xs">Signed on {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
        )}
      </div>
    </div>
  );
}