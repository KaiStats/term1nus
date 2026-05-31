import React from "react";

const testimonials = [
  {
    amount: "$2,800",
    quote: "The Scope Snapshot shut it down instantly. Client tried to sneak in a full website redesign on a branding project.",
    author: "Alex R.",
    role: "Freelance Designer",
    initials: "AR",
    color: "from-primary/20 to-primary/5",
    border: "border-primary/20",
  },
  {
    amount: "$5,100",
    quote: "I was eating $1,000+ per project in unpaid revisions. My effective rate went up 30% in my first 3 months.",
    author: "Priya M.",
    role: "Web Developer",
    initials: "PM",
    color: "from-secondary/20 to-secondary/5",
    border: "border-secondary/20",
  },
  {
    amount: "$1,400",
    quote: "The bigger win is I feel in control. I stopped dreading client messages. That alone is worth it.",
    author: "James T.",
    role: "Copywriter",
    initials: "JT",
    color: "from-emerald-500/15 to-emerald-500/5",
    border: "border-emerald-500/20",
  },
  {
    amount: "$3,600",
    quote: "Client actually thanked me for being organized. Then we didn't have a single scope argument the entire project.",
    author: "Sofia L.",
    role: "Brand Consultant",
    initials: "SL",
    color: "from-amber-500/15 to-amber-500/5",
    border: "border-amber-500/20",
  },
  {
    amount: "$2,200",
    quote: "Used to say yes to everything and resent my clients. Term1nus changed my whole relationship with client work.",
    author: "Marcus K.",
    role: "UX Designer",
    initials: "MK",
    color: "from-rose-500/15 to-rose-500/5",
    border: "border-rose-500/20",
  },
  {
    amount: "$1,900",
    quote: "The change order generator is so professional my client didn't even blink — just approved it and paid.",
    author: "Dana W.",
    role: "Marketing Consultant",
    initials: "DW",
    color: "from-cyan-500/15 to-cyan-500/5",
    border: "border-cyan-500/20",
  },
];

export default function SocialProof() {
  return (
    <section className="py-28 px-4">
      <div className="max-w-6xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest">Real results</p>
          <h2 className="text-4xl md:text-5xl font-black text-white">
            Scope security pays for itself.
          </h2>
          <p className="text-white/50 text-lg">
            Average user recovers <span className="text-white font-bold">$4,200/year</span> — that's real work they used to do for free.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className={`bg-gradient-to-br ${t.color} border ${t.border} rounded-2xl p-7 space-y-5 hover:scale-[1.01] transition-transform duration-200`}
            >
              <p className="text-3xl font-black text-white">{t.amount} <span className="text-white/40 text-base font-normal">recovered</span></p>
              <p className="text-white/75 leading-relaxed text-[15px]">
                "{t.quote}"
              </p>
              <div className="flex items-center gap-3 pt-2 border-t border-white/8">
                <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-xs">{t.initials}</span>
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{t.author}</p>
                  <p className="text-white/40 text-xs">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}