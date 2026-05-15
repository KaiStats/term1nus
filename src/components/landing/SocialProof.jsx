import React from "react";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Alex R.",
    role: "Freelance Designer",
    amount: "$2,800",
    quote: "Terminus saved me $2,800 on a single branding project. The client tried to sneak in a full website — the Scope Snapshot shut it down instantly.",
    avatar: "AR",
  },
  {
    name: "Priya M.",
    role: "Web Developer",
    amount: "$5,100",
    quote: "I was eating $1,000+ per project in unpaid revisions. Terminus saved me $5,100 in my first 3 months. My rate effectively went up 30%.",
    avatar: "PM",
  },
  {
    name: "James T.",
    role: "Copywriter",
    amount: "$1,400",
    quote: "Terminus saved me $1,400 in 6 weeks. But honestly the bigger win is I feel in control. I stopped dreading client messages.",
    avatar: "JT",
  },
  {
    name: "Sofia L.",
    role: "Brand Consultant",
    amount: "$3,600",
    quote: "I sent a Scope Snapshot on my first Terminus project. Client actually thanked me for being organized. Then we didn't have a single scope argument. Terminus saved me $3,600.",
    avatar: "SL",
  },
  {
    name: "Marcus K.",
    role: "UX Designer",
    amount: "$2,200",
    quote: "Used to say yes to everything and resent my clients. Terminus changed my whole relationship with client work. $2,200 recovered last quarter.",
    avatar: "MK",
  },
  {
    name: "Dana W.",
    role: "Marketing Consultant",
    amount: "$1,900",
    quote: "Terminus saved me $1,900 on one campaign alone. The change order generator is so professional my client didn't even blink — just paid.",
    avatar: "DW",
  },
];

export default function SocialProof() {
  return (
    <section className="bg-slate-950 px-6 py-16 border-t border-white/5">
      <div className="max-w-3xl mx-auto">
        <p className="text-center text-white/40 text-sm uppercase tracking-widest mb-3 font-semibold">
          Real results
        </p>
        <h2 className="text-center text-3xl font-extrabold text-white mb-3">
          Freelancers are getting paid.
        </h2>
        <p className="text-center text-white/40 text-sm mb-12">
          Average user recovers $4,200/year in scope creep.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {testimonials.map((t) => (
            <div key={t.name} className="bg-slate-900 border border-white/5 rounded-2xl p-5 flex flex-col gap-3">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-warning text-warning" />
                ))}
              </div>
              <p className="text-white/70 text-sm leading-relaxed flex-1">"{t.quote}"</p>
              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-white text-xs font-semibold">{t.name}</p>
                    <p className="text-white/30 text-xs">{t.role}</p>
                  </div>
                </div>
                <span className="text-success text-sm font-bold">{t.amount} saved</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}