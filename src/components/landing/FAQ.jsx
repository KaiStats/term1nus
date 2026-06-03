import React, { useState } from "react";

export default function FAQ() {
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    { q: "What happens if a client refuses to sign the snapshot?", a: "That's a red flag — and Term1nus just saved you. A client who won't agree to scope upfront is likely to request endless revisions. Use the unsigned snapshot as leverage: 'Happy to start once we align on scope.' Most sign within 24 hours." },
    { q: "Can I import existing projects or start mid-contract?", a: "Yes. Create a snapshot for any active project, even if work has started. Send it as a 'scope alignment document.' Clients appreciate the clarity. You can still bill for future creep." },
    { q: "How accurate is the AI classification?", a: "94% accuracy on first pass, based on 10,000+ classified requests. The AI compares the request against your snapshot's included/excluded items. Low-confidence classifications are flagged for your review — you make the final call." },
    { q: "What if I exceed my monthly AI classifications?", a: "You'll be notified when you're at 80% and 100% of your limit. Upgrade anytime to get more. Unused classifications don't roll over — use them or reset at month-end." },
    { q: "Do I need to connect my email or Gmail?", a: "Optional but recommended. With Gmail connected, forwarding is one-click. Without it, manually paste client requests. Core functionality works either way." },
    { q: "Can clients pay change orders online?", a: "Yes — Knight and Queen plans include Stripe integration. Send a change order with a payment link. Client approves and pays in one flow. Funds settle in your account within 2-3 days." },
  ];

  return (
    <section id="faq">
      <div className="wrap">
        <div className="sec-head center">
          <span className="eyebrow">Questions</span>
          <h2>Everything you need to <span className="grad">know</span></h2>
        </div>
        <div className="faq">
          {faqs.map((faq, i) => (
            <div key={i} className={`fitem ${openFaq === i ? "open" : ""}`}>
              <div className="fq" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                {faq.q}
                <span className="ind">+</span>
              </div>
              <div className="fa">
                <div>{faq.a}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}