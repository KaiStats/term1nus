import React, { useState } from "react";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

const faqs = [
  { q: "What exactly is a Scope Snapshot?", a: "It's what you both agree to before the project starts — a short, client-signed checklist of what IS and ISN'T included. You build it in about two minutes from a designer template, send it for a signature, and from then on every new request gets checked against it." },
  { q: "Is Term1nus a legal contract?", a: <span>No. Term1nus creates a clear, client-acknowledged, timestamped record of what's included and what isn't. That's powerful <b style={{ color: "#f2ede1", fontWeight: 500 }}>leverage and documentation</b> for the conversation — it isn't legal advice or a replacement for a contract. Many users attach their snapshot to their existing agreement.</span> },
  { q: "Will my client actually sign it?", a: `Most do. Framed as "I want to make sure we're both on the same page," it reads as professionalism, not distrust — and it removes ambiguity for them too. The occasional client who refuses just told you something important before you've worked a single hour.` },
  { q: "Doesn't this make me look combative to clients?", a: <span>The opposite. The whole point is that <b style={{ color: "#f2ede1", fontWeight: 500 }}>nobody has to be the bad guy.</b> When the scope is signed up front, there's no ambush and no awkward "that wasn't included" argument later — just clarity both sides agreed to. Clients tend to respect the designer who's this organized.</span> },
  { q: "How does the AI decide what's out of scope?", a: <span>When a request comes in — pasted, forwarded, spoken, or screenshotted — the AI checks it against what you signed and returns one of three calls: <b style={{ color: "#f2ede1", fontWeight: 500 }}>in scope</b>, <b style={{ color: "#f2ede1", fontWeight: 500 }}>out of scope</b>, or <b style={{ color: "#f2ede1", fontWeight: 500 }}>needs review</b>, with its reasoning attached. Borderline cases route to "needs review" so the final call is always yours.</span> },
  { q: "How fast is the change-order generator?", a: "About a minute. One click turns a flagged request into a professional PDF that references your signed snapshot, with a pre-written email ready to send and optional follow-ups if the client goes quiet." },
  { q: "Is there really a free plan?", a: "Yes — free forever, no card required. Two active projects and ten AI checks a month: enough to protect a real project and see whether the system fits how you work." },
];

export default function FAQ() {
  const [open, setOpen] = useState(null);

  return (
    <section style={{ padding: "0 0 108px", background: "#0e1216", position: "relative", zIndex: 1 }}>
      <div style={W}>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.22em", fontSize: "0.68rem", color: "#e0c489", display: "block", textAlign: "center", marginBottom: 20 }}>FAQ</span>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)", fontWeight: 500, letterSpacing: "-0.015em", lineHeight: 1.05, margin: "0 auto 48px", textAlign: "center", color: "#f2ede1" }}>
          Your questions, answered.
        </h2>
        <div style={{ maxWidth: 780, margin: "0 auto" }}>
          {faqs.map((faq, i) => (
            <div key={i} style={{ border: open === i ? "1px solid rgba(201,165,92,0.4)" : "1px solid #26303d", background: "#161d27", marginBottom: 13, borderRadius: 6, transition: "border-color 0.2s" }}>
              <button onClick={() => setOpen(open === i ? null : i)}
                style={{ width: "100%", padding: "22px 26px", fontFamily: "'Fraunces', serif", fontWeight: 500, fontSize: "1.14rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, background: "none", border: "none", cursor: "pointer", textAlign: "left", color: "#f2ede1" }}>
                {faq.q}
                <span style={{ color: "#c9a55c", fontSize: "1.3rem", transition: "transform 0.25s", transform: open === i ? "rotate(45deg)" : "none", flexShrink: 0, lineHeight: 1 }}>+</span>
              </button>
              {open === i && (
                <div style={{ padding: "0 26px 24px", fontFamily: "'Outfit', sans-serif", color: "#aab4c0", fontSize: "0.99rem", fontWeight: 300, lineHeight: 1.65 }}>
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