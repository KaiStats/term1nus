import React, { useState } from "react";

const S = { wrap: { maxWidth: 1140, margin: "0 auto", padding: "0 28px" } };

const faqs = [
  { q: "What exactly is a Scope Snapshot?", a: "A short, client-acknowledged checklist of what IS and ISN'T included in a project. You build it in about two minutes from a template for your trade, send it for acknowledgement, and from then on every request gets checked against it." },
  { q: "Is Term1nus a legal contract?", a: "No. Term1nus creates a clear, client-acknowledged, timestamped record of what's included and what isn't. That's powerful leverage and documentation for the conversation — it isn't legal advice or a replacement for a contract. Many users attach their snapshot to their existing agreement." },
  { q: "Will my client actually sign it?", a: `Most do. When it's framed as "I want to make sure we're both on the same page," it reads as professionalism, not distrust — and it removes ambiguity for them too. The occasional client who refuses just told you something important before you've worked a single hour.` },
  { q: "How does the AI classification work?", a: "When a request comes in — pasted, forwarded, spoken, or screenshotted — the AI reads it and compares it against your snapshot, then returns one of three calls: in scope, out of scope, or needs review, with its reasoning attached. Edge cases route to 'needs review' so the final call is always yours." },
  { q: "How fast is the change-order generator?", a: "About a minute. One click turns a flagged request into a professional PDF that references your acknowledged snapshot, with a pre-written email ready to send and optional follow-ups if the client goes quiet." },
  { q: "Is there really a free plan?", a: "Yes — free forever, no card required. Two active projects and ten AI classifications a month. It's enough to protect a real project and see whether the system fits how you work." },
  { q: "Is my data secure?", a: "Your snapshots, client records, and change orders are private to your account. We don't sell your data or share it with clients beyond the records you choose to send them." },
];

export default function FAQ() {
  const [open, setOpen] = useState(null);

  return (
    <section style={{ padding: "0 0 96px", background: "#f4efe3" }}>
      <div style={S.wrap}>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.14em", fontSize: "0.7rem", fontWeight: 500, color: "#d8431f", display: "block", textAlign: "center", marginBottom: 18 }}>FAQ</span>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(2.1rem, 4.2vw, 3.3rem)", fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.02, margin: "0 auto 44px", textAlign: "center", color: "#11100c" }}>
          Questions, answered.
        </h2>

        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          {faqs.map((faq, i) => (
            <div key={i} style={{ border: "2px solid #11100c", background: "#fbf8f0", marginBottom: 14, boxShadow: open === i ? "5px 5px 0 #d8431f" : "3px 3px 0 #11100c", transition: "box-shadow 0.15s" }}>
            <button onClick={() => setOpen(open === i ? null : i)}
                style={{ width: "100%", padding: "20px 24px", fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: "1.15rem", listStyle: "none", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, background: "none", border: "none", cursor: "pointer", textAlign: "left", color: "#11100c" }}>
                {faq.q}
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "1.3rem", transition: "transform 0.2s", transform: open === i ? "rotate(45deg)" : "none", flexShrink: 0 }}>+</span>
              </button>
              {open === i && (
                <div style={{ padding: "0 24px 22px", fontFamily: "'Spline Sans', sans-serif", color: "#403d34", fontSize: "0.98rem", lineHeight: 1.55 }}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}