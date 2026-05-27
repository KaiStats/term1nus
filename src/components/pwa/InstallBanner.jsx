import React, { useState, useEffect } from "react";
import { Download, X, Share } from "lucide-react";

// Detect iOS Safari
function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function isInStandaloneMode() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

export default function InstallBanner({ snapshotCount = 0 }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showAndroidBanner, setShowAndroidBanner] = useState(false);
  const [showIOSHint, setShowIOSHint] = useState(false);

  useEffect(() => {
    // Don't show if already installed
    if (isInStandaloneMode()) return;
    // Only show if user has at least 1 snapshot
    if (snapshotCount < 1) return;

    const dismissedUntil = localStorage.getItem("install-dismissed-until");
    if (dismissedUntil && Date.now() < parseInt(dismissedUntil, 10)) return;

    // Android: listen for beforeinstallprompt
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowAndroidBanner(true);
    };
    window.addEventListener("beforeinstallprompt", handler);

    // iOS: show hint once
    if (isIOS() && !localStorage.getItem("ios-install-hint-shown")) {
      setShowIOSHint(true);
    }

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, [snapshotCount]);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowAndroidBanner(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    const until = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days
    localStorage.setItem("install-dismissed-until", String(until));
    setShowAndroidBanner(false);
    setShowIOSHint(false);
  };

  const handleIOSDismiss = () => {
    localStorage.setItem("ios-install-hint-shown", "1");
    setShowIOSHint(false);
  };

  if (showAndroidBanner) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-50 md:bottom-4 md:left-4 md:right-auto md:max-w-sm">
        <div className="bg-slate-900 border border-white/10 rounded-t-2xl md:rounded-2xl shadow-2xl p-4 pb-[max(16px,env(safe-area-inset-bottom))] md:pb-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Download className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold leading-snug">
                Install Term1nus for faster access to your scope snapshots
              </p>
            </div>
            <button onClick={handleDismiss} className="text-white/30 hover:text-white flex-shrink-0 p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleInstall}
              className="flex-1 py-2.5 rounded-xl bg-primary text-white text-sm font-bold transition-all hover:bg-primary/90"
            >
              Install
            </button>
            <button
              onClick={handleDismiss}
              className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/50 text-sm font-medium transition-all hover:bg-white/10"
            >
              Not now
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showIOSHint) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-50">
        <div className="bg-slate-900 border-t border-white/10 shadow-2xl p-4 pb-[max(16px,env(safe-area-inset-bottom))]">
          <div className="flex items-start gap-3 max-w-sm mx-auto">
            <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Share className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-white text-sm font-semibold">Install Term1nus</p>
              <p className="text-white/50 text-xs mt-0.5 leading-relaxed">
                Tap the <span className="text-primary font-bold">Share</span> icon then{" "}
                <span className="text-white font-semibold">"Add to Home Screen"</span> to install Term1nus
              </p>
            </div>
            <button onClick={handleIOSDismiss} className="text-white/30 hover:text-white p-1 flex-shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}