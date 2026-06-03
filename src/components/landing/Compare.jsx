import React from "react";

export default function Compare() {
  return (
    <section>
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow">The difference</span>
          <h2>Without Term1nus vs <span className="grad">with Term1nus</span></h2>
        </div>
        <div className="compare reveal">
          <div className="col bad">
            <div className="tag">Without scope protection</div>
            <h3>The freelance trap</h3>
            <ul>
              <li><span className="m">✕</span> Client requests "small adds" via email</li>
              <li><span className="m">✕</span> You say yes to keep them happy</li>
              <li><span className="m">✕</span> 15 hours later — unpaid</li>
              <li><span className="m">✕</span> Too awkward to mention money</li>
              <li><span className="m">✕</span> Project drifts. Margin dies.</li>
            </ul>
          </div>
          <div className="col good">
            <div className="tag">With Term1nus</div>
            <h3>Scope security</h3>
            <ul>
              <li><span className="m">✓</span> Client signs snapshot upfront</li>
              <li><span className="m">✓</span> AI flags out-of-scope requests</li>
              <li><span className="m">✓</span> One-click change order: +$2,400</li>
              <li><span className="m">✓</span> Client approves (they signed it)</li>
              <li><span className="m">✓</span> You get paid. Relationship intact.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}