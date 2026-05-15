import React from "react";

export default function Onboarding() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-foreground font-inter">Welcome to ScopeGuard</h1>
        <p className="text-muted-foreground">Let's set up your account.</p>
      </div>
    </div>
  );
}