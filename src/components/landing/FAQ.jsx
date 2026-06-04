import React, { useState } from "react";

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      q: "Client won't sign the snapshot?",
      a: "Most do. Framed as \"I want to make sure we're both on the same page,\" it reads as professionalism, not distrust. The client who refuses just told you something important before you've worked a single hour."
    },
    {
      q: "Can I import active projects?",
      a: "Yes — you can create a Scope Snapshot for a project already in progress. It captures the boundary from this point forward."
    },
    {
      q: "How accurate is the AI?",
      a: "Three-way classification: in scope, out of scope, or needs review. Ambiguous requests go to needs review so the final call is always yours. It won't confidently misfire on a genuine edge case."
    },
    {
      q: "Hit my monthly limit?",
      a: "You'll see a warning before you hit it. Upgrade anytime — your data stays intact."
    },
    {
      q: "Do clients pay online?",
      a: "Yes on Knight and Queen. Stripe payment links are included in every change order so clients can approve and pay in one step."
    },
    {
      q: "Have to connect email?",
      a: "No. You can paste text, forward an email, drop a voice note, or upload a screenshot. Term1nus reads all of them."
    }
  ];

  return (
    <section className="faq-section" id="faq">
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