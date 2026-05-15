import React from "react";

export default function Landing() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-foreground font-inter">ScopeGuard</h1>
        <p className="text-muted-foreground text-lg">Stop scope creep. Get paid for every hour.</p>
      </div>
    </div>
  );
}