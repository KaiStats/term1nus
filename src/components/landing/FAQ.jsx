import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";

const faqs = [
  {
    question: "What exactly is a Scope Snapshot?",
    answer: "A checklist of exactly what IS and what is NOT included in your project. Takes 2 minutes to create using a template built for your profession. Your client agrees to it before work starts. It becomes your proof if they later ask for extras.",
  },
  {
    question: "Will my client actually sign it?",
    answer: "95%+ do. Clients appreciate it because it sets clear expectations. When framed right, it's a sign of professionalism — not distrust. It eliminates confusion before it starts.",
  },
  {
    question: "What if the client refuses to sign?",
    answer: "That's useful information. It signals the client may be difficult to work with. You can still use Term1nus to track their requests and generate change orders for any extras they ask for.",
  },
  {
    question: "Can I use Term1nus with existing clients?",
    answer: "Yes. Send a Scope Snapshot at the start of each new project. For ongoing relationships, it actually strengthens the professional dynamic — clients respect the structure.",
  },
  {
    question: "How fast is the change order generator?",
    answer: "60 seconds. Enter the item, hours, and rate. Term1nus generates a professional PDF with legal backing from your signed Scope Snapshot. Send immediately or customize first.",
  },
  {
    question: "Is my data secure?",
    answer: "Yes. All data is encrypted in transit and at rest. We comply with GDPR and CCPA. Export or delete your data anytime from Settings.",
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