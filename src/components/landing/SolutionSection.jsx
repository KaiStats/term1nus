import React from "react";

export default function SolutionSection() {
  const steps = [
    {
      meta: "Step 1",
      title: "Lock the scope",
      desc: "Define what's in. Client signs the Scope Snapshot before work starts."
    },
    {
      meta: "Step 2",
      title: "Forward the chaos",
      desc: "Emails, voice notes, screenshots — drop them in. Term1nus reads all of it."
    },
    {
      meta: "Step 3",
      title: "AI draws the line",
      desc: "Every request gets checked against what they signed."
    },
    {
      meta: "Step 4",
      title: "One click, one change order",
      desc: "Professional PDF with line items, pricing, and a ready-to-send email."
    },
    {
      meta: "Step 5",
      title: "They approve, you get paid",
      desc: "Stripe link included. No speech required — they already signed the line."
    }
  ];

  return (
    <section className="solution-section">
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow">How it works</span>
          <h2>Five steps to <span className="grad">getting paid</span></h2>
        </div>
        <div className="steps">
          {steps.map((step, i) => (
            <div key={i} className="step reveal" data-d={i + 1}>
              <div className="n">{i + 1}</div>
              <div>
                <div className="meta">{step.meta}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .solution-section { padding: 80px 0; }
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
          opacity: 0;
          transform: translateY(26px);
          transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.3s, background 0.3s;
        }
        .step[data-d="1"] { transition-delay: 0.08s; }
        .step[data-d="2"] { transition-delay: 0.16s; }
        .step[data-d="3"] { transition-delay: 0.24s; }
        .step[data-d="4"] { transition-delay: 0.32s; }
        .step[data-d="5"] { transition-delay: 0.40s; }
        .step.in { opacity: 1; transform: none; }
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
          color: var(--text);
        }
        .step p { 
          font-size: 15.5px; 
          color: var(--muted); 
          line-height: 1.5;
        }
        @media (max-width: 900px) {
          .step { grid-template-columns: 1fr; gap: 8px; }
          .step .n { font-size: 42px; min-width: 60px; }
        }
      `}</style>
    </section>
  );
}