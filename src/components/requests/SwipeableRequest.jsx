import React, { useRef, useState } from "react";
import { Shield, DollarSign, CheckCircle2, X } from "lucide-react";
import { format } from "date-fns";

const CLASSIFICATION_CLS = {
  out_of_scope: "bg-red-500/15 text-red-400 border-red-500/20",
  needs_review: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  in_scope: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
};

/**
 * Swipeable request row.
 * Swipe LEFT  → bill (amber reveal)
 * Swipe RIGHT → skip/approve (green reveal)
 */
export default function SwipeableRequest({ request, project, onClick, onBill, onApprove }) {
  const startX = useRef(null);
  const [offset, setOffset] = useState(0);
  const [settled, setSettled] = useState(null); // "bill" | "approve" | null

  const THRESHOLD = 80;

  const onTouchStart = (e) => { startX.current = e.touches[0].clientX; };
  const onTouchMove = (e) => {
    if (startX.current === null) return;
    const dx = e.touches[0].clientX - startX.current;
    setOffset(Math.max(-140, Math.min(140, dx)));
  };
  const onTouchEnd = () => {
    if (offset < -THRESHOLD) {
      setSettled("bill");
      setTimeout(() => { onBill?.(); setOffset(0); setSettled(null); }, 350);
    } else if (offset > THRESHOLD) {
      setSettled("approve");
      setTimeout(() => { onApprove?.(); setOffset(0); setSettled(null); }, 350);
    } else {
      setOffset(0);
    }
    startX.current = null;
  };

  const cfgCls = CLASSIFICATION_CLS[request.ai_classification] || CLASSIFICATION_CLS.needs_review;
  const isProtected = request.was_in_snapshot === "in_not_included";

  return (
    <div className="relative overflow-hidden rounded-xl">
      {/* Left reveal — bill */}
      <div className="absolute inset-0 flex items-center justify-end pr-4 bg-amber-500/20 rounded-xl">
        <div className="flex flex-col items-center gap-1">
          <DollarSign className="w-6 h-6 text-amber-400" />
          <span className="text-amber-400 text-xs font-bold">Bill</span>
        </div>
      </div>
      {/* Right reveal — approve */}
      <div className="absolute inset-0 flex items-center justify-start pl-4 bg-emerald-500/20 rounded-xl">
        <div className="flex flex-col items-center gap-1">
          <CheckCircle2 className="w-6 h-6 text-emerald-400" />
          <span className="text-emerald-400 text-xs font-bold">In scope</span>
        </div>
      </div>

      {/* Card */}
      <div
        style={{ transform: `translateX(${offset}px)`, transition: offset === 0 && startX.current === null ? "transform 0.25s ease" : "none" }}
        className="relative z-10 bg-slate-900 border border-white/5 rounded-xl p-3.5 cursor-pointer select-none"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onClick={onClick}
      >
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {isProtected && <Shield className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
              {project && <span className="text-primary/60 text-xs truncate max-w-[100px]">{project.name}</span>}
              {request.created_date && (
                <span className="text-white/20 text-xs ml-auto flex-shrink-0">{format(new Date(request.created_date), "MMM d")}</span>
              )}
            </div>
            <p className="text-white/70 text-sm leading-relaxed line-clamp-2">{request.raw_text}</p>
            <div className="flex items-center gap-2 mt-1.5">
              {request.estimated_value > 0 && (
                <span className="text-amber-400 text-xs font-semibold">${request.estimated_value.toLocaleString()}</span>
              )}
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${cfgCls}`}>
                {request.ai_classification?.replace("_", " ")}
              </span>
            </div>
          </div>
        </div>
        {/* Swipe hint */}
        <p className="text-white/10 text-[10px] text-center mt-2 hidden xs:block">← swipe to bill · swipe to approve →</p>
      </div>
    </div>
  );
}