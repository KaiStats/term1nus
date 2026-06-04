import React from "react";

export default function Compare() {
  return (
    <section className="compare-section">
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow">The Difference</span>
          <h2>Without vs. <span className="grad">With Term1nus</span></h2>
        </div>
        <div className="compare">
          <div className="col bad reveal" data-d="1">
            <div className="tag">Without Term1nus</div>
            <h3>The bleed</h3>
            <ul>
              <li>
                <span className="m">✕</span>
                <span>Client emails a "small add"</span>
              </li>
              <li>
                <span className="m">✕</span>
                <span>You say yes to stay likable</span>
              </li>
              <li>
                <span className="m">✕</span>
                <span>15 hours later you realize it was free</span>
              </li>
              <li>
                <span className="m">✕</span>
                <span>Too awkward to raise money now</span>
              </li>
              <li>
                <span className="m">✕</span>
                <span>Margin bleeds out, quietly</span>
              </li>
            </ul>
          </div>
          <div className="col good reveal" data-d="2">
            <div className="tag">With Term1nus</div>
            <h3>The boundary</h3>
            <ul>
              <li>
                <span className="m">✓</span>
                <span>Client signs the scope upfront</span>
              </li>
              <li>
                <span className="m">✓</span>
                <span>AI flags the out-of-scope ask instantly</span>
              </li>
              <li>
                <span className="m">✓</span>
                <span>One-click change order</span>
              </li>
              <li>
                <span className="m">✓</span>
                <span>They approve (they already agreed to the line they're crossing)</span>
              </li>
              <li>
                <span className="m">✓</span>
                <span>You get paid, and they still like you</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <style>{`
        .compare-section { padding: 80px 0; }
        .compare { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
        .col { 
          border-radius: 20px; 
          padding: 30px 28px; 
          position: relative; 
          opacity: 0;
          transform: translateY(26px);
          transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        .col.in { opacity: 1; transform: none; }
        .col.bad { 
          border: 1px solid rgba(255,84,112,0.18); 
          background: linear-gradient(165deg, rgba(255,84,112,0.05), rgba(255,255,255,0.01)); 
          opacity: 0.92; 
        }
        .col.good { 
          border: 1px solid rgba(43,214,255,0.3); 
          background: linear-gradient(165deg, rgba(43,214,255,0.07), rgba(255,122,24,0.04)); 
          box-shadow: 0 30px 80px -40px rgba(43,214,255,0.5); 
        }
        .col .tag { 
          font-family: var(--body); 
          font-size: 11px; 
          letter-spacing: 0.12em; 
          text-transform: uppercase; 
          margin-bottom: 8px; 
          font-weight: 600; 
        }
        .col.bad .tag { color: var(--rose); }
        .col.good .tag { color: var(--cyan); }
        .col h3 { 
          font-size: 23px; 
          margin-bottom: 22px; 
          color: var(--text);
        }
        .col ul { 
          list-style: none; 
          display: flex; 
          flex-direction: column; 
          gap: 14px; 
        }
        .col li { 
          display: flex; 
          gap: 12px; 
          font-size: 15px; 
          color: var(--muted); 
          line-height: 1.4; 
        }
        .col.good li { color: #d5dcf0; }
        .col li .m { 
          flex: none; 
          width: 22px; 
          height: 22px; 
          border-radius: 6px; 
          display: grid; 
          place-items: center; 
          font-size: 12px; 
          margin-top: 1px; 
        }
        .col.bad li .m { 
          color: var(--rose); 
          background: rgba(255,84,112,0.12); 
        }
        .col.good li .m { 
          color: var(--gold); 
          background: rgba(255,122,24,0.14); 
        }
        @media (max-width: 900px) {
          .compare { grid-template-columns: 1fr; }
        }
      `}</style>
    </section>
  );
}