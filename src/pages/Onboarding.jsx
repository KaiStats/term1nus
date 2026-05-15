import React, { useState } from "react";
import { Shield } from "lucide-react";
import { base44 } from "@/api/base44Client";
import StepProfession from "@/components/onboarding/StepProfession";
import StepRate from "@/components/onboarding/StepRate";
import StepProject from "@/components/onboarding/StepProject";
import StepNotifications from "@/components/onboarding/StepNotifications";
import WelcomeModal from "@/components/onboarding/WelcomeModal";

const STEP_LABELS = ["Profession", "Rate", "First Project", "Notifications"];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [showWelcome, setShowWelcome] = useState(false);
  const [finishing, setFinishing] = useState(false);

  // Form state
  const [profession, setProfession] = useState("");
  const [rate, setRate] = useState(75);
  const [currency, setCurrency] = useState("USD");
  const [project, setProject] = useState(null);
  const [notifPrefs, setNotifPrefs] = useState({ push: true, daily: true, weekly: true });

  const handleNotifChange = (key, val) => {
    setNotifPrefs((p) => ({ ...p, [key]: val }));
  };

  const handleFinish = async () => {
    setFinishing(true);
    try {
      await base44.auth.updateMe({
        onboarding_complete: true,
        profession,
        hourly_rate: rate,
        currency,
        notif_push: notifPrefs.push,
        notif_daily: notifPrefs.daily,
        notif_weekly: notifPrefs.weekly,
      });
      setShowWelcome(true);
    } catch (err) {
      console.error(err);
      setShowWelcome(true); // show modal anyway
    } finally {
      setFinishing(false);
    }
  };

  const progress = ((step) / (STEP_LABELS.length - 1)) * 100;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-start px-4 py-10">
      {showWelcome && <WelcomeModal onClose={() => setShowWelcome(false)} />}

      {/* Logo */}
      <div className="flex items-center gap-2 mb-10">
        <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center">
          <Shield className="w-4 h-4 text-primary" />
        </div>
        <span className="text-white font-bold text-xl tracking-tight">Terminus</span>
      </div>

      {/* Progress */}
      <div className="w-full max-w-md mb-8">
        <div className="flex justify-between mb-2">
          {STEP_LABELS.map((label, i) => (
            <span
              key={label}
              className={`text-xs font-medium transition-colors ${i <= step ? "text-primary" : "text-white/20"}`}
            >
              {label}
            </span>
          ))}
        </div>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-white/30 text-xs mt-2 text-right">Step {step + 1} of {STEP_LABELS.length}</p>
      </div>

      {/* Card */}
      <div className="w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl p-8 shadow-2xl">
        {step === 0 && (
          <StepProfession
            value={profession}
            onChange={setProfession}
            onNext={() => setStep(1)}
          />
        )}
        {step === 1 && (
          <StepRate
            profession={profession}
            rate={rate}
            currency={currency}
            onRateChange={setRate}
            onCurrencyChange={setCurrency}
            onNext={() => setStep(2)}
          />
        )}
        {step === 2 && (
          <StepProject
            onNext={() => setStep(3)}
            onProjectCreated={setProject}
          />
        )}
        {step === 3 && (
          <StepNotifications
            prefs={notifPrefs}
            onChange={handleNotifChange}
            onFinish={handleFinish}
            loading={finishing}
          />
        )}
      </div>

      {/* Back link */}
      {step > 0 && (
        <button
          onClick={() => setStep((s) => s - 1)}
          className="mt-4 text-white/30 hover:text-white/60 text-sm transition-colors"
        >
          ← Back
        </button>
      )}
    </div>
  );
}