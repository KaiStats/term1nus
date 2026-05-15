import React, { useEffect } from "react";

// Lightweight confetti without external deps
function spawnParticles(count = 80) {
  const colors = ["#6366f1", "#8b5cf6", "#22c55e", "#f59e0b", "#ec4899", "#06b6d4"];
  const container = document.createElement("div");
  container.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999;overflow:hidden";

  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    const size = Math.random() * 8 + 4;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const x = Math.random() * 100;
    const delay = Math.random() * 0.5;
    const dur = Math.random() * 1.5 + 1;
    el.style.cssText = `
      position:absolute;top:-20px;left:${x}%;
      width:${size}px;height:${size}px;
      background:${color};border-radius:${Math.random() > 0.5 ? "50%" : "2px"};
      animation:confettiFall ${dur}s ${delay}s ease-in forwards;
      transform:rotate(${Math.random() * 360}deg);
    `;
    container.appendChild(el);
  }

  // Inject keyframes once
  if (!document.getElementById("confetti-style")) {
    const style = document.createElement("style");
    style.id = "confetti-style";
    style.textContent = `
      @keyframes confettiFall {
        0% { transform: translateY(0) rotate(0deg); opacity: 1; }
        100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  document.body.appendChild(container);
  setTimeout(() => container.remove(), 3000);
}

export default function WinConfetti({ trigger }) {
  useEffect(() => {
    if (trigger) spawnParticles(100);
  }, [trigger]);
  return null;
}

export { spawnParticles };