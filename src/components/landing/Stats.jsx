import React from "react";

export default function Stats() {
  const stats = [
    { num: "$1,240", lab: "Average recovered in first 30 days", meta: "From identifying out-of-scope requests" },
    { num: "94%", lab: "Change orders approved", meta: "When backed by signed snapshots" },
    { num: "17", lab: "Out-of-scope requests caught", meta: "Per freelancer per month on average" },
  ];

  return (
    <section>
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow">Proof it works</span>
          <h2>Real freelancers. <span className="grad">Real recoveries</span>.</h2>
          <p>Data from 500+ freelancers using Term1nus to stop giving work away for free</p>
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