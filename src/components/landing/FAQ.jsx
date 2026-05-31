import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";

const faqs = [
  {
    question: "What exactly is a Scope Snapshot?",
    answer: "A timestamped, PDF-exportable checklist of exactly what IS and what is NOT included in your project. Takes 2 minutes using profession-specific templates. Your client reads it, acknowledges it, and optionally signs it digitally. That acknowledgment becomes your legal and psychological moat — undeniable proof if they later claim 'that was always included.'",
  },
  {
    question: "How is this different from a regular contract?",
    answer: "Contracts are hard to write and hard to enforce. A Scope Snapshot is a plain-English, itemized list that both parties agree on before work begins. It's designed to be read, not buried. And because it's integrated with AI, every new request gets checked against it automatically — so you always know when you're owed more money.",
  },
  {
    question: "Will my client actually sign it?",
    answer: "95%+ do. Most clients appreciate the structure — it eliminates their ambiguity too. When framed as 'I want to make sure we're both on the same page,' it reads as professionalism, not distrust. The 5% who refuse? That tells you something important before you've done a single hour of work.",
  },
  {
    question: "What if the client refuses to sign?",
    answer: "That's valuable information. A client who won't sign a basic scope agreement is a client who plans to expand it later. You still get full Term1nus functionality — log their requests, AI-classify them, generate change orders. But now you know to watch closely.",
  },
  {
    question: "How does AI classification work?",
    answer: "Paste, forward, voice-record, or screenshot the client's request. Term1nus AI reads it, compares it against your signed Scope Snapshot, and within seconds tells you: in-scope, out-of-scope, or needs review — with a confidence percentage and plain-English reasoning. If it's in your 'NOT INCLUDED' list, you get a 'Protected' badge and can generate a change order in one click.",
  },
  {
    question: "How fast is the change order generator?",
    answer: "60 seconds. Enter the item, hours, and rate. Term1nus generates a professional PDF with a legal note referencing your signed Scope Snapshot. The email is pre-written with your chosen tone (friendly, formal, or firm). Send immediately or customize first. Automated follow-up reminders go out if the client doesn't respond.",
  },
  {
    question: "Is there a free plan?",
    answer: "Yes. 2 active projects, 10 AI classifications/month, and basic change orders — free forever. When you're ready for unlimited power, Core ($12/mo) and Pro ($24/mo) unlock everything. Annual billing saves 2 months, and referring a friend gets you 2 months free.",
  },
  {
    question: "Is my data secure?",
    answer: "Yes. All data is encrypted in transit and at rest. We comply with GDPR and CCPA. You can export or permanently delete your data anytime from Settings → Data & Privacy.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section className="py-28 px-4">
      <div className="max-w-2xl mx-auto space-y-10">
        <div className="text-center space-y-3">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest">FAQ</p>
          <h2 className="text-4xl md:text-5xl font-black text-white">Questions answered</h2>
        </div>

        <div className="space-y-2">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`border rounded-2xl overflow-hidden transition-all duration-200 ${isOpen ? "bg-slate-800/60 border-primary/25" : "bg-slate-900/40 border-white/5 hover:border-white/10"}`}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 cursor-pointer text-left"
                >
                  <h3 className="text-white font-semibold text-base leading-snug">{faq.question}</h3>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${isOpen ? "bg-primary text-white" : "bg-white/8 text-white/40"}`}>
                    {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </div>
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 border-t border-white/5">
                    <p className="text-white/60 leading-relaxed pt-4 text-[15px]">{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}