import React from "react";
import { base44 } from "@/api/base44Client";

export default function FinalCTA() {
  const handleStart = async () => {
    const authed = await base44.auth.isAuthenticated();
    window.location.href = authed ? "/dashboard" : "/login";
  };

  return (
    <section>
      <div className="wrap">
        <div className="final">
          <div className="board-floor" />
          <h2>
            Your scope creep is someone else's <span className="grad">revenue stream</span>.<br />
            <span className="fire-grad">Start collecting</span>.
          </h2>
          <p>
            Join 500+ freelancers who stopped giving work away. Average recovery: $1,240 in the first month.
          </p>
          <button onClick={handleStart} className="btn btn-primary">
            Start recovering revenue — free
          </button>
        </div>
      </div>
    </section>
  );
}