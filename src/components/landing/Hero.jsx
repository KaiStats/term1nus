import React, { useState } from "react";
import { base44 } from "@/api/base44Client";

export default function Hero() {
  const [activeChip, setActiveChip] = useState(1);
  const [scanning, setScanning] = useState(false);
  const [verdict, setVerdict] = useState(null);

  const handleStart = async () => {
    const authed = await base44.auth.isAuthenticated();
    if (authed) {
      window.location.href = "/onboarding";
    } else {
      base44.auth.redirectToLogin("/");
    }
  };

  const runScan = () => {
    setScanning(true);
    setVerdict(null);
    setTimeout(() => {
      setScanning(false);
      setVerdict(activeChip === 1 ? "out" : "in");
    }, 1200);
  };

  const chips = [
    { id: 1, text: "Add dark mode", verdict: "out", hours: "6–8", value: "$1,200–1,600" },
    { id: 2, text: "Mobile responsive", verdict: "in", hours: null, value: null },
    { id: 3, text: "SEO optimization", verdict: "out", hours: "4–5", value: "$800–1,000" },
  ];

  const activeData = chips.find(c => c.id === activeChip);

  return (
    <section className="hero">
      <div className="wrap">
        <div className="hero-grid">
          <div>
            <h1>
              You didn't quote 40 hours of free work.
              <br />
              So stop <span className="fire-grad">delivering it</span>.
            </h1>
            <p className="lede">
              Term1nus catches every out-of-scope request the moment it lands, turns it into a signed change order in one click, and gets you paid — without the conversation you've been avoiding.
            </p>
            <div className="hero-cta">
              <button className="btn btn-primary" onClick={handleStart}>
                Catch My First Scope Creep — Free
              </button>
              <button className="btn btn-ghost">
                See the 90-second demo →
              </button>
            </div>
            <div className="pills">
              <span className="pill"><span className="pc">✓</span> No card required</span>
              <span className="pill"><span className="pc">✓</span> Free trial on Knight — no credit card required to start</span>
              <span className="pill"><span className="pc">✓</span> Cancel anytime</span>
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
                  {chips.map((chip) => (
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
                  <button 
                    className="v-btn slide" 
                    onClick={() => { 
                      const next = activeChip === 3 ? 1 : activeChip + 1;
                      setActiveChip(next); 
                      setVerdict(null); 
                    }}
                  >
                    Try another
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
                          <b>{activeData.text}</b> wasn't in the signed snapshot.
                          <br />
                          Estimated: <b>{activeData.hours} hours</b> · <b>{activeData.value}</b>
                        </>
                      ) : (
                        <>
                          <b>{activeData.text}</b> was included in the original scope.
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