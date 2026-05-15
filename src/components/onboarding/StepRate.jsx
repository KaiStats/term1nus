import React from "react";

const rateDefaults = {
  designer: 75,
  developer: 100,
  writer: 60,
  consultant: 125,
  marketer: 70,
  other: 75,
};

const currencies = ["USD", "EUR", "GBP", "CAD", "AUD"];

export default function StepRate({ profession, rate, currency, onRateChange, onCurrencyChange, onNext }) {
  const suggestion = rateDefaults[profession] || 75;

  const handleNext = () => {
    if (!rate || rate <= 0) return;
    onNext();
  };

  return (
    <div>
      <h2 className="text-2xl font-extrabold text-white mb-2">What's your hourly rate?</h2>
      <p className="text-white/40 text-sm mb-8">
        This is used to calculate the value of scope creep we detect.
      </p>

      <div className="flex gap-3 mb-3">
        {/* Currency selector */}
        <select
          value={currency}
          onChange={(e) => onCurrencyChange(e.target.value)}
          className="bg-slate-800 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          {currencies.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        {/* Rate input */}
        <div className="relative flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-sm">$</span>
          <input
            type="number"
            min="1"
            value={rate}
            onChange={(e) => onRateChange(Number(e.target.value))}
            placeholder={String(suggestion)}
            className="w-full bg-slate-800 border border-white/10 text-white rounded-xl px-4 py-3 pl-8 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder-white/20"
          />
        </div>
      </div>

      {profession && (
        <p className="text-white/30 text-xs mb-8">
          Suggested for {profession}s: ${suggestion}/hr
        </p>
      )}

      <button
        onClick={handleNext}
        disabled={!rate || rate <= 0}
        className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-semibold rounded-xl py-3 text-sm transition-all"
      >
        Continue →
      </button>
    </div>
  );
}