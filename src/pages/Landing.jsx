import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, AlertTriangle, FileText, Eye, DollarSign, Clock, ArrowRight, ChevronRight, Star, Lock, Zap } from "lucide-react";

function useScrollReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.12 }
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

export default function Landing() {
  const navigate = useNavigate();
  const [dot, setDot] = useState(true);
  const [flagVisible, setFlagVisible] = useState(false);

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
    <div className="min-h-screen bg-[#05060b] text-white overflow-x-hidden">
      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-[#09090b]/90 backdrop-blur-md border-b border-white/5">
        <span className="text-xl font-black tracking-tighter">
          <span className="text-white">Term</span><span className="text-violet-400">1</span><span className="text-white">nus</span>
        </span>
        <button
          onClick={handleCTA}
          className="text-sm font-bold px-4 py-2 rounded-lg bg-violet-600 text-white hover:bg-violet-500 transition-all duration-200 hover:scale-105 active:scale-95"
        >
          Start Free Trial
        </button>
      </nav>

      {/* HERO */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-24 pb-16 text-center overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-violet-700/10 blur-[130px] animate-pulse pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[350px] h-[350px] rounded-full bg-violet-900/10 blur-[80px] animate-pulse pointer-events-none" style={{ animationDelay: "1.1s" }} />

        <div className="relative z-10 mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-gray-400">
          <span className={`w-2 h-2 rounded-full bg-violet-400 transition-opacity duration-700 ${dot ? "opacity-100" : "opacity-30"}`} />
          Protecting freelancers who stopped giving work away
        </div>

        <h1 className="relative z-10 text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-none mb-6 max-w-4xl">
          Stop Working{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-br from-violet-400 via-purple-300 to-violet-600 animate-pulse">
            for Free.
          </span>
        </h1>

        <p className="relative z-10 text-lg sm:text-xl text-gray-400 max-w-xl mb-10 leading-relaxed">
          Term1nus catches out-of-scope client requests the moment they arrive, generates professional change orders instantly, and makes sure every hour you work gets paid.
        </p>

        <button
          onClick={handleCTA}
          className="relative z-10 group inline-flex items-center gap-3 px-8 py-5 text-lg font-black rounded-xl bg-violet-600 text-white hover:bg-violet-500 transition-all duration-200 hover:scale-105 hover:shadow-2xl active:scale-95"
        >
          Start Free Trial
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
        </button>
        <p className="relative z-10 mt-4 text-sm text-gray-600">No credit card. Cancel anytime.</p>

        {/* Animated product mock */}
        <div className="relative z-10 mt-16 w-full max-w-lg mx-auto">
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden text-left">
            <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <span className="text-xs text-gray-600 ml-2 font-mono">client-thread — Slack</span>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-gray-400 shrink-0">C</div>
                <div className="bg-white/[0.04] rounded-lg rounded-tl-none px-4 py-3 text-sm text-gray-300">
                  Hey — can you also add dark mode to the dashboard? Should only take an hour or two, right?
                </div>
              </div>
              <div className={`transition-all duration-700 ${flagVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"}`}>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center shrink-0">
                    <Shield className="w-4 h-4 text-violet-400" />
                  </div>
                  <div className="flex-1 rounded-lg bg-violet-950/70 border border-violet-500/30 px-4 py-3">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                      <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Out of Scope Detected</span>
                    </div>
                    <p className="text-sm text-gray-300">"Dark mode" is not in your current contract. A change order has been prepared.</p>
                    <button className="mt-3 text-xs font-bold text-violet-300 hover:text-violet-200 flex items-center gap-1 transition-colors">
                      Review Change Order <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 px-6 max-w-5xl mx-auto">
        <Reveal>
          <p className="text-center text-violet-400 text-sm font-bold uppercase tracking-widest mb-3">How It Works</p>
          <h2 className="text-center text-3xl sm:text-4xl font-black mb-16 tracking-tight">
            From "quick addition" to paid work order
          </h2>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              num: "01",
              icon: <FileText className="w-6 h-6" />,
              title: "Load Your Scope",
              desc: "Paste your contract, brief, or project agreement. Term1nus builds an exact model of what you agreed to deliver.",
            },
            {
              num: "02",
              icon: <Eye className="w-6 h-6" />,
              title: "AI Monitors Every Request",
              desc: "Every client message is compared to your scope in real time. Anything out of bounds gets flagged the moment it arrives.",
            },
            {
              num: "03",
              icon: <DollarSign className="w-6 h-6" />,
              title: "Generate and Get Paid",
              desc: "One click creates a professional change order with pricing. You review, send, and collect — without the awkward conversation.",
            },
          ].map((step, i) => (
            <Reveal key={i} delay={i * 150}>
              <div className="relative p-6 rounded-xl bg-white/[0.03] border border-white/10 hover:border-violet-500/30 transition-all duration-300 h-full group">
                <div className="text-5xl font-black text-white/[0.04] mb-4 leading-none">{step.num}</div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-violet-500/10 text-violet-400 group-hover:bg-violet-500/20 transition-colors duration-300">{step.icon}</div>
                  <h3 className="font-bold text-white text-lg">{step.title}</h3>
                </div>
                <p className="text-gray-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-24 px-6 bg-white/[0.015] border-y border-white/5">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <p className="text-center text-violet-400 text-sm font-bold uppercase tracking-widest mb-3">What You Get</p>
            <h2 className="text-center text-3xl sm:text-4xl font-black mb-16 tracking-tight">
              Everything between you and unpaid work
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: <Shield className="w-5 h-5" />, title: "Scope Intelligence", desc: "AI reads your contract and maintains a precise understanding of what is and isn't in scope." },
              { icon: <Eye className="w-5 h-5" />, title: "Request Monitoring", desc: "Every client message analyzed against your agreement — automatically, with no manual review." },
              { icon: <Zap className="w-5 h-5" />, title: "Instant Change Orders", desc: "Professional, ready-to-send change order documents generated in seconds, not hours." },
              { icon: <AlertTriangle className="w-5 h-5" />, title: "Escalation Detection", desc: "Spot patterns of creep early — before a small ask becomes a project-killing commitment." },
              { icon: <Lock className="w-5 h-5" />, title: "Client-Safe Language", desc: "Change orders written to be firm and professional — without making the relationship awkward." },
              { icon: <Clock className="w-5 h-5" />, title: "Full Audit Trail", desc: "Every request, flag, change order, and approval logged and timestamped for your protection." },
            ].map((feat, i) => (
              <Reveal key={i} delay={i * 70}>
                <div className="p-6 rounded-xl bg-white/[0.03] border border-white/10 hover:border-violet-500/25 hover:bg-violet-500/[0.03] transition-all duration-300 h-full">
                  <div className="p-2 rounded-lg bg-violet-500/10 text-violet-400 w-fit mb-4">{feat.icon}</div>
                  <h3 className="font-bold text-white mb-2">{feat.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{feat.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIAL */}
      <section className="py-24 px-6 max-w-2xl mx-auto text-center">
        <Reveal>
          <div className="p-10 rounded-2xl bg-white/[0.03] border border-white/10">
            <div className="flex justify-center gap-1 mb-6">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-violet-400 text-violet-400" />
              ))}
            </div>
            <blockquote className="text-2xl sm:text-3xl font-bold leading-snug text-white mb-8">
              "I used to let things slide because confronting clients felt awkward. Term1nus sends the change order. I just send the invoice."
            </blockquote>
            <div className="flex items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 font-black text-sm">AM</div>
              <div className="text-left">
                <p className="font-semibold text-white text-sm">Alex M.</p>
                <p className="text-gray-500 text-xs">Freelance product designer, 4 years independent</p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* FINAL CTA */}
      <section className="py-24 px-6 text-center relative overflow-hidden">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full bg-violet-700/10 blur-[130px] animate-pulse pointer-events-none" />
        <Reveal>
          <div className="relative z-10 max-w-2xl mx-auto">
            <p className="text-violet-400 text-sm font-bold uppercase tracking-widest mb-4">Your protection starts now</p>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight mb-6 leading-tight">
              The next "quick addition"<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-300">
                is already in your inbox.
              </span>
            </h2>
            <p className="text-gray-400 text-lg mb-10">
              Protect your scope, recover your time, and stop working for free.
            </p>
            <button
              onClick={handleCTA}
              className="group inline-flex items-center gap-3 px-10 py-5 text-xl font-black rounded-xl bg-violet-600 text-white hover:bg-violet-500 transition-all duration-200 hover:scale-105 hover:shadow-2xl active:scale-95"
            >
              Start Free Trial
              <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform duration-200" />
            </button>
            <p className="mt-4 text-sm text-gray-600">No credit card. Full features. Cancel anytime.</p>
          </div>
        </Reveal>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm font-black tracking-tighter">
            <span className="text-white">Term</span><span className="text-violet-400">1</span><span className="text-white">nus</span>
          </span>
          <div className="flex items-center gap-6 text-sm text-gray-600">
            <a href="/privacy" className="hover:text-gray-400 transition-colors">Privacy</a>
            <a href="/terms" className="hover:text-gray-400 transition-colors">Terms</a>
            <a href="/contact" className="hover:text-gray-400 transition-colors">Contact</a>
          </div>
          <p className="text-xs text-gray-700">© 2026 Term1nus</p>
        </div>
      </footer>
    </div>
  );
}