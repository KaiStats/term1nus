import React from "react";

const testimonials = [
  {
    amount: "$2,800 saved",
    quote:
      "Terminus saved me $2,800 on a single branding project. The client tried to sneak in a full website — the Scope Snapshot shut it down instantly.",
    author: "Alex R.",
    role: "Freelance Designer",
    initials: "AR",
  },
  {
    amount: "$5,100 saved",
    quote:
      "I was eating $1,000+ per project in unpaid revisions. Terminus saved me $5,100 in my first 3 months. My rate effectively went up 30%.",
    author: "Priya M.",
    role: "Web Developer",
    initials: "PM",
  },
  {
    amount: "$1,400 saved",
    quote:
      "Terminus saved me $1,400 in 6 weeks. But honestly the bigger win is I feel in control. I stopped dreading client messages.",
    author: "James T.",
    role: "Copywriter",
    initials: "JT",
  },
  {
    amount: "$3,600 saved",
    quote:
      "I sent a Scope Snapshot on my first Terminus project. Client actually thanked me for being organized. Then we didn't have a single scope argument.",
    author: "Sofia L.",
    role: "Brand Consultant",
    initials: "SL",
  },
  {
    amount: "$2,200 saved",
    quote:
      "Used to say yes to everything and resent my clients. Terminus changed my whole relationship with client work. $2,200 recovered last quarter.",
    author: "Marcus K.",
    role: "UX Designer",
    initials: "MK",
  },
  {
    amount: "$1,900 saved",
    quote:
      "Terminus saved me $1,900 on one campaign alone. The change order generator is so professional my client didn't even blink — just paid.",
    author: "Dana W.",
    role: "Marketing Consultant",
    initials: "DW",
  },
];

export default function SocialProof() {
  return (
    <section className="py-24 px-4 bg-gradient-to-b from-primary/5 to-transparent">
      <div className="max-w-5xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <h2 className="text-4xl md:text-5xl font-black text-white">
            Freelancers are getting paid
          </h2>
          <p className="text-xl text-white/60">
            Average Terminus user recovers $4,200/year. Here's what that looks like.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, idx) => (
            <div
              key={idx}
              className="bg-slate-900/50 border border-white/5 rounded-2xl p-6 space-y-4 hover:border-primary/30 transition-all"
            >
              <p className="text-primary font-bold text-lg">
                {testimonial.amount}
              </p>
              <p className="text-white text-lg leading-relaxed">
                "{testimonial.quote}"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-primary font-bold text-sm">
                    {testimonial.initials}
                  </span>
                </div>
                <div>
                  <p className="text-white font-semibold">{testimonial.author}</p>
                  <p className="text-white/50 text-sm">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}