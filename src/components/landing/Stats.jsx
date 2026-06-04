import React from "react";

export default function Stats() {
  return (
    <section className="stats-section">
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow fire">Beta</span>
          <h2>We're in beta. No inflated stats, no invented recovery stories.</h2>
          <p className="beta-honesty">
            What we can tell you: one recovered change order at your rate covers a year of Knight.
            <br />
            Try it free and run the number yourself.
          </p>
        </div>
      </div>
      <style>{`
        .stats-section { padding: 80px 0; }
        .beta-honesty {
          font-size: 18px;
          color: var(--muted);
          max-width: 680px;
          margin: 0 auto;
          line-height: 1.6;
        }
        @media (max-width: 900px) {
          .beta-honesty { font-size: 16px; }
        }
      `}</style>
    </section>
  );
}