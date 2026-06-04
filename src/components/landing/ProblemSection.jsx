import React from "react";

export default function ProblemSection() {
  const scripts = [
    "\"Can we add one more page?\"",
    "\"Quick revision?\"",
    "\"While you're in there…\"",
    "\"This'll only take a sec.\"",
  ];

  return (
    <section className="problem">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">The Problem</span>
          <h2>"Just one small thing" is a <span className="fire-grad">full-time job</span> you're not billing for.</h2>
        </div>
        <div className="problem-grid reveal">
          <div className="problem-left">
            <p style={{ fontSize: "17.5px", lineHeight: 1.6, color: "var(--muted)" }}>
              You already know the script. Each one's too small to fight over. 
              <br /><br />
              <b style={{ color: "var(--text)" }}>That's the trap.</b> They're not asking for one favor — 
              they're asking for forty, one at a time, and betting you won't count.
              <br /><br />
              <span className="grad" style={{ fontWeight: 600 }}>Term1nus counts.</span>
            </p>
          </div>
          <div className="problem-right">
            <div className="script-cards">
              {scripts.map((script, i) => (
                <div key={i} className="script-card" data-d={i + 1}>
                  <span className="script-text">{script}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .problem { padding: 80px 0; }
        .problem-grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 54px; align-items: center; }
        .problem-left { max-width: 580px; }
        .script-cards { display: flex; flex-direction: column; gap: 14px; }
        .script-card { 
          background: linear-gradient(165deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01)); 
          border: 1px solid var(--line); 
          border-radius: 14px; 
          padding: 22px 26px;
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 0.6s ease, transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        .script-card[data-d="1"] { transition-delay: 0.1s; }
        .script-card[data-d="2"] { transition-delay: 0.2s; }
        .script-card[data-d="3"] { transition-delay: 0.3s; }
        .script-card[data-d="4"] { transition-delay: 0.4s; }
        .script-card.in { opacity: 1; transform: none; }
        .script-text { 
          font-family: var(--body); 
          font-size: 15.5px; 
          color: var(--muted); 
          font-style: italic;
        }
        @media (max-width: 900px) {
          .problem-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </section>
  );
}