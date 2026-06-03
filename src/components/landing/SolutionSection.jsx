import React from "react";

export default function SolutionSection() {
  const steps = [
    { num: 1, title: "Create a signed scope snapshot", desc: "Define what's included and what's not. Client signs it upfront — no ambiguity." },
    { num: 2, title: "Forward client requests", desc: "Email, voice note, or screenshot. Term1nus captures every request automatically." },
    { num: 3, title: "AI flags out-of-scope work", desc: "Each request is analyzed against the signed snapshot. You'll know instantly what's billable." },
    { num: 4, title: "One-click change order", desc: "Professional PDF generated automatically. Pricing, line items, and email template included." },
    { num: 5, title: "Client approves and pays", desc: "No awkward conversations. They signed the scope — approval feels natural. Stripe payment link included." },
  ];

  return (
    <section>
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow">How it works</span>
          <h2>Meet Your <span className="grad">Scope Protection</span> System</h2>
          <p>Five steps from scope creep to recovered revenue. No conflict. No lost money.</p>
        </div>
        <div className="steps reveal">
          {steps.map((step, i) => (
            <div key={i} className="step" data-d={i + 1}>
              <div className="n">{step.num}</div>
              <div>
                <div className="meta">Step {step.num}</div>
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