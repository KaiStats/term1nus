import React from "react";

const RATE_SUGGESTIONS = {
  designer: 85,
  developer: 100,
  writer: 65,
  consultant: 120,
  marketer: 75,
  other: 75,
};

const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "NZD"];

export default function StepRate({ profession, rate, currency, onRateChange, onCurrencyChange, onNext }) {
  const suggestion = RATE_SUGGESTIONS[profession] || 75;

  return (
    <div>
      <h2 className="text-2xl font-extrabold text-white mb-2">What's your hourly rate?</h2>
      <p className="text-white/40 text-sm mb-8">Used to calculate the value of scope creep you recover.</p>

      <div className="space-y-5">
        <div>
          <label className="block text-white/60 text-xs font-medium mb-2">Hourly rate</label>
          <div className="flex gap-2">
            <select
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value)}
              className="bg-slate-800 border border-white/10 rounded-xl px-3 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="number"
              value={rate}
              onChange={(e) => onRateChange(Number(e.target.value))}
              min={1}
              className="flex-1 bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white text-lg font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder-white/20"
            />
          </div>
          <p className="text-white/30 text-xs mt-2">
            Suggested for {profession || "your profession"}: {currency} {suggestion}/hr
          </p>
        </div>

        <button
          onClick={() => onRateChange(suggestion)}
          className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white rounded-xl py-2.5 text-sm transition-all"
        >
          Use suggested rate ({currency} {suggestion}/hr)
        </button>

        <button
          onClick={onNext}
          disabled={!rate || rate <= 0}
          className="w-full bg-primary hover:bg-primary/90 disabled:opacity-40 text-white font-semibold rounded-xl py-3 text-sm transition-all"
        >
          Continue →
        </button>
      </div>
    </div>
  );
}