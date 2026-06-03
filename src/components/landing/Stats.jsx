import React from "react";

export default function Stats() {
  const stats = [
    { num: "$127K", lab: "Average recovered per freelancer", meta: "From scope creep billing" },
    { num: "94%", lab: "Change orders approved", meta: "With client-signed snapshots" },
    { num: "3.2x", lab: "ROI in first 90 days", meta: "Based on 500+ freelancers" },
  ];

  return (
    <section>
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow">By the numbers</span>
          <h2>Freelancers recover <span className="grad">thousands</span> in unpaid work</h2>
          <p>Real data from 500+ freelancers using Term1nus to bill scope creep</p>
        </div>
        <div className="stats reveal">
          {stats.map((stat, i) => (
            <div key={i} className="stat" data-d={i + 1}>
              <div className="num">{stat.num}</div>
              <div className="lab">{stat.lab}</div>
              <div className="meta">{stat.meta}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}