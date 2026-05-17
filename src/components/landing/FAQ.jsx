import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What's a Scope Snapshot?",
    answer:
      "A checklist of exactly what IS and what is NOT included in your project. Takes 2 minutes to create. Your client agrees to it before you start. It becomes proof if they later ask for extras.",
  },
  {
    question: "Will my client actually sign it?",
    answer:
      "Most do (95%+ sign rate in our data). Clients actually appreciate it because it makes everyone's expectations clear. It eliminates confusion. When framed right, it's a sign of professionalism, not distrust.",
  },
  {
    question: "What if the client refuses?",
    answer:
      "It's extremely rare, but if they do: that's useful information. It signals that client may be difficult to work with. You can still use Term1nus to track their requests and build a change order if they ask for extras.",
  },
  {
    question: "Can I use Term1nus with existing clients?",
    answer:
      "Yes. For ongoing clients, send them a Scope Snapshot for each new project. For past projects, you can still use Term1nus to track requests and generate change orders for work they ask you to do.",
  },
  {
    question: "How fast is the change order generator?",
    answer:
      "It takes 60 seconds. You input the scope item, hours, and rate. Term1nus generates a professional PDF with legal backing from your Scope Snapshot. You can send immediately or customize first.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Yes. All data is encrypted in transit and at rest. We comply with GDPR and CCPA. You can export or delete your data anytime. See our privacy policy for details.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section className="py-24 px-4 bg-gradient-to-b from-primary/5 to-transparent">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-4xl md:text-5xl font-black text-white">Questions</h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-slate-900/50 border border-white/5 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-800/50 transition-all"
              >
                <h3 className="text-white font-bold text-lg text-left">
                  {faq.question}
                </h3>
                <ChevronDown
                  className={`w-5 h-5 text-primary flex-shrink-0 transition-transform ${
                    openIndex === idx ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openIndex === idx && (
                <div className="px-6 pb-4 border-t border-white/5">
                  <p className="text-white/70 leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}