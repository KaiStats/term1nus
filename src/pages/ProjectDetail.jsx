import React from "react";

export default function ProjectDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get("id");

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-foreground font-inter">Project Detail</h1>
        <p className="text-muted-foreground">Project ID: {projectId}</p>
      </div>
    </div>
  );
}