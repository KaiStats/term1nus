import React from "react";

export default function Scenarios() {
  const scenarios = [
    { ctx: "WEB DESIGN PROJECT", title: "SEO Optimization", desc: "Client asks for 'basic SEO' — but your contract only covers design. Snapshot flags it. Change order sent. $2,400 recovered." },
    { ctx: "MOBILE APP BUILD", title: "Android Version", desc: "You quoted iOS only. Now they want Android. Snapshot shows 'iOS only'. Change order: +$18K. Approved in 2 days." },
    { ctx: "BRAND IDENTITY", title: "Social Media Kit", desc: "Logo was included. Instagram templates weren't. Snapshot proves it. Additional $3,200 invoice paid same week." },
  ];

  return (
    <section>
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow fire">Real scenarios</span>
          <h2>Where freelancers <span className="fire-grad">recover revenue</span></h2>
        </div>
        <div className="scen reveal">
          {scenarios.map((s, i) => (
            <div key={i} className="scard" data-d={i + 1}>
              <div className="ctx">{s.ctx}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}