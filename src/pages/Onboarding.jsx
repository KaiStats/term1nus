import React, { useState, useEffect } from "react";
import { Shield, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import StepProfession from "@/components/onboarding/StepProfession";
import StepRate from "@/components/onboarding/StepRate";
import StepClient from "@/components/onboarding/StepClient";
import StepProject from "@/components/onboarding/StepProject";
import StepScopeSnapshot from "@/components/onboarding/StepScopeSnapshot";
import StepSendSnapshot from "@/components/onboarding/StepSendSnapshot";
import WelcomeModal from "@/components/onboarding/WelcomeModal";

const STEPS = [
  { label: "Profession", hint: "10 sec" },
  { label: "Rate",       hint: "15 sec" },
  { label: "Client",     hint: "30 sec" },
  { label: "Project",    hint: "30 sec" },
  { label: "Scope",      hint: "45 sec" },
  { label: "Send",       hint: "10 sec" },
];

const STEP_CONTEXT = [
  { emoji: "👋", title: "What do you do?", sub: "We'll pre-fill your Scope Snapshot templates." },
  { emoji: "💰", title: "Your hourly rate", sub: "Used to auto-price scope changes instantly." },
  { emoji: "🤝", title: "Your first client", sub: "We'll send the snapshot directly to them." },
  { emoji: "📁", title: "Your first project", sub: "Give it a name and a contract value." },
  { emoji: "🛡️", title: "Define your scope", sub: "What's in — and what's NOT in — the deal." },
  { emoji: "🚀", title: "Send it to your client", sub: "One click. They acknowledge. You're protected." },
];

const STORAGE_KEY = "term1nus_onboarding_progress";

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [showWelcome, setShowWelcome] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profession, setProfession] = useState("");
  const [rate, setRate] = useState(75);
  const [currency, setCurrency] = useState("USD");
  const [client, setClient] = useState(null);
  const [project, setProject] = useState(null);
  const [snapshot, setSnapshot] = useState(null);

  // Redirect guard + restore saved progress
  useEffect(() => {
    base44.auth.me().then(user => {
      if (user?.onboarding_complete) {
        navigate("/dashboard");
        return;
      }
      // Restore progress from localStorage
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        if (saved.step) setStep(saved.step);
        if (saved.profession) setProfession(saved.profession);
        if (saved.rate) setRate(saved.rate);
        if (saved.currency) setCurrency(saved.currency);
        if (saved.client) setClient(saved.client);
        if (saved.project) setProject(saved.project);
        if (saved.snapshot) setSnapshot(saved.snapshot);
      } catch (_) {}
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  // Persist progress on every relevant change
  useEffect(() => {
    if (loading) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, profession, rate, currency, client, project, snapshot }));
    } catch (_) {}
  }, [step, profession, rate, currency, client, project, snapshot]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  const handleFinish = async () => {
    setFinishing(true);
    try {
      await base44.auth.updateMe({ onboarding_complete: true, profession, hourly_rate: rate, currency });
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
    setFinishing(false);
    setShowWelcome(true);
  };

  const isWideStep = step === 4;
  const progress = (step / (STEPS.length - 1)) * 100;
  const ctx = STEP_CONTEXT[step];

  // Remaining time: sum hint seconds from current step onward
  const remaining = STEPS.slice(step).reduce((sum, s) => {
    const n = parseInt(s.hint);
    return sum + n;
  }, 0);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-start px-4 py-8">
      {showWelcome && (
        <WelcomeModal onClose={() => setShowWelcome(false)} clientName={client?.name} />
      )}

      {/* Logo */}
      <div className="flex items-center gap-2 mb-8">
        <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center">
          <Shield className="w-4 h-4 text-primary" />
        </div>
        <span className="text-white font-bold text-xl tracking-tight">Term1nus</span>
      </div>

      {/* Progress bar + step labels */}
      <div className={`w-full mb-6 ${isWideStep ? "max-w-2xl" : "max-w-md"}`}>
        <div className="flex justify-between items-center mb-2">
          {STEPS.map((s, i) => (
            <div key={s.label} className="flex flex-col items-center gap-0.5">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                i < step ? "bg-primary text-white" :
                i === step ? "bg-primary/30 border-2 border-primary text-primary" :
                "bg-white/5 text-white/20"
              }`}>
                {i < step ? "✓" : i + 1}
              </div>
              <span className={`text-[10px] font-medium hidden sm:block transition-colors ${i <= step ? "text-primary/70" : "text-white/15"}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
        <div className="h-1 bg-white/8 rounded-full overflow-hidden mt-1">
          <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>

        {/* Time remaining pill */}
        <div className="flex items-center justify-end mt-2 gap-1.5">
          <Clock className="w-3 h-3 text-white/25" />
          <span className="text-white/25 text-xs">~{remaining < 60 ? `${remaining}s` : `${Math.ceil(remaining / 60)}m`} left</span>
        </div>
      </div>

      {/* Step context header */}
      <div className={`w-full mb-4 ${isWideStep ? "max-w-2xl" : "max-w-md"}`}>
        <div className="flex items-center gap-3">
          <span className="text-2xl leading-none">{ctx.emoji}</span>
          <div>
            <p className="text-white font-bold text-lg leading-tight">{ctx.title}</p>
            <p className="text-white/35 text-sm">{ctx.sub}</p>
          </div>
        </div>
      </div>

      {/* Card */}
      <div className={`w-full bg-slate-900 border border-white/10 rounded-2xl p-6 md:p-8 shadow-2xl ${isWideStep ? "max-w-2xl" : "max-w-md"}`}>
        {step === 0 && <StepProfession value={profession} onChange={setProfession} onNext={() => setStep(1)} />}
        {step === 1 && <StepRate profession={profession} rate={rate} currency={currency} onRateChange={setRate} onCurrencyChange={setCurrency} onNext={() => setStep(2)} />}
        {step === 2 && <StepClient onNext={() => setStep(3)} onClientCreated={setClient} />}
        {step === 3 && <StepProject client={client} onNext={() => setStep(4)} onProjectCreated={setProject} />}
        {step === 4 && <StepScopeSnapshot profession={profession} project={project} onNext={() => setStep(5)} onSnapshotCreated={setSnapshot} />}
        {step === 5 && <StepSendSnapshot snapshot={snapshot} project={project} client={client} onFinish={handleFinish} finishing={finishing} />}
      </div>

      {/* Back */}
      {step > 0 && (
        <button onClick={() => setStep(s => s - 1)} className="mt-4 text-white/25 hover:text-white/50 text-sm transition-colors">
          ← Back
        </button>
      )}

      {/* Trust note at bottom */}
      <p className="mt-6 text-white/15 text-xs text-center max-w-xs">
        Your data is private. We never share it with anyone.
      </p>
    </div>
  );
}