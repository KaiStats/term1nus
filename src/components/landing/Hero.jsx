import React, { useState } from "react";

export default function Hero() {
  const [scanning, setScanning] = useState(false);
  const [activeChip, setActiveChip] = useState(1);
  const [verdict, setVerdict] = useState(null);

  const runScan = () => {
    setScanning(true);
    setVerdict(null);
    setTimeout(() => {
      setScanning(false);
      setVerdict(activeChip === 1 ? "out" : "in");
    }, 1000);
  };

  return (
    <section className="hero">
      <div className="wrap">
        <div className="hero-grid">
          <div>
            <span className="eyebrow">Revenue recovery platform</span>
            <h1>
              Stop Doing <span className="grad">Free Work</span>.<br />
              Get Paid for <span className="fire-grad">Every Request</span>.
            </h1>
            <p className="lede">
              Term1nus automatically detects out-of-scope client requests, generates change orders,
              and helps freelancers recover revenue that would otherwise be given away for free.
            </p>
            <div className="hero-cta">
              <button className="btn btn-primary">Start Free Trial</button>
              <button className="btn btn-ghost">See how it works</button>
            </div>
            <div className="pills">
              <span className="pill"><span className="pc">✓</span> Recover lost revenue</span>
              <span className="pill"><span className="pc">✓</span> No awkward conversations</span>
              <span className="pill"><span className="pc">✓</span> Free trial — no card</span>
            </div>
          </div>
          <div>
            <div className="demo">
              <div className="demo-in">
                <div className="demo-top">
                  <span className="demo-tag"><span className="dot" />Live scope check</span>
                  <span style={{ fontFamily: "var(--mono)", fontSize: "10.5px", color: "var(--dim)" }}>PROJECT: Website Redesign</span>
                </div>
                <div className="req-chips">
                  {[
                    { id: 1, text: "Add dark mode" },
                    { id: 2, text: "Mobile responsive" },
                    { id: 3, text: "SEO optimization" },
                  ].map((chip) => (
                    <button
                      key={chip.id}
                      className={`chip ${activeChip === chip.id ? "active" : ""}`}
                      onClick={() => { setActiveChip(chip.id); setVerdict(null); }}
                    >
                      {chip.text}
                    </button>
                  ))}
                </div>
                <div className={`msg ${scanning ? "scanning" : ""}`}>
                  <div className="scanline" />
                  <p className="who">Client email →</p>
                  <p className="txt">
                    {activeChip === 1 && "Hey, can we add dark mode to the site? Should be quick!"}
                    {activeChip === 2 && "Just confirming — the site will be mobile responsive, right?"}
                    {activeChip === 3 && "We'll need basic SEO setup included, correct?"}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "9px", marginTop: "14px" }}>
                  <button className="v-btn slide" onClick={() => { setActiveChip(activeChip === 1 ? 2 : 1); setVerdict(null); }}>
                    {activeChip === 1 ? "Try \"Mobile responsive\"" : "Try \"Dark mode\""}
                  </button>
                  <button className="v-btn go" onClick={runScan} disabled={scanning}>
                    {scanning ? "Scanning..." : "Run scope check"}
                  </button>
                </div>
                {verdict && (
                  <div className={`verdict ${verdict} show`}>
                    <div className="v-head">
                      <span className="ic">{verdict === "out" ? "⚠" : "✓"}</span>
                      {verdict === "out" ? "Out of scope" : "In scope"}
                    </div>
                    <p className="v-sub">
                      {verdict === "out" ? (
                        <>
                          <b>Dark mode</b> wasn't in the signed snapshot.
                          <br />
                          Estimated: <b>6–8 hours</b> · <b>$1,200–1,600</b>
                        </>
                      ) : (
                        <>
                          <b>Mobile responsive</b> was included in the original scope.
                          <br />
                          No additional charge.
                        </>
                      )}
                    </p>
                    <div className="v-act">
                      {verdict === "out" && (
                        <>
                          <button className="v-btn go">Create change order</button>
                          <button className="v-btn confirm">Mark as in-scope</button>
                        </>
                      )}
                      {verdict === "in" && (
                        <button className="v-btn confirm">Log as completed</button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}