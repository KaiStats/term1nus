import React from "react";

export default function HowItWorks() {
  return (
    <section id="how" style={{ padding: "96px 0" }}>
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">How it works</span>
          <h2>Five steps to <span className="grad">getting paid</span></h2>
        </div>
        <div className="steps">
          {[
            {
              n: "1",
              meta: "Lock the scope",
              title: "Define what's in. Client signs the Scope Snapshot before work starts.",
            },
            {
              n: "2",
              meta: "Forward the chaos",
              title: "Emails, voice notes, screenshots — drop them in. Term1nus reads all of it.",
            },
            {
              n: "3",
              meta: "AI draws the line",
              title: "Every request gets checked against what they signed.",
            },
            {
              n: "4",
              meta: "One click, one change order",
              title: "Professional PDF with line items, pricing, and a ready-to-send email.",
            },
            {
              n: "5",
              meta: "They approve, you get paid",
              title: "Stripe link included. No speech required — they already signed the line.",
            },
          ].map((step, i) => (
            <div key={i} className="step reveal" data-d={i + 1}>
              <div className="n">{step.n}</div>
              <div>
                <div className="meta">{step.meta}</div>
                <h3>{step.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .steps { display: flex; flex-direction: column; gap: 18px; }
        .step { 
          display: grid; 
          grid-template-columns: auto 1fr; 
          gap: 28px; 
          align-items: start; 
          border: 1px solid var(--line); 
          border-radius: 20px; 
          padding: 30px 32px; 
          background: linear-gradient(120deg, rgba(255,255,255,0.03), transparent); 
          transition: 0.3s; 
        }
        .step:hover { 
          border-color: rgba(43,214,255,0.3); 
          background: linear-gradient(120deg, rgba(43,214,255,0.06), transparent); 
        }
        .step .n { 
          font-family: var(--disp); 
          font-weight: 800; 
          font-size: 54px; 
          line-height: 1; 
          background: linear-gradient(150deg, var(--cyan), var(--fire)); 
          -webkit-background-clip: text; 
          background-clip: text; 
          color: transparent; 
          min-width: 72px; 
          letter-spacing: -0.02em; 
        }
        .step .meta { 
          font-family: var(--body); 
          font-size: 11px; 
          letter-spacing: 0.12em; 
          text-transform: uppercase; 
          color: var(--cyan); 
          margin-bottom: 8px; 
          font-weight: 600; 
        }
        .step h3 { 
          font-size: 23px; 
          margin-bottom: 10px; 
        }
        @media (max-width: 900px) {
          .step { grid-template-columns: 1fr; gap: 8px; }
          .step .n { font-size: 42px; min-width: 54px; }
        }
      `}</style>
    </section>
  );
}