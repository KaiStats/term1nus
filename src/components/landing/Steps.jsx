import React from "react";

export default function Steps() {
  const steps = [
    { n: "01", meta: "STEP ONE", title: "Lock the scope with a client-signed snapshot", desc: "Before work begins, send a crystal-clear document: what's included, what's not. They sign it digitally. Now you both have skin in the game." },
    { n: "02", meta: "STEP TWO", title: "Forward client requests. AI flags the extras.", desc: "Client emails a 'quick add-on'? Forward it. Term1nus reads it, compares it to the snapshot, and auto-classifies: in-scope or billable creep." },
    { n: "03", meta: "STEP THREE", title: "One-click change orders. Get paid for the extra.", desc: "AI drafts the change order in your tone. You review, send, and track. 73% of clients approve within 48 hours when the scope was signed upfront." },
  ];

  return (
    <section id="how">
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow">How it works</span>
          <h2>Three steps to <span className="grad">scope security</span></h2>
        </div>
        <div className="steps reveal">
          {steps.map((step, i) => (
            <div key={i} className="step" data-d={i + 1}>
              <div className="n">{step.n}</div>
              <div>
                <div className="meta">{step.meta}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}