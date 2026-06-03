import React from "react";

export default function ProblemSection() {
  const quotes = [
    "Can we add one more page?",
    "This should only take a minute.",
    "While you're in there...",
    "Can you make a few quick revisions?",
  ];

  return (
    <section>
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow">The problem</span>
          <h2>Scope Creep Is <span className="fire-grad">Expensive</span></h2>
          <p>Every freelancer hears these phrases. Individually they're small. Collectively they cost thousands.</p>
        </div>
        <div className="quotes-grid reveal">
          {quotes.map((quote, i) => (
            <div key={i} className="quote-card" data-d={i + 1}>
              <div className="quote-mark">"</div>
              <p>{quote}</p>
            </div>
          ))}
        </div>
        <style>{`
          .quotes-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; margin-top: 42px; }
          .quote-card { background: rgba(255,255,255,0.02); border: 1px solid var(--line); border-radius: 16px; padding: 24px 22px; position: relative; transition: 0.3s; }
          .quote-card:hover { border-color: rgba(255,122,24,0.3); background: rgba(255,122,24,0.04); transform: translateY(-3px); }
          .quote-mark { position: absolute; top: 14px; left: 18px; font-family: var(--disp); font-size: 42px; line-height: 1; color: var(--fire); opacity: 0.3; }
          .quote-card p { font-family: var(--body); font-size: 15px; color: var(--text); font-weight: 500; line-height: 1.5; position: relative; z-index: 1; }
          @media (max-width: 900px) {
            .quotes-grid { grid-template-columns: repeat(2, 1fr) !important; }
          }
        `}</style>
      </div>
    </section>
  );
}