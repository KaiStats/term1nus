import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

// ─── Scroll Reveal ────────────────────────────────────────────────────────────
function useScrollReveal(threshold = 0.1) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, visible];
}

function Reveal({ children, className = "", delay = 0 }) {
  const [ref, visible] = useScrollReveal();
  return (
    <div ref={ref}
      className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

// ─── Hexagon SVG Logo ─────────────────────────────────────────────────────────
function HexLogo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" stroke="#d4af37" strokeWidth="1.5" fill="rgba(212,175,55,0.08)" />
      <polygon points="16,7 24,12 24,22 16,27 8,22 8,12" stroke="#d4af37" strokeWidth="0.8" fill="none" opacity="0.5" />
    </svg>
  );
}

// ─── Hero Geometric SVG ───────────────────────────────────────────────────────
function HeroGeometric() {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
      <style>{`
        @keyframes geo-spin-cw  { from{transform:rotate(0deg)}   to{transform:rotate(360deg)} }
        @keyframes geo-spin-ccw { from{transform:rotate(0deg)}   to{transform:rotate(-360deg)} }
        @keyframes geo-pulse    { 0%,100%{opacity:.35} 50%{opacity:.9} }
        @keyframes geo-drift    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        .geo-r1 { animation: geo-spin-cw  18s linear infinite; transform-origin:50% 50%; }
        .geo-r2 { animation: geo-spin-ccw 12s linear infinite; transform-origin:50% 50%; }
        .geo-r3 { animation: geo-spin-cw  28s linear infinite; transform-origin:50% 50%; }
        .geo-p  { animation: geo-pulse 4s ease-in-out infinite; }
        .geo-d  { animation: geo-drift 6s ease-in-out infinite; }
      `}</style>
      <svg viewBox="0 0 420 420" style={{ width: "100%", maxWidth: 420, height: "auto" }} xmlns="http://www.w3.org/2000/svg">
        {/* Outer ring */}
        <circle cx="210" cy="210" r="185" fill="none" stroke="#2d3252" strokeWidth="1" strokeDasharray="4 8" className="geo-r3" />
        {/* Hex frame */}
        <polygon className="geo-r1" points="210,55 340,130 340,280 210,355 80,280 80,130"
          fill="none" stroke="#6ba39e" strokeWidth="1.2" opacity="0.5" />
        {/* Rotated square */}
        <polygon className="geo-r2" points="210,110 305,210 210,310 115,210"
          fill="none" stroke="#d4af37" strokeWidth="1.8" opacity="0.75" />
        {/* Inner hex */}
        <polygon className="geo-r1" points="210,155 262,210 210,265 158,210"
          fill="none" stroke="#6ba39e" strokeWidth="1" opacity="0.45" />
        {/* Grid lines */}
        <g className="geo-r2" opacity="0.1">
          <line x1="210" y1="20" x2="210" y2="400" stroke="#6ba39e" strokeWidth="0.6" />
          <line x1="20"  y1="210" x2="400" y2="210" stroke="#6ba39e" strokeWidth="0.6" />
          <line x1="80"  y1="80"  x2="340" y2="340" stroke="#6ba39e" strokeWidth="0.6" />
          <line x1="340" y1="80"  x2="80"  y2="340" stroke="#6ba39e" strokeWidth="0.6" />
        </g>
        {/* Center glow */}
        <circle cx="210" cy="210" r="22" fill="#6ba39e" opacity="0.1" className="geo-p" />
        <circle cx="210" cy="210" r="11" fill="#6ba39e" opacity="0.3" className="geo-p" />
        <circle cx="210" cy="210" r="5"  fill="#d4af37" opacity="1" />
        {/* Orbit dots */}
        <circle className="geo-r1" cx="210" cy="55"  r="5.5" fill="#d4af37" opacity="0.95" />
        <circle className="geo-r2" cx="210" cy="120" r="4"   fill="#6ba39e" opacity="0.9" />
        <circle className="geo-r3" cx="390" cy="210" r="3"   fill="#6ba39e" opacity="0.6" />
        <circle className="geo-r2" cx="30"  cy="210" r="3"   fill="#d4af37" opacity="0.5" />
        {/* Dot grid (static) */}
        {[0,1,2,3,4,5,6].map(row => [0,1,2,3,4,5,6].map(col => {
          const x = 30 + col * 60, y = 30 + row * 60;
          const dist = Math.sqrt((x-210)**2 + (y-210)**2);
          if (dist > 210) return null;
          return <circle key={`${row}-${col}`} cx={x} cy={y} r="1.2" fill="#2d3252" opacity="0.8" />;
        }))}
      </svg>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Landing() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [billingAnnual, setBillingAnnual] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (path) => navigate(path);
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const S = {
    bg: "#1a1d29",
    surface: "#1e2133",
    border: "#2d3252",
    gold: "#d4af37",
    sage: "#6ba39e",
    text: "#f2f2f4",
    sub: "#8b90a8",
  };

  return (
    <div style={{ background: S.bg, color: S.text, fontFamily: 'Inter, "Space Grotesk", -apple-system, sans-serif', overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap');

        @keyframes pieceFloat {
          0%,100% { transform: translateY(0) rotate(0deg); }
          50%      { transform: translateY(-6px) rotate(2deg); }
        }
        @keyframes queenGlow {
          0%,100% { text-shadow: 0 0 8px rgba(212,175,55,0.4); }
          50%      { text-shadow: 0 0 22px rgba(212,175,55,0.9), 0 0 40px rgba(212,175,55,0.3); }
        }
        .piece-hover:hover .piece-icon { animation: pieceFloat 1.2s ease-in-out infinite; }
        .piece-queen:hover .piece-icon  { animation: pieceFloat 1.2s ease-in-out infinite, queenGlow 1.2s ease-in-out infinite; }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(24px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes hexPulse {
          0%,100% { opacity:.2; }
          50%      { opacity:.55; }
        }
        .gold-shimmer {
          background: linear-gradient(90deg, #d4af37 0%, #f0d060 40%, #d4af37 60%, #b8922a 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 5s linear infinite;
        }
        .fade-up-1 { animation: fadeUp .7s ease both; }
        .fade-up-2 { animation: fadeUp .7s ease .15s both; }
        .fade-up-3 { animation: fadeUp .7s ease .3s both; }
        .fade-up-4 { animation: fadeUp .7s ease .45s both; }
        .hex-pulse  { animation: hexPulse 4s ease-in-out infinite; }
        .card-lift  { transition: transform .2s ease, box-shadow .2s ease; }
        .card-lift:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,.4); }
        .problem-card:hover { border-color: rgba(212,175,55,.3) !important; }
        .solution-card:hover { border-left-color: #6ba39e !important; box-shadow: -3px 0 16px rgba(107,163,158,.15); }
      `}</style>

      {/* ── NAV ────────────────────────────────────────────────────────────── */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 100,
        background: scrolled ? "rgba(26,29,41,0.96)" : "rgba(26,29,41,0.7)",
        backdropFilter: "blur(20px)",
        borderBottom: `1px solid ${scrolled ? S.border : "transparent"}`,
        transition: "all .3s ease",
        padding: "0 2rem",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 64,
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <HexLogo size={30} />
          <span style={{ fontFamily: '"Space Grotesk", Inter, sans-serif', fontWeight: 700, fontSize: 20, color: S.text, letterSpacing: "-0.03em" }}>
            Term<span style={{ color: S.gold }}>1</span>nus
          </span>
        </div>

        {/* Center links */}
        <div style={{ display: "flex", gap: "2rem", fontSize: 14, color: S.sub }} className="hidden md:flex">
          {[["How It Works","how-it-works"],["Pricing","pricing"],["FAQ","faq"],["Security","security"]].map(([label,id]) => (
            <button key={id} onClick={() => scrollTo(id)}
              style={{ background: "none", border: "none", color: S.sub, cursor: "pointer", fontSize: 14, transition: "color .2s" }}
              onMouseEnter={e => e.target.style.color = S.text}
              onMouseLeave={e => e.target.style.color = S.sub}>
              {label}
            </button>
          ))}
        </div>

        {/* Right CTA */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={() => go("/login")} style={{ background: "none", border: "none", color: S.sub, cursor: "pointer", fontSize: 14, transition: "color .2s" }}
            onMouseEnter={e => e.target.style.color = S.text}
            onMouseLeave={e => e.target.style.color = S.sub}>
            Sign in
          </button>
          <button onClick={() => go("/register")}
            style={{ background: S.gold, color: S.bg, border: "none", borderRadius: 8, padding: "8px 18px", fontWeight: 700, fontSize: 14, cursor: "pointer", transition: "opacity .2s" }}
            onMouseEnter={e => e.target.style.opacity = ".88"}
            onMouseLeave={e => e.target.style.opacity = "1"}>
            Start Free
          </button>
        </div>
      </nav>

      {/* ── HERO ───────────────────────────────────────────────────────────── */}
      <section style={{ minHeight: "100dvh", background: S.bg, position: "relative", overflow: "hidden", display: "flex", alignItems: "center" }}>
        {/* Hex ring background */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.25 }} viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="heroGlow" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#d4af37" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#6ba39e" stopOpacity="0.02" />
            </radialGradient>
          </defs>
          <circle cx="600" cy="400" r="300" fill="url(#heroGlow)" />
          <circle cx="600" cy="400" r="420" fill="none" stroke="#6ba39e" strokeWidth="1.5" className="hex-pulse" />
          <circle cx="600" cy="400" r="540" fill="none" stroke="#d4af37" strokeWidth="1"   className="hex-pulse" style={{ animationDelay: "2s" }} />
          <circle cx="600" cy="400" r="650" fill="none" stroke="#6ba39e" strokeWidth="0.6" className="hex-pulse" style={{ animationDelay: "1s" }} />
          {/* dot grid */}
          {Array.from({ length: 20 }, (_, row) => Array.from({ length: 32 }, (_, col) => (
            <circle key={`${row}-${col}`} cx={col * 40} cy={row * 45} r="1" fill="#2d3252" opacity="0.6" />
          )))}
        </svg>

        <div style={{ position: "relative", zIndex: 1, maxWidth: 1200, margin: "0 auto", padding: "6rem 2rem 4rem", width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3rem", alignItems: "center" }}
          className="grid-cols-1 md:grid-cols-2">
          {/* Left */}
          <div>
            {/* Badge */}
            <div className="fade-up-1" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: S.sage, display: "inline-block", animation: "hexPulse 2s ease-in-out infinite" }} />
              <span style={{ fontSize: 12, color: S.sage, fontWeight: 600 }}>Self-Assessed Security · 9/10 Internal Audit</span>
            </div>

            {/* H1 */}
            <h1 className="fade-up-2" style={{ fontFamily: '"Space Grotesk", Inter, sans-serif', fontSize: "clamp(2.8rem,6vw,4rem)", fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.04em", marginBottom: 20 }}>
              <span style={{ color: S.text, display: "block" }}>Your Scope</span>
              <span className="gold-shimmer" style={{ display: "block" }}>Is Sacred.</span>
            </h1>

            {/* Subhead */}
            <p className="fade-up-3" style={{ fontSize: "1.1rem", color: S.sub, lineHeight: 1.75, maxWidth: 490, marginBottom: 32 }}>
              Term1nus enforces project boundaries so scope creep becomes visible, documented, and negotiated — instead of silent. Deploy contracts with legal force. Track every revision request.
            </p>

            {/* CTAs */}
            <div className="fade-up-4" style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 32 }}>
              <button onClick={() => go("/register")}
                style={{ background: S.gold, color: S.bg, border: "none", borderRadius: 10, padding: "14px 28px", fontWeight: 700, fontSize: 15, cursor: "pointer", transition: "opacity .2s" }}
                onMouseEnter={e => e.target.style.opacity = ".88"}
                onMouseLeave={e => e.target.style.opacity = "1"}>
                Protect My Next Project →
              </button>
              <button onClick={() => scrollTo("how-it-works")}
                style={{ background: "rgba(212,175,55,0.07)", color: S.gold, border: `1px solid rgba(212,175,55,0.4)`, borderRadius: 10, padding: "14px 28px", fontWeight: 700, fontSize: 15, cursor: "pointer", transition: "opacity .2s" }}
                onMouseEnter={e => e.target.style.opacity = ".75"}
                onMouseLeave={e => e.target.style.opacity = "1"}>
                See How It Works
              </button>
            </div>

            {/* Launch strip */}
            <div className="fade-up-4" style={{ display: "flex", flexWrap: "wrap", gap: "1rem", fontSize: 12, color: S.sub }}>
              {["Launching Today", "Built in Public", "Self-Assessed Security"].map((item, i) => (
                <span key={i} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ color: S.gold }}>★</span> {item}
                </span>
              ))}
            </div>
          </div>

          {/* Right: Geometric */}
          <div style={{ height: 440, borderRadius: 16, overflow: "hidden", border: `1px solid ${S.border}`, background: S.surface }} className="hidden md:block">
            <HeroGeometric />
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ───────────────────────────────────────────────────── */}
      <section id="how-it-works" style={{ padding: "6rem 2rem", background: S.surface, borderTop: `1px solid ${S.border}` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: S.gold, textTransform: "uppercase", marginBottom: 12 }}>How It Works</p>
            <h2 style={{ fontFamily: '"Space Grotesk", Inter', fontSize: "clamp(1.8rem,3.5vw,2.5rem)", fontWeight: 700, marginBottom: "3.5rem" }}>Four steps. Zero ambiguity.</h2>
          </Reveal>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "1.5rem" }}>
            {[
              { icon: "📋", step: "01", title: "Define Scope", body: "Create an immutable Scope Snapshot™ before work begins. Client signs it. It's permanent." },
              { icon: "🔐", step: "02", title: "Lock the Boundary", body: "Term1nus enforces exactly what was agreed. Nothing more, nothing less." },
              { icon: "✅", step: "03", title: "Track Every Change", body: "Client wants something new? Term1nus generates a change order instantly. They approve or it doesn't happen." },
              { icon: "📊", step: "04", title: "Full Audit Trail", body: "Every action logged. Every approval recorded. Exportable as legal document." },
            ].map((s, i) => (
              <Reveal key={i} delay={i * 100}>
                <div className="card-lift" style={{ background: S.bg, border: `1px solid ${S.border}`, borderRadius: 16, padding: "1.75rem", height: "100%" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                    <span style={{ fontSize: 32 }}>{s.icon}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: S.gold, opacity: 0.5 }}>{s.step}</span>
                  </div>
                  <h3 style={{ fontWeight: 700, marginBottom: 8, color: S.text }}>{s.title}</h3>
                  <p style={{ fontSize: 14, color: S.sub, lineHeight: 1.7 }}>{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROBLEM / SOLUTION ─────────────────────────────────────────────── */}
      <section style={{ padding: "6rem 2rem", background: S.bg, borderTop: `1px solid ${S.border}` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>

          {/* Problem */}
          <Reveal>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: S.gold, textTransform: "uppercase", marginBottom: 12 }}>The Problem</p>
            <h2 style={{ fontFamily: '"Space Grotesk", Inter', fontSize: "clamp(1.8rem,3.5vw,2.5rem)", fontWeight: 700, marginBottom: 10 }}>
              Freelancers lose work to scope creep. Not by accident. By design.
            </h2>
            <p style={{ fontSize: "1.05rem", color: S.sub, marginBottom: "3rem" }}>Because there was never a system enforcing the boundary.</p>
          </Reveal>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "1.25rem", marginBottom: "3.5rem" }}>
            {[
              { title: "The Endless Revision", body: '"Just one more small thing…" Twelve rounds later you\'re building version 4 of what you quoted.' },
              { title: "The Verbal Agreement", body: "No paper trail. No proof. Clients always remember differently when money is on the line." },
              { title: "The Pivot Request",    body: "Midway through, the entire brief changes. Your effective hourly rate just hit single digits." },
            ].map((c, i) => (
              <Reveal key={i} delay={i * 90}>
                <div className="card-lift problem-card" style={{ background: S.surface, border: `1px solid ${S.border}`, borderRadius: 14, padding: "1.5rem", height: "100%", transition: "border-color .2s" }}>
                  <h3 style={{ fontWeight: 700, marginBottom: 10, color: S.text }}>{c.title}</h3>
                  <p style={{ fontSize: 14, color: S.sub, lineHeight: 1.7 }}>{c.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Divider */}
          <Reveal>
            <div style={{ display: "flex", justifyContent: "center", margin: "1rem 0 3rem" }}>
              <span style={{ border: `1px solid ${S.sage}`, color: S.sage, borderRadius: 100, padding: "6px 20px", fontSize: 13, fontWeight: 600 }}>
                Term1nus Changes This
              </span>
            </div>
          </Reveal>

          {/* Solution */}
          <Reveal>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: S.sage, textTransform: "uppercase", marginBottom: 12 }}>The Solution</p>
            <h2 style={{ fontFamily: '"Space Grotesk", Inter', fontSize: "clamp(1.8rem,3.5vw,2.5rem)", fontWeight: 700, marginBottom: "2.5rem" }}>
              Enforceable boundaries. Automated protection.
            </h2>
          </Reveal>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "1.25rem" }}>
            {[
              { title: "Scope Snapshot™",      body: "Immutable, timestamped record of exactly what was agreed. Client-signed. Legally-grounded. Permanent." },
              { title: "Instant Change Orders", body: "Client requests anything outside scope? Term1nus generates a change order with pricing. They approve or it stops." },
              { title: "Revision Registry",     body: "Every request. Every decision. All on record with timestamps and approval status." },
              { title: "Audit Log",             body: "Full chronological history of every project action. Exportable as a legal document." },
            ].map((c, i) => (
              <Reveal key={i} delay={i * 90}>
                <div className="solution-card" style={{ background: S.surface, borderLeft: `3px solid ${S.sage}`, borderTop: `1px solid ${S.border}`, borderRight: `1px solid ${S.border}`, borderBottom: `1px solid ${S.border}`, borderRadius: "0 14px 14px 0", padding: "1.5rem", height: "100%", transition: "box-shadow .2s, border-left-color .2s" }}>
                  <h3 style={{ fontWeight: 700, marginBottom: 8, color: S.text }}>{c.title}</h3>
                  <p style={{ fontSize: 14, color: S.sub, lineHeight: 1.7 }}>{c.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ────────────────────────────────────────────────────────── */}
      <section id="pricing" style={{ padding: "6rem 2rem", background: S.surface, borderTop: `1px solid ${S.border}` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: S.gold, textTransform: "uppercase", marginBottom: 12, textAlign: "center" }}>Pricing</p>
            <h2 style={{ fontFamily: '"Space Grotesk", Inter', fontSize: "clamp(1.8rem,3.5vw,2.5rem)", fontWeight: 700, textAlign: "center", marginBottom: 12 }}>
              Choose your protection tier.
            </h2>
          </Reveal>

          {/* Billing toggle */}
          <Reveal>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: "3rem" }}>
              <span style={{ fontSize: 14, color: billingAnnual ? S.sub : S.text, fontWeight: 600 }}>Monthly</span>
              <button
                onClick={() => setBillingAnnual(!billingAnnual)}
                style={{ position: "relative", width: 52, height: 28, borderRadius: 100, background: billingAnnual ? S.sage : S.border, border: "none", cursor: "pointer", transition: "background .2s" }}
                aria-label="Toggle annual billing">
                <span style={{ position: "absolute", top: 3, left: billingAnnual ? 27 : 3, width: 22, height: 22, borderRadius: "50%", background: "#fff", transition: "left .2s" }} />
              </button>
              <span style={{ fontSize: 14, color: billingAnnual ? S.text : S.sub, fontWeight: 600 }}>Annual</span>
              <span style={{ fontSize: 11, color: S.gold, fontWeight: 700, background: "rgba(212,175,55,0.1)", padding: "2px 8px", borderRadius: 100 }}>Save 20%</span>
            </div>
          </Reveal>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: "1.5rem", alignItems: "start" }}>

            {/* PAWN */}
            <Reveal delay={0}>
              <div className="card-lift piece-hover" style={{ background: S.bg, border: `1px solid ${S.border}`, borderRadius: 16, padding: "2rem", display: "flex", flexDirection: "column" }}>
                <span className="piece-icon" style={{ fontSize: 36, marginBottom: 12, display: "inline-block" }}>♟</span>
                <h3 style={{ fontFamily: '"Space Grotesk"', fontWeight: 700, fontSize: 22, color: S.text, marginBottom: 4 }}>Pawn</h3>
                <p style={{ fontSize: 13, color: S.sub, marginBottom: 16 }}>For solo freelancers just starting out.</p>
                <div style={{ marginBottom: 20 }}>
                  <span style={{ fontSize: 38, fontWeight: 800, color: S.gold }}>$0</span>
                  <span style={{ fontSize: 14, color: S.sub }}> / forever</span>
                </div>
                <button onClick={() => go("/register")}
                  style={{ border: `1px solid ${S.gold}`, color: S.gold, background: "transparent", borderRadius: 10, padding: "10px", fontWeight: 700, fontSize: 14, cursor: "pointer", marginBottom: 8, transition: "opacity .2s" }}
                  onMouseEnter={e => e.target.style.opacity = ".7"}
                  onMouseLeave={e => e.target.style.opacity = "1"}>
                  Start Free
                </button>
                <p style={{ fontSize: 11, color: S.sub, textAlign: "center" }}>14-day free trial · No credit card</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {[
                    [true,  "1 active project"],
                    [true,  "Scope Snapshot™"],
                    [true,  "Basic revision log"],
                    [true,  "PDF export (watermarked)"],
                    [false, "Automated change orders"],
                    [false, "Client approval portal"],
                    [false, "Revenue dashboard"],
                    [false, "Legal templates"],
                  ].map(([yes, label], i) => (
                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                      <span style={{ color: yes ? S.sage : S.border, fontSize: 13, lineHeight: "20px", flexShrink: 0 }}>{yes ? "✓" : "✗"}</span>
                      <span style={{ fontSize: 13, color: yes ? S.sub : `${S.sub}55` }}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* KNIGHT */}
            <Reveal delay={100}>
              <div className="card-lift piece-hover" style={{ background: S.bg, border: `2px solid ${S.sage}`, boxShadow: `0 0 40px rgba(107,163,158,.12)`, borderRadius: 16, padding: "2rem", display: "flex", flexDirection: "column", position: "relative", transform: "translateY(-4px)" }}>
                <span style={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", background: S.sage, color: S.bg, fontSize: 11, fontWeight: 800, padding: "4px 14px", borderRadius: 100, whiteSpace: "nowrap" }}>
                  Most Popular
                </span>
                <span className="piece-icon" style={{ fontSize: 36, marginBottom: 12, color: S.sage, display: "inline-block" }}>♞</span>
                <h3 style={{ fontFamily: '"Space Grotesk"', fontWeight: 700, fontSize: 22, color: S.text, marginBottom: 4 }}>Knight</h3>
                <p style={{ fontSize: 13, color: S.sub, marginBottom: 16 }}>For freelancers running multiple clients.</p>
                <div style={{ marginBottom: 8 }}>
                  <span style={{ fontSize: 38, fontWeight: 800, color: S.sage }}>${billingAnnual ? "39" : "49"}</span>
                  <span style={{ fontSize: 14, color: S.sub }}> / month</span>
                </div>
                {billingAnnual && <p style={{ fontSize: 11, color: S.gold, textAlign: "center", marginBottom: 12 }}>$470/year (save $118)</p>}
                <button onClick={() => go("/register")}
                  style={{ background: S.sage, color: S.bg, border: "none", borderRadius: 10, padding: "10px", fontWeight: 700, fontSize: 14, cursor: "pointer", marginBottom: 8, transition: "opacity .2s" }}
                  onMouseEnter={e => e.target.style.opacity = ".85"}
                  onMouseLeave={e => e.target.style.opacity = "1"}>
                  Start Knight Trial
                </button>
                <p style={{ fontSize: 11, color: S.sub, textAlign: "center" }}>14-day free trial · Then ${billingAnnual ? "$39/mo" : "$49/mo"}</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {[
                    [true,  "Unlimited projects"],
                    [true,  "Scope Snapshot™"],
                    [true,  "Full revision registry"],
                    [true,  "Change order automation"],
                    [true,  "Client approval portal"],
                    [true,  "Revenue dashboard"],
                    [true,  "Clean PDF exports"],
                    [false, "Legal templates"],
                  ].map(([yes, label], i) => (
                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                      <span style={{ color: yes ? S.sage : S.border, fontSize: 13, lineHeight: "20px", flexShrink: 0 }}>{yes ? "✓" : "✗"}</span>
                      <span style={{ fontSize: 13, color: yes ? S.sub : `${S.sub}55` }}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* QUEEN */}
            <Reveal delay={200}>
              <div className="card-lift piece-queen" style={{ background: S.bg, border: `2px solid ${S.gold}`, boxShadow: `0 0 40px rgba(212,175,55,.1)`, borderRadius: 16, padding: "2rem", display: "flex", flexDirection: "column", position: "relative" }}>
                <span style={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", background: S.gold, color: S.bg, fontSize: 11, fontWeight: 800, padding: "4px 14px", borderRadius: 100, whiteSpace: "nowrap" }}>
                  Most Powerful
                </span>
                <span className="piece-icon" style={{ fontSize: 36, marginBottom: 12, color: S.gold, display: "inline-block" }}>♛</span>
                <h3 style={{ fontFamily: '"Space Grotesk"', fontWeight: 700, fontSize: 22, color: S.text, marginBottom: 4 }}>Queen</h3>
                <p style={{ fontSize: 13, color: S.sub, marginBottom: 16 }}>For serious freelancers and agencies.</p>
                <div style={{ marginBottom: 8 }}>
                  <span style={{ fontSize: 38, fontWeight: 800, color: S.gold }}>${billingAnnual ? "79" : "99"}</span>
                  <span style={{ fontSize: 14, color: S.sub }}> / month</span>
                </div>
                {billingAnnual && <p style={{ fontSize: 11, color: S.gold, textAlign: "center", marginBottom: 12 }}>$950/year (save $238)</p>}
                <button onClick={() => go("/register")}
                  style={{ background: S.gold, color: S.bg, border: "none", borderRadius: 10, padding: "10px", fontWeight: 700, fontSize: 14, cursor: "pointer", marginBottom: 8, transition: "opacity .2s" }}
                  onMouseEnter={e => e.target.style.opacity = ".85"}
                  onMouseLeave={e => e.target.style.opacity = "1"}>
                  Go Queen
                </button>
                <p style={{ fontSize: 11, color: S.sub, textAlign: "center" }}>14-day free trial · Then ${billingAnnual ? "$79/mo" : "$99/mo"}</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {[
                    "Everything in Knight",
                    "Professionally drafted contract templates",
                    "White-label client portal",
                    "3 team seats",
                    "API access",
                    "Priority support (4hr)",
                    "AuditLog export for legal",
                    "Custom branding",
                  ].map((label, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                      <span style={{ color: S.sage, fontSize: 13, lineHeight: "20px", flexShrink: 0 }}>✓</span>
                      <span style={{ fontSize: 13, color: S.sub }}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal>
            <p style={{ textAlign: "center", fontSize: 13, color: S.sub, marginTop: "2.5rem" }}>
              All plans include a 14-day free trial. Cancel anytime.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── FAQ ────────────────────────────────────────────────────────────── */}
      <section id="faq" style={{ padding: "6rem 2rem", background: S.bg, borderTop: `1px solid ${S.border}` }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <Reveal>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: S.gold, textTransform: "uppercase", marginBottom: 12, textAlign: "center" }}>FAQ</p>
            <h2 style={{ fontFamily: '"Space Grotesk", Inter', fontSize: "clamp(1.8rem,3.5vw,2.5rem)", fontWeight: 700, textAlign: "center", marginBottom: "3rem" }}>
              Common questions.
            </h2>
          </Reveal>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { q: "What happens during the 14-day trial?", a: "You get full access to all features of your chosen plan. No credit card required. If you upgrade, you keep all your projects and scope snapshots." },
              { q: "Can I cancel anytime?", a: "Yes. Cancel from your billing settings with one click. Your subscription remains active until the end of the billing period, then downgrades to the free Pawn plan." },
              { q: "Are Scope Snapshots legally binding?", a: "They're legally-grounded documentation of what was agreed, with timestamped client signatures. While not a substitute for a full contract, they provide strong evidence in disputes." },
              { q: "What if my client refuses to sign?", a: "That's valuable information. A client unwilling to acknowledge scope is likely to request scope creep later. Use it as a screening tool." },
              { q: "Do I need a lawyer to use Term1nus?", a: "No. But we recommend having a lawyer review your full contract terms. Term1nus handles scope enforcement; your contract handles broader legal terms." },
              { q: "Can I export my data if I leave?", a: "Yes. Export all your projects, scope snapshots, change orders, and audit logs as PDFs or CSVs at any time. Your data belongs to you." },
            ].map((item, i) => (
              <Reveal key={i} delay={i * 50}>
                <details style={{ background: S.surface, border: `1px solid ${S.border}`, borderRadius: 12, padding: "1.25rem 1.5rem", cursor: "pointer", transition: "border-color .2s" }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = S.gold}
                  onMouseLeave={e => e.currentTarget.style.borderColor = S.border}>
                  <summary style={{ fontWeight: 700, color: S.text, fontSize: 15, listStyle: "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    {item.q}
                    <span style={{ color: S.gold, fontSize: 18 }}>+</span>
                  </summary>
                  <p style={{ color: S.sub, fontSize: 14, lineHeight: 1.7, marginTop: 12 }}>{item.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── TRUST / SECURITY ───────────────────────────────────────────────── */}
      <section id="security" style={{ padding: "6rem 2rem", background: S.bg, borderTop: `1px solid ${S.border}` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: S.sage, textTransform: "uppercase", marginBottom: 12, textAlign: "center" }}>Security & Trust</p>
            <h2 style={{ fontFamily: '"Space Grotesk", Inter', fontSize: "clamp(1.8rem,3.5vw,2.5rem)", fontWeight: 700, textAlign: "center", marginBottom: "3.5rem" }}>
              Built for how money actually works.
            </h2>
          </Reveal>

          {/* Stat cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: "1rem", marginBottom: "2.5rem" }}>
            {[
              { value: "9/10",  label: "Self-Assessed Security Score (Internal)" },
              { value: "0",     label: "Active Vulnerabilities" },
              { value: "4",     label: "Core Features Built" },
              { value: "Today", label: "Launched in Public" },
            ].map((s, i) => (
              <Reveal key={i} delay={i * 80}>
                <div className="card-lift" style={{ background: S.surface, border: `1px solid ${S.border}`, borderRadius: 14, padding: "1.5rem", textAlign: "center" }}>
                  <p style={{ fontSize: 38, fontWeight: 800, color: S.gold, marginBottom: 4 }}>{s.value}</p>
                  <p style={{ fontSize: 12, color: S.sub }}>{s.label}</p>
                  {s.sub && <p style={{ fontSize: 10, color: S.sub, opacity: 0.6, marginTop: 2 }}>{s.sub}</p>}
                </div>
              </Reveal>
            ))}
          </div>

          {/* Trust badges */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "1rem" }}>
            {[
              { title: "GDPR Ready",      sub: "Data sovereignty enforced" },
              { title: "256-bit AES",     sub: "Bank-grade encryption" },
              { title: "Zero Data Sold",  sub: "Your clients stay yours" },
              { title: "Stripe Secured",  sub: "PCI-compliant billing" },
              { title: "AuditLog",        sub: "Every mutation recorded" },
            ].map((b, i) => (
              <Reveal key={i} delay={i * 60}>
                <div style={{ background: S.surface, border: `1px solid ${S.border}`, borderRadius: 12, padding: "1rem 1.25rem", display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ color: S.sage, fontSize: 18 }}>🛡</span>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: 13, color: S.text }}>{b.title}</p>
                    <p style={{ fontSize: 11, color: S.sub, marginTop: 2 }}>{b.sub}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ──────────────────────────────────────────────────────── */}
      <section style={{ padding: "6rem 2rem", background: S.surface, borderTop: `2px solid ${S.gold}` }}>
        <Reveal>
          <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center" }}>
            <h2 style={{ fontFamily: '"Space Grotesk", Inter', fontSize: "clamp(1.8rem,4vw,2.8rem)", fontWeight: 700, lineHeight: 1.2, marginBottom: 20 }}>
              <span style={{ color: S.text }}>Scope creep doesn't negotiate.</span>
              <br />
              <span className="gold-shimmer">Neither does Term1nus.</span>
            </h2>
            <p style={{ fontSize: "1.05rem", color: S.sub, lineHeight: 1.75, marginBottom: 36 }}>
              You built this. You own the relationship. Term1nus makes sure your rate reflects your work — not your generosity. Start free today. No credit card. No tricks.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", marginBottom: 24 }}>
              <button onClick={() => go("/register")}
                style={{ background: S.gold, color: S.bg, border: "none", borderRadius: 10, padding: "14px 32px", fontWeight: 700, fontSize: 15, cursor: "pointer", transition: "opacity .2s" }}
                onMouseEnter={e => e.target.style.opacity = ".88"}
                onMouseLeave={e => e.target.style.opacity = "1"}>
                Protect My First Project →
              </button>
              <button onClick={() => scrollTo("how-it-works")}
                style={{ background: "rgba(212,175,55,0.07)", color: S.gold, border: `1px solid rgba(212,175,55,0.4)`, borderRadius: 10, padding: "14px 32px", fontWeight: 700, fontSize: 15, cursor: "pointer", transition: "opacity .2s" }}
                onMouseEnter={e => e.target.style.opacity = ".75"}
                onMouseLeave={e => e.target.style.opacity = "1"}>
                How It Works
              </button>
            </div>
            <p style={{ fontSize: 12, color: `${S.sub}80` }}>
              14-day free trial · 30-day money-back guarantee · Cancel anytime
            </p>
          </div>
        </Reveal>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────────────── */}
      <section id="faq" style={{ padding: "6rem 2rem", background: S.bg, borderTop: `1px solid ${S.border}` }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <Reveal>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: S.gold, textTransform: "uppercase", marginBottom: 12, textAlign: "center" }}>FAQ</p>
            <h2 style={{ fontFamily: '"Space Grotesk", Inter', fontSize: "clamp(1.8rem,3.5vw,2.5rem)", fontWeight: 700, textAlign: "center", marginBottom: "3rem" }}>
              Common questions.
            </h2>
          </Reveal>

          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {[
              { q: "What happens if a client refuses to sign the Scope Snapshot?", a: "They can still review it, but unsigned snapshots are flagged in your dashboard. We recommend not starting work until acknowledgment is received. The snapshot serves as your protection if disputes arise later." },
              { q: "Can I use Term1nus with existing contracts?", a: "Yes. Term1nus complements your existing contracts by enforcing the specific scope boundary. Use our templates or upload your own terms — the Snapshot locks in what was agreed." },
              { q: "How does the 14-day trial work?", a: "Full access to all features. No credit card required. At day 15, you choose a plan or continue on the free Pawn tier (1 project limit). Cancel anytime during trial with no charge." },
              { q: "What if my client pushes back on change orders?", a: "Term1nus gives you the documentation to show exactly what was agreed. The change order references the signed snapshot. Most clients respect the boundary when it's clear and documented." },
              { q: "Is my data secure?", a: "Yes. 256-bit AES encryption, GDPR-compliant data handling, zero data sold to third parties. We store only what's needed to run the service. Export all your data anytime." },
              { q: "Can I upgrade or downgrade later?", a: "Yes. Upgrade instantly. Downgrade takes effect at your next billing cycle. Annual plans can be prorated if needed — contact support." },
            ].map((item, i) => (
              <Reveal key={i} delay={i * 60}>
                <div style={{ background: S.surface, border: `1px solid ${S.border}`, borderRadius: 12, padding: "1.5rem" }}>
                  <p style={{ fontWeight: 700, color: S.text, marginBottom: 8 }}>{item.q}</p>
                  <p style={{ fontSize: 14, color: S.sub, lineHeight: 1.7 }}>{item.a}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────────────────── */}
      <footer style={{ padding: "4rem 2rem 2rem", background: S.bg, borderTop: `1px solid ${S.border}` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "3rem", marginBottom: "3rem" }}>
            {/* Brand */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <HexLogo size={26} />
                <span style={{ fontFamily: '"Space Grotesk"', fontWeight: 700, fontSize: 18, color: S.text }}>
                  Term<span style={{ color: S.gold }}>1</span>nus
                </span>
              </div>
              <p style={{ fontSize: 13, color: S.sub, lineHeight: 1.7 }}>
                Scope creep protection for freelancers who value their time and their rates.
              </p>
            </div>

            {/* Product */}
            <div>
              <p style={{ fontWeight: 700, fontSize: 13, color: S.text, marginBottom: 14 }}>Product</p>
              {[["How It Works","how-it-works"],["Pricing","pricing"],["FAQ","faq"],["Security","security"]].map(([label,id]) => (
                <button key={id} onClick={() => scrollTo(id)} style={{ display: "block", background: "none", border: "none", color: S.sub, cursor: "pointer", fontSize: 13, padding: "4px 0", transition: "color .2s" }}
                  onMouseEnter={e => e.target.style.color = S.text}
                  onMouseLeave={e => e.target.style.color = S.sub}>
                  {label}
                </button>
              ))}
            </div>

            {/* Legal */}
            <div>
              <p style={{ fontWeight: 700, fontSize: 13, color: S.text, marginBottom: 14 }}>Legal</p>
              {[["Terms","/terms"],["Privacy","/privacy"],["Cookie Policy","/privacy#cookies"],["DPA","/privacy#data-rights"]].map(([label,path]) => (
                <a key={label} href={path} style={{ display: "block", color: S.sub, fontSize: 13, padding: "4px 0", textDecoration: "none", transition: "color .2s" }}
                  onMouseEnter={e => e.target.style.color = S.text}
                  onMouseLeave={e => e.target.style.color = S.sub}>
                  {label}
                </a>
              ))}
            </div>

            {/* Company */}
            <div>
              <p style={{ fontWeight: 700, fontSize: 13, color: S.text, marginBottom: 14 }}>Company</p>
              {[["About","/about"],["Contact","/contact"]].map(([label,path]) => (
                <a key={label} href={path} style={{ display: "block", color: S.sub, fontSize: 13, padding: "4px 0", textDecoration: "none", transition: "color .2s" }}
                  onMouseEnter={e => e.target.style.color = S.text}
                  onMouseLeave={e => e.target.style.color = S.sub}>
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div style={{ borderTop: `1px solid ${S.border}`, paddingTop: "1.5rem", textAlign: "center", fontSize: 12, color: `${S.sub}70` }}>
            © 2026 Term1nus. Built in public by Kai Cogmon · term1nus.com
          </div>
        </div>
      </footer>
    </div>
  );
}