import React from "react";

const problems = [
  {
    number: "01",
    icon: "😕",
    title: "The silent resentment",
    description:
      'Your client asks for "just one more revision." You do it. Then three more. You\'re not charging. You\'re not saying no. You\'re quietly losing $1,500 a month and resenting your client.',
  },
  {
    number: "02",
    icon: "🤔",
    title: "The proof problem",
    description:
      'You finally try to charge for extras. Client says "that was in the original scope." You don\'t have proof. They don\'t either. You lose the argument. You eat the cost.',
  },
  {
    number: "03",
    icon: "😰",
    title: "The fear trap",
    description:
      "You WANT to set boundaries. You're terrified it'll upset the client. So you say yes to everything. You feel powerless. You stop enjoying client work.",
  },
];

export default function ProblemSection() {
  return (
    <section className="py-24 px-4 bg-gradient-to-b from-transparent via-primary/5 to-transparent">
      <div className="max-w-5xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <h2 className="text-4xl md:text-5xl font-black text-white">
            The real cost of scope creep
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {problems.map((problem) => (
            <div key={problem.number} className="space-y-4">
              <div className="text-6xl">{problem.icon}</div>
              <h3 className="text-2xl font-bold text-white">{problem.title}</h3>
              <p className="text-white/60 leading-relaxed text-lg">
                {problem.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}