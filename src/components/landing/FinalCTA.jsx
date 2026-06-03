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
            Stop giving your work away.<br />
            Start charging for the <span className="fire-grad">extras</span>.
          </h2>
          <p>
            Agree the scope once. Let the AI flag every extra. Turn the free work into paid work.
          </p>
          <button onClick={handleStart} className="btn btn-primary">
            Get started free — no card
          </button>
        </div>
      </div>
    </section>
  );
}