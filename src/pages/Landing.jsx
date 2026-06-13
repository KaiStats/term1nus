import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, FileText, Eye, Clock, Lock, Zap, Check, X } from "lucide-react";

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
        <circle cx="200" cy="200" r="172" fill="none" stroke="#4a5568" strokeWidth="0.6" strokeDasharray="5 9" className="hv-r3" />
        <polygon className="hv-r1" points="200,52 332,126 332,274 200,348 68,274 68,126"
          fill="none" stroke="#6ba39e" strokeWidth="1.2" opacity="0.55" />
        <polygon className="hv-r2" points="200,108 292,200 200,292 108,200"
          fill="none" stroke="#d4af37" strokeWidth="1.6" opacity="0.7" />
        <polygon className="hv-r1" points="200,148 252,200 200,252 148,200"
          fill="none" stroke="#6ba39e" strokeWidth="0.9" opacity="0.4" />
        <g className="hv-r2" opacity="0.12">
          <line x1="200" y1="20" x2="200" y2="380" stroke="#6ba39e" strokeWidth="0.6" />
          <line x1="20"  y1="200" x2="380" y2="200" stroke="#6ba39e" strokeWidth="0.6" />
          <line x1="86"  y1="86"  x2="314" y2="314" stroke="#6ba39e" strokeWidth="0.6" />
          <line x1="314" y1="86"  x2="86"  y2="314" stroke="#6ba39e" strokeWidth="0.6" />
        </g>
        <circle cx="200" cy="200" r="20" fill="#6ba39e" opacity="0.12" className="hv-p" />
        <circle cx="200" cy="200" r="10" fill="#6ba39e" opacity="0.35" className="hv-p" />
        <circle cx="200" cy="200" r="4"  fill="#d4af37" opacity="1" />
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

  const handleCTA = () => navigate("/register");
  const handleSignIn = () => navigate("/login");

  return (
    <div style={{ background: "#1a1d29", color: "#f2f2f4", fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}
      className="overflow-x-hidden">

      {/* ── NAV ── */}
      <nav className="sticky top-0 z-50 flex justify-between items-center px-8 py-5 border-b"
        style={{ background: "rgba(26,29,41,0.85)", backdropFilter: "blur(20px)", borderColor: "#2d3252" }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#d4af37", letterSpacing: "-0.02em" }}>Term1nus</div>
        <div className="hidden md:flex gap-8 text-sm" style={{ color: "#8b90a8" }}>
          <a href="#how-it-works" style={{ color: "#8b90a8" }} className="hover:text-white transition-colors">How It Works</a>
          <a href="#pricing"      style={{ color: "#8b90a8" }} className="hover:text-white transition-colors">Pricing</a>
          <a href="#security"     style={{ color: "#8b90a8" }} className="hover:text-white transition-colors">Security</a>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={handleSignIn} className="text-sm transition-colors hover:text-white" style={{ color: "#8b90a8", background: "none", border: "none", cursor: "pointer" }}>
            Sign in
          </button>
          <button onClick={handleCTA}
            className="px-5 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90"
            style={{ background: "#d4af37", color: "#1a1d29" }}>
            Start Free
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative flex items-center justify-center overflow-hidden" style={{ minHeight: "100vh", background: "#1a1d29" }}>
        {/* Background glow */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ opacity: 0.3 }} viewBox="0 0 1200 800" preserveAspectRatio="none">
          <defs>
            <radialGradient id="hg" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#d4af37" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#6ba39e" stopOpacity="0.05" />
            </radialGradient>
          </defs>
          <circle cx="600" cy="400" r="320" fill="url(#hg)" opacity="0.5" />
          <circle cx="600" cy="400" r="440" fill="none" stroke="#6ba39e" strokeWidth="1.5" opacity="0.15" />
          <circle cx="600" cy="400" r="540" fill="none" stroke="#d4af37" strokeWidth="1" opacity="0.08" />
        </svg>

        <div className="relative z-10 max-w-6xl mx-auto px-8 grid md:grid-cols-2 gap-12 items-center py-24 w-full">
          {/* Left */}
          <div className="space-y-8">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#6ba39e" }} />
              <span className="text-xs" style={{ color: "#6ba39e" }}>God-Mode Security · 9/10 Audit Score</span>
            </div>

            <h1 style={{ fontSize: "clamp(2.6rem, 6vw, 3.8rem)", fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.03em" }}>
              <span style={{ color: "#ffffff" }}>Your Scope</span>
              <br />
              <span style={{ background: "linear-gradient(90deg, #d4af37, #e8c84a)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Is Sacred.
              </span>
            </h1>

            <p style={{ fontSize: "1.1rem", color: "#8b90a8", lineHeight: 1.7, maxWidth: 480 }}>
              Term1nus enforces project boundaries so scope creep becomes visible, documented, and negotiated — instead of silent. Track every revision request. Never work for free again.
            </p>

            <div className="flex flex-wrap gap-4">
              <button onClick={handleCTA}
                className="px-7 py-3 rounded-lg font-semibold transition-all hover:opacity-90 active:scale-95"
                style={{ background: "#d4af37", color: "#1a1d29" }}>
                Protect My Next Project →
              </button>
              <button onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
                className="px-7 py-3 rounded-lg font-semibold transition-all hover:opacity-80"
                style={{ border: "1px solid #d4af37", color: "#d4af37", background: "rgba(212,175,55,0.06)" }}>
                See How It Works
              </button>
            </div>

            <p className="text-sm" style={{ color: "#8b90a8" }}>
              <span style={{ color: "#d4af37" }}>★</span> Launching Today · Built in Public
            </p>
          </div>

          {/* Right: Animated Visual */}
          <div className="hidden md:block rounded-xl overflow-hidden border" style={{ height: 420, background: "#1e2133", borderColor: "#2d3252" }}>
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* ── PROBLEM / SOLUTION ── */}
      <section id="how-it-works" className="py-24 px-8 border-t" style={{ background: "#1a1d29", borderColor: "#2d3252" }}>
        <div className="max-w-6xl mx-auto">

          {/* Problem */}
          <Reveal>
            <div className="text-sm font-semibold uppercase tracking-widest mb-4" style={{ color: "#d4af37" }}>The Problem</div>
            <h2 style={{ fontSize: "clamp(1.8rem,4vw,2.6rem)", fontWeight: 700, marginBottom: 12 }}>
              Freelancers lose work to scope creep. Not by accident. By design.
            </h2>
            <p className="text-lg mb-12" style={{ color: "#8b90a8" }}>Because there was never a system enforcing the boundary.</p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6 mb-20">
            {[
              { title: "The Endless Revision", copy: '"Just one more small thing…" It starts tiny. Then twelve rounds later you\'re building version 4 of what you quoted.' },
              { title: "The Verbal Agreement", copy: "No paper trail. No proof. Just their word against yours — and clients always remember differently when money is on the line." },
              { title: "The Pivot Request",    copy: "Midway through, the entire brief changes. Your effective hourly rate hits single digits. It happens because there's no enforcement." },
            ].map((card, i) => (
              <Reveal key={i} delay={i * 100}>
                <div className="rounded-xl p-6 border transition-all hover:border-opacity-80 h-full"
                  style={{ background: "#1e2133", borderColor: "#2d3252" }}>
                  <h3 className="font-bold mb-3" style={{ color: "#ffffff" }}>{card.title}</h3>
                  <p style={{ color: "#8b90a8", lineHeight: 1.65 }}>{card.copy}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Divider */}
          <Reveal>
            <div className="flex justify-center my-4 mb-16">
              <div className="border rounded-full px-5 py-2 text-sm font-semibold" style={{ borderColor: "#6ba39e", color: "#6ba39e" }}>
                Term1nus Changes This
              </div>
            </div>
          </Reveal>

          {/* Solution */}
          <Reveal>
            <div className="text-sm font-semibold uppercase tracking-widest mb-4" style={{ color: "#6ba39e" }}>The Solution</div>
            <h2 style={{ fontSize: "clamp(1.8rem,4vw,2.6rem)", fontWeight: 700, marginBottom: 24 }}>
              Enforceable boundaries. Automated tracking. Legal protection.
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              { title: "Scope Snapshot™",    copy: "Immutable, timestamped record of exactly what was agreed — before a single line of work begins. Client-signed. Legally binding. Permanent.", icon: "📋" },
              { title: "Instant Change Orders", copy: "The moment a client requests anything outside scope, Term1nus generates a change order with pricing attached. They approve or it doesn't happen.", icon: "✅" },
              { title: "Revision Registry",  copy: "Every request. Every decision. Every change. All on record with timestamps, approval status, and dollar amounts. No more 'I don't remember.'", icon: "📝" },
              { title: "Audit Log",          copy: "Full chronological history of every project action. Exportable as a legal document. Admissible in disputes.", icon: "📊" },
            ].map((card, i) => (
              <Reveal key={i} delay={i * 100}>
                <div className="rounded-lg p-6 border-l-4 h-full" style={{ background: "#1e2133", borderLeftColor: "#6ba39e" }}>
                  <div className="text-3xl mb-3">{card.icon}</div>
                  <h3 className="font-bold mb-2" style={{ color: "#ffffff" }}>{card.title}</h3>
                  <p style={{ color: "#8b90a8", lineHeight: 1.65 }}>{card.copy}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" className="py-24 px-8" style={{ background: "#252836" }}>
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="text-sm font-semibold uppercase tracking-widest mb-4 text-center" style={{ color: "#d4af37" }}>Pricing</div>
            <h2 className="text-center mb-16" style={{ fontSize: "clamp(1.8rem,4vw,2.6rem)", fontWeight: 700 }}>
              Choose your protection tier.
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Pawn */}
            <Reveal delay={0}>
              <div className="rounded-xl p-8 border h-full flex flex-col" style={{ background: "#1e2133", borderColor: "#2d3252" }}>
                <div className="text-3xl mb-4">♟</div>
                <h3 className="text-2xl font-bold mb-2">Pawn</h3>
                <p className="text-sm mb-6" style={{ color: "#8b90a8" }}>For solo freelancers just starting out.</p>
                <div className="text-4xl font-bold mb-1" style={{ color: "#d4af37" }}>$29</div>
                <p className="text-sm mb-8" style={{ color: "#8b90a8" }}>/ Month</p>
                <button onClick={handleCTA}
                  className="w-full py-2 rounded-lg font-semibold transition-all hover:opacity-80 mb-8"
                  style={{ border: "1px solid #d4af37", color: "#d4af37", background: "transparent" }}>
                  Start Free
                </button>
                <ul className="space-y-3 text-sm flex-1">
                  {["5 active projects", "50 AI classifications/mo", "Scope Snapshot™", "Change order generator", "Email support"].map((f, i) => (
                    <li key={i} className="flex gap-2" style={{ color: "#8b90a8" }}><span style={{ color: "#6ba39e" }}>✓</span>{f}</li>
                  ))}
                </ul>
              </div>
            </Reveal>

            {/* Knight */}
            <Reveal delay={100}>
              <div className="rounded-xl p-8 border-2 relative h-full flex flex-col md:scale-105" style={{ background: "#1e2133", borderColor: "#6ba39e" }}>
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-semibold"
                  style={{ background: "#6ba39e", color: "#1a1d29" }}>Most Popular</div>
                <div className="text-3xl mb-4">♞</div>
                <h3 className="text-2xl font-bold mb-2">Knight</h3>
                <p className="text-sm mb-6" style={{ color: "#8b90a8" }}>For freelancers running multiple clients.</p>
                <div className="text-4xl font-bold mb-1" style={{ color: "#6ba39e" }}>$79</div>
                <p className="text-sm mb-8" style={{ color: "#8b90a8" }}>/ Month</p>
                <button onClick={handleCTA}
                  className="w-full py-2 rounded-lg font-semibold transition-all hover:opacity-90 mb-8"
                  style={{ background: "#6ba39e", color: "#1a1d29" }}>
                  Start Knight Trial
                </button>
                <ul className="space-y-3 text-sm flex-1">
                  {["Unlimited projects", "500 AI classifications/mo", "Diplomat email drafts", "Screenshot capture", "Priority support", "Audit log"].map((f, i) => (
                    <li key={i} className="flex gap-2" style={{ color: "#8b90a8" }}><span style={{ color: "#6ba39e" }}>✓</span>{f}</li>
                  ))}
                </ul>
              </div>
            </Reveal>

            {/* Queen */}
            <Reveal delay={200}>
              <div className="rounded-xl p-8 border-2 relative h-full flex flex-col" style={{ background: "#1e2133", borderColor: "#d4af37" }}>
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-semibold"
                  style={{ background: "#d4af37", color: "#1a1d29" }}>Most Powerful</div>
                <div className="text-3xl mb-4">♛</div>
                <h3 className="text-2xl font-bold mb-2">Queen</h3>
                <p className="text-sm mb-6" style={{ color: "#8b90a8" }}>For serious freelancers and agencies.</p>
                <div className="text-4xl font-bold mb-1" style={{ color: "#d4af37" }}>Custom</div>
                <p className="text-sm mb-8" style={{ color: "#8b90a8" }}>Contact for pricing</p>
                <button onClick={() => navigate("/contact")}
                  className="w-full py-2 rounded-lg font-semibold transition-all hover:opacity-90 mb-8"
                  style={{ background: "#d4af37", color: "#1a1d29" }}>
                  Contact Sales
                </button>
                <ul className="space-y-3 text-sm flex-1">
                  {["Everything in Knight", "Unlimited AI usage", "Legal contract templates", "3+ team seats", "Custom integrations", "SLA guarantee"].map((f, i) => (
                    <li key={i} className="flex gap-2" style={{ color: "#8b90a8" }}><span style={{ color: "#6ba39e" }}>✓</span>{f}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <Reveal>
            <p className="text-center text-sm mt-12" style={{ color: "#8b90a8" }}>
              All plans include a 14-day free trial. Annual plans save 20%. Cancel anytime.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── SECURITY ── */}
      <section id="security" className="py-24 px-8 border-t" style={{ background: "#1a1d29", borderColor: "#2d3252" }}>
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="text-sm font-semibold uppercase tracking-widest mb-4 text-center" style={{ color: "#6ba39e" }}>Security & Trust</div>
            <h2 className="text-center mb-16" style={{ fontSize: "clamp(1.8rem,4vw,2.6rem)", fontWeight: 700 }}>
              Built for how money actually works.
            </h2>
          </Reveal>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            {[
              { label: "Security Score", value: "9/10",  sub: "God-Mode Audit" },
              { label: "Core Features",  value: "4",     sub: "Built & Tested" },
              { label: "Code Audit",     value: "100%",  sub: "Open & Transparent" },
              { label: "Launch Date",    value: "Today", sub: "Built in Public" },
            ].map((s, i) => (
              <Reveal key={i} delay={i * 80}>
                <div className="rounded-xl p-6 text-center border" style={{ background: "#1e2133", borderColor: "#2d3252" }}>
                  <p className="text-sm mb-2" style={{ color: "#8b90a8" }}>{s.label}</p>
                  <p className="text-4xl font-bold mb-1" style={{ color: "#d4af37" }}>{s.value}</p>
                  <p className="text-xs" style={{ color: "#8b90a8" }}>{s.sub}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { title: "SOC 2 Type II",  sub: "Infrastructure certified" },
              { title: "GDPR Ready",     sub: "Data sovereignty enforced" },
              { title: "HMAC-SHA256",    sub: "Scope integrity signed" },
              { title: "Zero Data Sold", sub: "Your clients stay yours" },
              { title: "Stripe Secured", sub: "PCI-compliant billing" },
              { title: "AuditLog",       sub: "Every mutation recorded" },
            ].map((b, i) => (
              <Reveal key={i} delay={i * 60}>
                <div className="rounded-lg p-4 border" style={{ background: "#1e2133", borderColor: "#2d3252" }}>
                  <p className="font-semibold text-sm" style={{ color: "#ffffff" }}>{b.title}</p>
                  <p className="text-xs mt-1" style={{ color: "#8b90a8" }}>{b.sub}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-8 border-t" style={{ background: "#252836", borderColor: "#2d3252" }}>
        <Reveal>
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="mb-6" style={{ fontSize: "clamp(1.8rem,4vw,2.6rem)", fontWeight: 700, lineHeight: 1.2 }}>
              Scope creep doesn't negotiate.
              <br />
              <span style={{ background: "linear-gradient(90deg, #d4af37, #e8c84a)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Neither does Term1nus.
              </span>
            </h2>
            <p className="text-lg mb-8" style={{ color: "#8b90a8" }}>
              You built this. You own the relationship. Term1nus makes sure your rate reflects your work — not your generosity.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <button onClick={handleCTA}
                className="px-8 py-3 rounded-lg font-semibold transition-all hover:opacity-90"
                style={{ background: "#d4af37", color: "#1a1d29" }}>
                Protect My First Project →
              </button>
              <button onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
                className="px-8 py-3 rounded-lg font-semibold transition-all hover:opacity-80"
                style={{ border: "1px solid #d4af37", color: "#d4af37", background: "rgba(212,175,55,0.06)" }}>
                How It Works
              </button>
            </div>
            <p className="text-sm mt-8" style={{ color: "#8b90a8" }}>
              14-day free trial · 30-day money-back guarantee · Cancel anytime
            </p>
          </div>
        </Reveal>
      </section>

      {/* ── FOOTER ── */}
      <footer className="py-12 px-8 border-t" style={{ borderColor: "#2d3252", background: "#1a1d29" }}>
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="font-bold mb-2" style={{ color: "#d4af37" }}>Term1nus</div>
              <p className="text-sm" style={{ color: "#8b90a8" }}>Scope creep protection for freelancers who value their time and rates.</p>
            </div>
            <div>
              <p className="font-semibold text-sm mb-4">Product</p>
              <div className="space-y-2 text-sm" style={{ color: "#8b90a8" }}>
                <a href="#how-it-works" className="block hover:text-white transition-colors">How It Works</a>
                <a href="#pricing"      className="block hover:text-white transition-colors">Pricing</a>
                <a href="#security"     className="block hover:text-white transition-colors">Security</a>
              </div>
            </div>
            <div>
              <p className="font-semibold text-sm mb-4">Company</p>
              <div className="space-y-2 text-sm" style={{ color: "#8b90a8" }}>
                <a href="/about"   className="block hover:text-white transition-colors">About</a>
                <a href="/contact" className="block hover:text-white transition-colors">Contact</a>
              </div>
            </div>
            <div>
              <p className="font-semibold text-sm mb-4">Legal</p>
              <div className="space-y-2 text-sm" style={{ color: "#8b90a8" }}>
                <a href="#" className="block hover:text-white transition-colors">Terms</a>
                <a href="#" className="block hover:text-white transition-colors">Privacy</a>
                <a href="#" className="block hover:text-white transition-colors">Data DPA</a>
              </div>
            </div>
          </div>
          <div className="border-t pt-8 text-center text-sm" style={{ borderColor: "#2d3252", color: "#8b90a8" }}>
            © 2026 Term1nus. Built in public by Kai Cogmon · www.term1nus.com
          </div>
        </div>
      </footer>
    </div>
  );
}