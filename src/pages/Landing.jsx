import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, AlertTriangle, FileText, Eye, DollarSign, Clock, ArrowRight, ChevronRight, Lock, Zap, Check, X } from "lucide-react";


// ─── Scroll Reveal ───────────────────────────────────────────────────────────
function useScrollReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, visible];
}

function Reveal({ children, className = "", delay = 0 }) {
  const [ref, visible] = useScrollReveal();
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

// ─── Animated Hero Visual ─────────────────────────────────────────────────────
function HeroVisual() {
  return (
    <div style={{ width: "100%", height: "100%", minHeight: 360, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", padding: 32 }}>
      <style>{`
        @keyframes spin-cw  { from { transform: rotate(0deg); }   to { transform: rotate(360deg); } }
        @keyframes spin-ccw { from { transform: rotate(0deg); }   to { transform: rotate(-360deg); } }
        @keyframes hv-pulse { 0%,100% { opacity:.4; } 50% { opacity:.85; } }
        .hv-r1 { animation: spin-cw  14s linear infinite; transform-origin: 50% 50%; }
        .hv-r2 { animation: spin-ccw  9s linear infinite; transform-origin: 50% 50%; }
        .hv-r3 { animation: spin-cw  22s linear infinite; transform-origin: 50% 50%; }
        .hv-p  { animation: hv-pulse  3s ease-in-out infinite; }
      `}</style>
      <svg viewBox="0 0 400 400" style={{ width: "100%", maxWidth: 400, height: "auto" }} xmlns="http://www.w3.org/2000/svg">
        {/* Outer dashed ring */}
        <circle cx="200" cy="200" r="172" fill="none" stroke="#4a5568" strokeWidth="0.6" strokeDasharray="5 9" className="hv-r3" />

        {/* Hexagon */}
        <polygon className="hv-r1" points="200,52 332,126 332,274 200,348 68,274 68,126"
          fill="none" stroke="#6ba39e" strokeWidth="1.2" opacity="0.55" />

        {/* Diamond outer */}
        <polygon className="hv-r2" points="200,108 292,200 200,292 108,200"
          fill="none" stroke="#d4af37" strokeWidth="1.6" opacity="0.7" />

        {/* Diamond inner */}
        <polygon className="hv-r1" points="200,148 252,200 200,252 148,200"
          fill="none" stroke="#6ba39e" strokeWidth="0.9" opacity="0.4" />

        {/* Guide lines */}
        <g className="hv-r2" opacity="0.12">
          <line x1="200" y1="20" x2="200" y2="380" stroke="#6ba39e" strokeWidth="0.6" />
          <line x1="20"  y1="200" x2="380" y2="200" stroke="#6ba39e" strokeWidth="0.6" />
          <line x1="86"  y1="86"  x2="314" y2="314" stroke="#6ba39e" strokeWidth="0.6" />
          <line x1="314" y1="86"  x2="86"  y2="314" stroke="#6ba39e" strokeWidth="0.6" />
        </g>

        {/* Center glow */}
        <circle cx="200" cy="200" r="20" fill="#6ba39e" opacity="0.12" className="hv-p" />
        <circle cx="200" cy="200" r="10" fill="#6ba39e" opacity="0.35" className="hv-p" />
        <circle cx="200" cy="200" r="4"  fill="#d4af37" opacity="1" />

        {/* Orbiting dots */}
        <circle className="hv-r1" cx="200" cy="52"  r="5" fill="#d4af37" opacity="0.9" />
        <circle className="hv-r2" cx="200" cy="118" r="3.5" fill="#6ba39e" opacity="0.9" />
        <circle className="hv-r3" cx="372" cy="200" r="3" fill="#6ba39e" opacity="0.6" />
        <circle className="hv-r2" cx="28"  cy="200" r="3" fill="#d4af37" opacity="0.5" />
      </svg>
    </div>
  );
}

// ─── Main Landing ─────────────────────────────────────────────────────────────
export default function Landing() {
  const navigate = useNavigate();
  const [dot, setDot] = useState(true);
  const [flagVisible, setFlagVisible] = useState(false);
  const [selectedTier, setSelectedTier] = useState("knight");

  useEffect(() => {
    const t = setInterval(() => setDot((d) => !d), 1500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setFlagVisible(true), 1400);
    return () => clearTimeout(t);
  }, []);

  const handleCTA = () => navigate("/register");

  return (
    <div style={{ minHeight: "100vh", background: "#0f1117", color: "#e0e6ed", fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}
      className="overflow-x-hidden">

      {/* ── 1. NAVBAR ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-white/5"
        style={{ background: "rgba(15,17,23,0.9)", backdropFilter: "blur(12px)" }}>
        <span className="text-xl font-black tracking-tighter">
          <span style={{ color: "#e0e6ed" }}>Term</span>
          <span style={{ color: "#6ba39e" }}>1</span>
          <span style={{ color: "#e0e6ed" }}>nus</span>
        </span>
        <button
          onClick={handleCTA}
          className="text-sm font-bold px-4 py-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
          style={{ background: "#6ba39e", color: "#0f1117" }}
        >
          Start Free Trial
        </button>
      </nav>

      {/* ── 2. HERO WITH 3D CANVAS ── */}
      <section className="relative min-h-screen flex flex-col lg:flex-row items-center justify-center px-6 pt-24 pb-16 gap-12 max-w-6xl mx-auto">
        {/* Left */}
        <div className="flex-1 text-left z-10">
          <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm"
            style={{ background: "rgba(107,163,158,0.08)", borderColor: "rgba(107,163,158,0.25)", color: "#6ba39e" }}>
            <span className={`w-2 h-2 rounded-full transition-opacity duration-700 ${dot ? "opacity-100" : "opacity-30"}`}
              style={{ background: "#6ba39e" }} />
            Protecting freelancers from scope creep
          </div>

          <h1 className="text-5xl sm:text-6xl font-black tracking-tighter leading-none mb-6">
            Protect Your Projects
            <br />
            <span style={{ color: "#d4af37" }}>From Scope Creep</span>
          </h1>

          <p className="text-lg mb-10 leading-relaxed max-w-md" style={{ color: "#a0aec0" }}>
            Term1nus catches out-of-scope client requests the moment they arrive, generates professional change orders instantly, and makes sure every hour gets paid.
          </p>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleCTA}
              className="inline-flex items-center gap-2 px-7 py-4 text-base font-black rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ background: "#6ba39e", color: "#0f1117" }}
            >
              Start Free Trial <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigate("/contact")}
              className="inline-flex items-center gap-2 px-7 py-4 text-base font-bold rounded-xl border transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ borderColor: "rgba(212,175,55,0.4)", color: "#d4af37", background: "rgba(212,175,55,0.06)" }}
            >
              Watch Demo
            </button>
          </div>
          <p className="mt-4 text-sm" style={{ color: "#4a5568" }}>No credit card. Cancel anytime.</p>
        </div>

        {/* Right: 3D Canvas */}
        <div className="flex-1 w-full min-h-[360px] lg:min-h-[480px] rounded-2xl overflow-hidden border"
          style={{ borderColor: "rgba(107,163,158,0.15)", background: "rgba(26,29,41,0.5)" }}>
          <HeroVisual />
        </div>
      </section>

      {/* ── 3. TRUST SIGNALS ── */}
      <section className="py-16 px-6 border-y" style={{ borderColor: "rgba(255,255,255,0.05)", background: "rgba(26,29,41,0.4)" }}>
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { label: "Security Score", value: "9/10", sub: "Zero known vulnerabilities", icon: <Shield className="w-6 h-6" />, color: "#6ba39e" },
            { label: "Vulnerabilities", value: "0", sub: "In current build", icon: <Lock className="w-6 h-6" />, color: "#d4af37" },
            { label: "Status", value: "Live", sub: "Launching today", icon: <Zap className="w-6 h-6" />, color: "#6ba39e" },
          ].map((item, i) => (
            <Reveal key={i} delay={i * 120}>
              <div className="p-6 rounded-xl border text-center"
                style={{ background: "rgba(26,29,41,0.6)", borderColor: "rgba(107,163,158,0.2)" }}>
                <div className="flex justify-center mb-3" style={{ color: item.color }}>{item.icon}</div>
                <div className="text-3xl font-black mb-1" style={{ color: item.color }}>{item.value}</div>
                <div className="text-sm font-bold mb-1" style={{ color: "#e0e6ed" }}>{item.label}</div>
                <div className="text-xs" style={{ color: "#4a5568" }}>{item.sub}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── 4. PROBLEM / SOLUTION ── */}
      <section className="py-24 px-6 max-w-5xl mx-auto">
        <Reveal>
          <h2 className="text-center text-3xl sm:text-4xl font-black mb-16 tracking-tight" style={{ color: "#e0e6ed" }}>
            The Scope Creep Problem
          </h2>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Without */}
          <Reveal delay={0}>
            <div className="p-8 rounded-2xl border h-full" style={{ background: "rgba(74,85,104,0.1)", borderColor: "rgba(74,85,104,0.3)" }}>
              <h3 className="text-xl font-black mb-6 flex items-center gap-2" style={{ color: "#fc8181" }}>
                <X className="w-5 h-5" /> Without Protection
              </h3>
              <ul className="space-y-4">
                {[
                  "Client asks for 'one small thing' weekly",
                  "You do the work to avoid awkwardness",
                  "Hours disappear — no paper trail",
                  "Contract scope is forgotten",
                  "You finish the project underpaid",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm" style={{ color: "#a0aec0" }}>
                    <X className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#fc8181" }} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          {/* With */}
          <Reveal delay={150}>
            <div className="p-8 rounded-2xl border h-full" style={{ background: "rgba(107,163,158,0.06)", borderColor: "rgba(107,163,158,0.3)" }}>
              <h3 className="text-xl font-black mb-6 flex items-center gap-2" style={{ color: "#6ba39e" }}>
                <Check className="w-5 h-5" /> With Term1nus
              </h3>
              <ul className="space-y-4">
                {[
                  "Every request checked against your scope instantly",
                  "Out-of-scope flagged before you respond",
                  "Change order generated in one click",
                  "Client receives professional documentation",
                  "You get paid for every hour you work",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm" style={{ color: "#a0aec0" }}>
                    <Check className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#6ba39e" }} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── 5. PRICING ── */}
      <section className="py-24 px-6 border-y" style={{ borderColor: "rgba(255,255,255,0.05)", background: "rgba(26,29,41,0.3)" }}>
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <p className="text-center text-sm font-bold uppercase tracking-widest mb-3" style={{ color: "#6ba39e" }}>Pricing</p>
            <h2 className="text-center text-3xl sm:text-4xl font-black mb-16 tracking-tight" style={{ color: "#e0e6ed" }}>
              One recovered change order pays for a year
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Pawn",
                price: "$29",
                period: "/mo",
                desc: "For solo freelancers just getting started",
                features: ["5 active projects", "50 AI classifications/mo", "Change order generator", "Scope snapshots", "Email support"],
                cta: "Start Free Trial",
                featured: false,
              },
              {
                name: "Knight",
                price: "$79",
                period: "/mo",
                desc: "For freelancers serious about protecting their income",
                features: ["Unlimited projects", "500 AI classifications/mo", "Diplomat email drafts", "Screenshot capture", "Priority support", "Audit log"],
                cta: "Start Free Trial",
                featured: true,
              },
              {
                name: "Queen",
                price: "Custom",
                period: "",
                desc: "For agencies and teams with high volume",
                features: ["Everything in Knight", "Unlimited AI usage", "Team seats", "Custom integrations", "Dedicated onboarding", "SLA guarantee"],
                cta: "Contact Sales",
                featured: false,
              },
            ].map((tier, i) => (
              <Reveal key={i} delay={i * 120}>
                <div
                  onClick={() => setSelectedTier(tier.name.toLowerCase())}
                  className="relative p-8 rounded-2xl border cursor-pointer transition-all duration-300 h-full flex flex-col"
                  style={{
                    background: tier.featured ? "rgba(107,163,158,0.1)" : "rgba(26,29,41,0.6)",
                    borderColor: tier.featured ? "#6ba39e" : "rgba(74,85,104,0.4)",
                    transform: tier.featured ? "scale(1.03)" : "scale(1)",
                  }}
                >
                  {tier.featured && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-black uppercase tracking-wider"
                      style={{ background: "#d4af37", color: "#0f1117" }}>
                      Most Popular
                    </div>
                  )}
                  <div className="mb-6">
                    <h3 className="text-xl font-black mb-1" style={{ color: tier.featured ? "#6ba39e" : "#e0e6ed" }}>{tier.name}</h3>
                    <div className="flex items-end gap-1 mb-2">
                      <span className="text-4xl font-black" style={{ color: tier.featured ? "#d4af37" : "#e0e6ed" }}>{tier.price}</span>
                      <span className="text-sm mb-1" style={{ color: "#4a5568" }}>{tier.period}</span>
                    </div>
                    <p className="text-sm" style={{ color: "#a0aec0" }}>{tier.desc}</p>
                  </div>
                  <ul className="space-y-3 mb-8 flex-1">
                    {tier.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-2 text-sm" style={{ color: "#a0aec0" }}>
                        <Check className="w-4 h-4 shrink-0" style={{ color: "#6ba39e" }} />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={(e) => { e.stopPropagation(); tier.cta === "Contact Sales" ? navigate("/contact") : handleCTA(); }}
                    className="w-full py-3 rounded-xl font-bold text-sm transition-all duration-200 hover:scale-105 active:scale-95"
                    style={tier.featured
                      ? { background: "#6ba39e", color: "#0f1117" }
                      : { background: "rgba(107,163,158,0.1)", color: "#6ba39e", border: "1px solid rgba(107,163,158,0.3)" }}
                  >
                    {tier.cta}
                  </button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. FEATURES GRID ── */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <p className="text-center text-sm font-bold uppercase tracking-widest mb-3" style={{ color: "#6ba39e" }}>What You Get</p>
            <h2 className="text-center text-3xl sm:text-4xl font-black mb-16 tracking-tight" style={{ color: "#e0e6ed" }}>
              Everything between you and unpaid work
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: <FileText className="w-5 h-5" />, title: "Scope Snapshots", desc: "Lock your contract scope into a signed, timestamped snapshot clients can't dispute later." },
              { icon: <Eye className="w-5 h-5" />, title: "Change Approval", desc: "Every out-of-scope request generates a professional change order in one click." },
              { icon: <Shield className="w-5 h-5" />, title: "Security First", desc: "HMAC-signed scope integrity, single-use signing tokens, and full audit trail protection." },
              { icon: <Clock className="w-5 h-5" />, title: "Audit Log", desc: "Every request, flag, and approval logged and timestamped for your legal protection." },
              { icon: <Zap className="w-5 h-5" />, title: "Fast Setup", desc: "Paste your contract and go live in under 5 minutes. No complicated onboarding." },
              { icon: <Lock className="w-5 h-5" />, title: "No Lock-in", desc: "Export your data anytime. Your records belong to you, not us." },
            ].map((feat, i) => (
              <Reveal key={i} delay={i * 70}>
                <div className="p-6 rounded-xl border transition-all duration-300 h-full"
                  style={{ background: "rgba(26,29,41,0.6)", borderColor: "rgba(74,85,104,0.3)" }}>
                  <div className="p-2 rounded-lg w-fit mb-4" style={{ background: "rgba(107,163,158,0.1)", color: "#6ba39e" }}>{feat.icon}</div>
                  <h3 className="font-bold mb-2" style={{ color: "#e0e6ed" }}>{feat.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "#a0aec0" }}>{feat.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. CTA SECTION ── */}
      <section className="py-24 px-6 text-center relative overflow-hidden border-t" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full blur-[130px] pointer-events-none"
          style={{ background: "rgba(107,163,158,0.08)" }} />
        <Reveal>
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight mb-4 leading-tight" style={{ color: "#e0e6ed" }}>
              Stop Losing Money to<br />
              <span style={{ color: "#d4af37" }}>Scope Creep</span>
            </h2>
            <p className="text-lg mb-3" style={{ color: "#a0aec0" }}>
              Built with zero-trust security. Launching today.
            </p>
            <p className="text-sm mb-10" style={{ color: "#4a5568" }}>
              No inflated stats. No invented recovery stories. One recovered change order covers a year of Knight.
            </p>
            <button
              onClick={handleCTA}
              className="group inline-flex items-center gap-3 px-10 py-5 text-xl font-black rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ background: "#6ba39e", color: "#0f1117" }}
            >
              Start Free Trial
              <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform duration-200" />
            </button>
            <p className="mt-4 text-sm" style={{ color: "#4a5568" }}>No credit card. Full features. Cancel anytime.</p>
          </div>
        </Reveal>
      </section>

      {/* ── 8. FOOTER ── */}
      <footer className="border-t py-8 px-6" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm font-black tracking-tighter">
            <span style={{ color: "#e0e6ed" }}>Term</span>
            <span style={{ color: "#6ba39e" }}>1</span>
            <span style={{ color: "#e0e6ed" }}>nus</span>
          </span>
          <div className="flex items-center gap-6 text-sm" style={{ color: "#4a5568" }}>
            <a href="/about" className="hover:text-gray-400 transition-colors">About</a>
            <a href="/contact" className="hover:text-gray-400 transition-colors">Contact</a>
            <a href="/privacy" className="hover:text-gray-400 transition-colors">Privacy</a>
            <a href="/terms" className="hover:text-gray-400 transition-colors">Terms</a>
          </div>
          <p className="text-xs" style={{ color: "#4a5568" }}>© 2026 Term1nus</p>
        </div>
      </footer>
    </div>
  );
}