import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "How does ScopeGuard know what's scope creep?",
    a: "When you create a project, you define your deliverables and scope. Our AI compares every incoming client request against that baseline and flags anything that goes beyond what was agreed.",
  },
  {
    q: "Will this make my clients angry?",
    a: "Most clients actually respect freelancers who are organized and professional. ScopeGuard generates polished, business-like change orders — not aggressive demands. Most freelancers report improved client relationships.",
  },
  {
    q: "What if my client refuses to pay the change order?",
    a: "That's your call, and ScopeGuard doesn't force anything. But having a documented, time-stamped record of out-of-scope requests gives you a professional paper trail that makes difficult conversations much easier.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes, absolutely. You can cancel your paid plan at any time from your account settings. You'll keep access until the end of your billing period, and your data stays safe.",
  },
  {
    q: "Does this work for agencies with multiple clients?",
    a: "Yes — the Agency plan supports multiple team members and unlimited projects across multiple clients. Each project has its own scope, requests, and change order history.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState(null);

  return (
    <section className="bg-slate-950 px-6 py-16 border-t border-white/5">
      <div className="max-w-2xl mx-auto">
        <p className="text-center text-white/40 text-sm uppercase tracking-widest mb-3 font-semibold">
          FAQ
        </p>
        <h2 className="text-center text-3xl font-extrabold text-white mb-10">
          Questions? Answered.
        </h2>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="bg-slate-900 border border-white/5 rounded-2xl overflow-hidden"
            >
              <button
                className="w-full flex items-center justify-between p-5 text-left"
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span className="text-white font-medium text-sm pr-4">{faq.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-white/40 flex-shrink-0 transition-transform duration-200 ${open === i ? "rotate-180" : ""}`}
                />
              </button>
              {open === i && (
                <div className="px-5 pb-5">
                  <p className="text-white/50 text-sm leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}