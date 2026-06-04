import React from "react";

export default function Scenarios() {
  const receipts = [
    {
      ctx: "Web redesign",
      title: "\"Add basic SEO\"",
      desc: "Snapshot covered design only. Client approved the change order.",
    },
    {
      ctx: "Mobile app",
      title: "Quoted iOS. Client wanted Android.",
      desc: "Snapshot proved it wasn't in scope. Separate project quoted.",
    },
    {
      ctx: "Brand identity",
      title: "Logo in, social kit out.",
      desc: "Client signed the snapshot. Social media billed separately.",
    },
  ];

  return (
    <section className="scenarios-section">
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow fire">Examples</span>
          <h2>Common <span className="fire-grad">scope disputes</span></h2>
          <p>These scenarios happen daily. Term1nus catches them before they become unpaid work.</p>
        </div>
        <div className="scen">
          {receipts.map((r, i) => (
            <div key={i} className="scard reveal" data-d={i + 1}>
              <div className="ctx">{r.ctx}</div>
              <h3>{r.title}</h3>
              <p>{r.desc}</p>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .scenarios-section { padding: 80px 0; }
        .scen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
        .scard { 
          border: 1px solid var(--line); 
          border-radius: 18px; 
          padding: 28px 26px; 
          background: linear-gradient(165deg, rgba(255,255,255,0.03), rgba(255,255,255,0.005)); 
          transition: 0.3s;
          opacity: 0;
          transform: translateY(26px);
          transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.3s, transform 0.3s;
        }
        .scard.in { opacity: 1; transform: none; }
        .scard:hover { 
          transform: translateY(-4px); 
          border-color: rgba(255,122,24,0.35); 
          box-shadow: 0 30px 60px -30px rgba(255,122,24,0.4); 
        }
        .scard .ctx { 
          font-family: var(--body); 
          font-size: 11px; 
          letter-spacing: 0.1em; 
          text-transform: uppercase; 
          color: var(--gold); 
          margin-bottom: 14px; 
          font-weight: 600; 
        }
        .scard h3 { 
          font-size: 20px; 
          margin-bottom: 11px; 
          color: var(--text); 
        }
        .scard p { 
          font-size: 14.5px; 
          color: var(--muted); 
          line-height: 1.5;
        }
        @media (max-width: 900px) {
          .scen { grid-template-columns: 1fr; }
        }
      `}</style>
    </section>
  );
}