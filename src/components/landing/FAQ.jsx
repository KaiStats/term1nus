import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "What's a Scope Snapshot?",
    a: "A Scope Snapshot is a simple, shared document that clearly lists what IS and what is NOT included in your project. You create it in Terminus before work starts, send it to your client, and they acknowledge or sign it. From that point on, you have documented proof of what was agreed — making scope creep conversations clear-cut and professional.",
  },
  {
    q: "Will my client actually sign it?",
    a: "Most clients sign without hesitation when you frame it professionally — 'Just want to make sure we're aligned before we kick off.' Clients who respect you and the work are happy to confirm scope. And if a client refuses? That's important information too.",
  },
  {
    q: "What if the client refuses to sign?",
    a: "That's a red flag worth knowing before you start. But even without a signature, having sent a Scope Snapshot via Terminus gives you a timestamped record of what you communicated. That still protects you in most disputes.",
  },
  {
    q: "Can I use Terminus with clients I already have?",
    a: "Absolutely. Many users create a Scope Snapshot mid-project to reset scope on existing engagements. You'd simply say 'I want to make sure we're aligned going forward' — it's a professional, non-confrontational way to establish clear boundaries on any active project.",
  },
  {
    q: "How quickly can I create a Scope Snapshot?",
    a: "Under 2 minutes. Terminus pre-fills common scope items based on your profession (designer, developer, writer, etc.). You review, adjust, and publish. Our users average 90 seconds from blank to sent.",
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
            <div key={i} className="bg-slate-900 border border-white/5 rounded-2xl overflow-hidden">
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