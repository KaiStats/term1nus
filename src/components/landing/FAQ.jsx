import React, { useState } from "react";

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      q: "Client won't sign the snapshot?",
      a: "Then you've learned something important before you've done the work. You can still run Term1nus manually, but the signature is the leverage — we'd push to only take clients who'll sign."
    },
    {
      q: "Can I import active projects?",
      a: "Yes. Snapshot anything mid-flight, anytime."
    },
    {
      q: "How accurate is the AI?",
      a: "Sharp when your snapshot is specific. It never sends anything alone — it flags, you decide."
    },
    {
      q: "Hit my monthly limit?",
      a: "Upgrade in one click or buy a top-up. You'll never miss a flag."
    },
    {
      q: "Do clients pay online?",
      a: "Every change order ships with a Stripe link. They tap, you're paid."
    },
    {
      q: "Have to connect email?",
      a: "No — but linking Gmail/Outlook makes capture automatic, so nothing slips by."
    }
  ];

  return (
    <section className="faq-section">
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow">FAQ</span>
          <h2>Common <span className="grad">questions</span></h2>
        </div>
        <div className="faq">
          {faqs.map((faq, i) => (
            <div 
              key={i} 
              className={`fitem ${openIndex === i ? "open" : ""} reveal`}
              data-d={i + 1}
            >
              <div className="fq" onClick={() => setOpenIndex(openIndex === i ? null : i)}>
                <span>{faq.q}</span>
                <span className="ind">+</span>
              </div>
              <div className="fa">
                <div>{faq.a}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .faq-section { padding: 80px 0; }
        .faq { 
          max-width: 780px; 
          margin: 0 auto; 
          display: flex; 
          flex-direction: column; 
          gap: 12px; 
        }
        .fitem { 
          border: 1px solid var(--line); 
          border-radius: 14px; 
          background: rgba(255,255,255,0.025); 
          overflow: hidden; 
          transition: 0.25s;
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.25s, background 0.25s;
        }
        .fitem[data-d="1"] { transition-delay: 0.08s; }
        .fitem[data-d="2"] { transition-delay: 0.16s; }
        .fitem[data-d="3"] { transition-delay: 0.24s; }
        .fitem[data-d="4"] { transition-delay: 0.32s; }
        .fitem[data-d="5"] { transition-delay: 0.40s; }
        .fitem[data-d="6"] { transition-delay: 0.48s; }
        .fitem.in { opacity: 1; transform: none; }
        .fitem.open { 
          border-color: rgba(43,214,255,0.35); 
          background: rgba(43,214,255,0.04); 
        }
        .fq { 
          display: flex; 
          align-items: center; 
          justify-content: space-between; 
          gap: 18px; 
          padding: 20px 24px; 
          cursor: pointer; 
          font-family: var(--body); 
          font-weight: 600; 
          font-size: 16px; 
          color: var(--text);
        }
        .fq .ind { 
          font-size: 22px; 
          color: var(--cyan); 
          transition: 0.3s; 
          flex: none; 
        }
        .fitem.open .fq .ind { 
          transform: rotate(45deg); 
        }
        .fa { 
          max-height: 0; 
          overflow: hidden; 
          transition: max-height 0.35s ease; 
          color: var(--muted); 
          font-size: 15px; 
        }
        .fitem.open .fa { 
          max-height: 500px; 
        }
        .fa div { 
          padding: 0 24px 22px; 
          line-height: 1.6; 
        }
      `}</style>
    </section>
  );
}