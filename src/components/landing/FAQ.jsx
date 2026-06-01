import React, { useState } from "react";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

const faqs = [
  {
    q: "How is this different from the contract template I already have?",
    a: "Templates fail because clients don't read them — they skim, forget, and ask for extras anyway. A Scope Snapshot is short, signed, and dated, so it actually gets read. And unlike a static document, Term1nus actively checks every new request against it and turns out-of-scope asks into change orders. The template is paperwork. Term1nus is enforcement.",
  },
  {
    q: "Won't a scope snapshot make me look combative to clients?",
    a: "The opposite. Vague expectations are what damage client relationships — the awkward 'I thought that was included' moments. A clear, signed snapshot at kickoff sets professional expectations both sides respect. Clients consistently report the clarity makes the relationship cleaner, not tenser.",
  },
  {
    q: "What exactly is a Scope Snapshot?",
    a: "It's what you both agree to before the project starts — a short, client-signed checklist of what IS and ISN'T included. You build it in about two minutes from a designer template, send it for a signature, and from then on every new request gets checked against it.",
  },
  {
    q: "Is Term1nus a legal contract?",
    a: <span>No. Term1nus creates a clear, client-acknowledged, timestamped record of what's included and what isn't. That's powerful <b style={{ color: "#0a0a0b", fontWeight: 600 }}>leverage and documentation</b> for the conversation — it isn't legal advice or a replacement for a contract. Many users attach their snapshot to their existing agreement.</span>,
  },
  {
    q: "Will my client actually sign it?",
    a: `Most do. Framed as "I want to make sure we're both on the same page," it reads as professionalism, not distrust — and it removes ambiguity for them too. The occasional client who refuses just told you something important before you've worked a single hour.`,
  },
  {
    q: "How does the AI decide what's out of scope?",
    a: <span>When a request comes in — pasted, forwarded, spoken, or screenshotted — the AI checks it against what you signed and returns one of three calls: <b style={{ color: "#0a0a0b", fontWeight: 600 }}>in scope</b>, <b style={{ color: "#0a0a0b", fontWeight: 600 }}>out of scope</b>, or <b style={{ color: "#0a0a0b", fontWeight: 600 }}>needs review</b>, with its reasoning attached. Borderline cases route to "needs review" so the final call is always yours.</span>,
  },
  {
    q: "How fast is the change-order generator?",
    a: "About a minute. One click turns a flagged request into a professional PDF that references your signed snapshot, with a pre-written email ready to send and optional follow-ups if the client goes quiet.",
  },
  {
    q: "Is there really a free plan?",
    a: "Yes — free forever, no card required. Two active projects and ten AI checks a month: enough to protect a real project and see whether the system fits how you work.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState(null);

  return (
    <section style={{ padding: "108px 0", background: "#f4f0e8", borderTop: "1px solid #d8d0b8", position: "relative", zIndex: 1 }}>
      <div style={W}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase",
          letterSpacing: "0.22em", fontSize: "0.68rem", color: "#7a6520",
          display: "block", textAlign: "center", marginBottom: 20,
        }}>FAQ</span>

        <h2 style={{
          fontFamily: "'Fraunces', serif",
          fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)", fontWeight: 600,
          letterSpacing: "-0.015em", lineHeight: 1.05,
          margin: "0 auto 52px", textAlign: "center", color: "#0a0a0b",
        }}>
          Your questions, answered.
        </h2>

        <div style={{ maxWidth: 780, margin: "0 auto" }}>
          {faqs.map((faq, i) => (
            <div key={i} style={{
              border: open === i ? "1.5px solid #0a0a0b" : "1.5px solid #d8d0b8",
              background: "#fff", marginBottom: 10,
              transition: "border-color 0.2s",
            }}>
              <button onClick={() => setOpen(open === i ? null : i)}
                style={{
                  width: "100%", padding: "22px 26px",
                  fontFamily: "'Fraunces', serif", fontWeight: 500, fontSize: "1.1rem",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  gap: 16, background: "none", border: "none", cursor: "pointer",
                  textAlign: "left", color: "#0a0a0b",
                }}>
                {faq.q}
                <span style={{
                  color: "#c8442f", fontSize: "1.3rem",
                  transition: "transform 0.25s",
                  transform: open === i ? "rotate(45deg)" : "none",
                  flexShrink: 0, lineHeight: 1,
                }}>+</span>
              </button>
              {open === i && (
                <div style={{
                  padding: "0 26px 24px",
                  fontFamily: "'Outfit', sans-serif", color: "#3a3a3c",
                  fontSize: "0.99rem", fontWeight: 300, lineHeight: 1.65,
                }}>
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