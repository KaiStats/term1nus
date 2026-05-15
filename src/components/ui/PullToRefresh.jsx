import React, { useRef, useState, useCallback } from "react";
import { Loader2 } from "lucide-react";

/**
 * Wrap any scrollable content to add pull-to-refresh on mobile.
 * Usage: <PullToRefresh onRefresh={async () => { ... }}>content</PullToRefresh>
 */
export default function PullToRefresh({ onRefresh, children }) {
  const startY = useRef(null);
  const [pullDist, setPullDist] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const THRESHOLD = 72;

  const onTouchStart = (e) => {
    // Only activate when scrolled to top
    if (window.scrollY === 0) startY.current = e.touches[0].clientY;
  };

  const onTouchMove = (e) => {
    if (startY.current === null || refreshing) return;
    const dy = e.touches[0].clientY - startY.current;
    if (dy > 0) setPullDist(Math.min(dy * 0.5, THRESHOLD + 20));
  };

  const onTouchEnd = useCallback(async () => {
    if (pullDist >= THRESHOLD && !refreshing) {
      setRefreshing(true);
      setPullDist(THRESHOLD);
      try { await onRefresh?.(); } catch (_) {}
      setRefreshing(false);
    }
    setPullDist(0);
    startY.current = null;
  }, [pullDist, refreshing, onRefresh]);

  const showIndicator = pullDist > 10 || refreshing;

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      style={{ touchAction: "pan-y" }}
    >
      {showIndicator && (
        <div
          className="flex items-center justify-center transition-all duration-200"
          style={{ height: refreshing ? 48 : `${Math.min(pullDist, 48)}px`, overflow: "hidden" }}
        >
          <Loader2 className={`w-5 h-5 text-primary ${refreshing ? "animate-spin" : ""}`}
            style={{ transform: refreshing ? "rotate(0deg)" : `rotate(${(pullDist / THRESHOLD) * 180}deg)` }} />
        </div>
      )}
      {children}
    </div>
  );
}