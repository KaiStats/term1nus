import React from "react";

export default function Stats() {
  const stats = [
    { num: "$1,240", label: "Recovered per freelancer in their first 30 days", meta: "Early cohort data" },
    { num: "94%", label: "Of change orders get approved when a signed snapshot backs them", meta: "Approval rate" },
    { num: "17/mo", label: "Out-of-scope asks flagged per freelancer — work that used to vanish unbilled", meta: "Average volume" },
  ];

  return (
    <section className="stats-section">
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow fire">Proof</span>
          <h2>We're 4 months in. Here's what the <span className="grad">first cohort</span> is seeing.</h2>
          <p>Small sample, real money. We'd rather show you the truth than a fake number.</p>
        </div>
        <div className="stats">
          {stats.map((stat, i) => (
            <div key={i} className="stat reveal" data-d={i + 1}>
              <div className="num">{stat.num}</div>
              <div className="lab">{stat.label}</div>
              <div className="meta">{stat.meta}</div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .stats-section { padding: 80px 0; }
        .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
        .stat { 
          border: 1px solid var(--line); 
          border-radius: 18px; 
          padding: 30px 26px; 
          background: linear-gradient(165deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01)); 
          position: relative; 
          overflow: hidden;
          opacity: 0;
          transform: translateY(26px);
          transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        .stat[data-d="1"] { transition-delay: 0.08s; }
        .stat[data-d="2"] { transition-delay: 0.16s; }
        .stat[data-d="3"] { transition-delay: 0.24s; }
        .stat.in { opacity: 1; transform: none; }
        .stat::before { 
          content: ''; 
          position: absolute; 
          top: 0; 
          left: 0; 
          width: 100%; 
          height: 2px; 
          background: linear-gradient(90deg, var(--cyan), var(--fire)); 
        }
        .stat .num { 
          font-family: var(--disp); 
          font-weight: 700; 
          font-size: 46px; 
          line-height: 1; 
          margin-bottom: 6px; 
        }
        .stat:nth-child(1) .num { color: var(--gold); }
        .stat:nth-child(2) .num { color: var(--cyan); }
        .stat:nth-child(3) .num { 
          background: linear-gradient(100deg, var(--cyan), var(--gold)); 
          -webkit-background-clip: text; 
          background-clip: text; 
          color: transparent; 
        }
        .stat .lab { 
          font-size: 14.5px; 
          color: var(--muted); 
          margin-bottom: 14px; 
          min-height: 42px; 
          line-height: 1.4;
        }
        .stat .meta { 
          font-family: var(--body); 
          font-size: 11px; 
          letter-spacing: 0.1em; 
          color: var(--dim); 
          text-transform: uppercase; 
          font-weight: 600; 
        }
        @media (max-width: 900px) {
          .stats { grid-template-columns: 1fr; }
        }
      `}</style>
    </section>
  );
}