import React from "react";

const logos = ["Dribbble", "Toptal", "Fiverr Pro", "99designs", "Upwork", "Contra"];

export default function SocialProof() {
  return (
    <section className="bg-slate-950 px-6 py-12 border-t border-white/5">
      <div className="max-w-2xl mx-auto text-center">
        <p className="text-white/30 text-sm mb-8">Trusted by freelancers from...</p>
        <div className="flex flex-wrap justify-center gap-6">
          {logos.map((logo) => (
            <div
              key={logo}
              className="bg-slate-900 border border-white/5 rounded-xl px-5 py-3 text-white/30 text-sm font-semibold"
            >
              {logo}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}