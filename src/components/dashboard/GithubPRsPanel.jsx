import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { GitPullRequest, ExternalLink, RefreshCw, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function GithubPRsPanel() {
  const [prs, setPrs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPRs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await base44.functions.invoke("getGithubPRs", {});
      setPrs(res.data?.pull_requests || []);
    } catch (err) {
      setError(err.message || "Failed to load pull requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPRs(); }, []);

  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <GitPullRequest className="w-4 h-4 text-primary" />
          <p className="text-white font-semibold text-sm">Open Pull Requests</p>
          {prs.length > 0 && (
            <span className="bg-primary/20 text-primary text-xs font-bold px-2 py-0.5 rounded-full">
              {prs.length}
            </span>
          )}
        </div>
        <button
          onClick={fetchPRs}
          disabled={loading}
          className="text-white/30 hover:text-white/60 transition-colors disabled:opacity-30"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {loading && (
        <div className="space-y-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-14 bg-white/5 rounded-xl animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <p className="text-red-400 text-xs text-center py-4">{error}</p>
      )}

      {!loading && !error && prs.length === 0 && (
        <div className="text-center py-6">
          <GitPullRequest className="w-8 h-8 text-white/10 mx-auto mb-2" />
          <p className="text-white/30 text-sm">No open pull requests</p>
        </div>
      )}

      {!loading && prs.length > 0 && (
        <div className="space-y-2">
          {prs.map(pr => (
            <a
              key={pr.id}
              href={pr.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/7 border border-white/5 hover:border-primary/20 transition-all group"
            >
              <img
                src={pr.author_avatar}
                alt={pr.author}
                className="w-7 h-7 rounded-full flex-shrink-0 mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-white/80 text-sm font-medium truncate group-hover:text-white transition-colors">
                    {pr.title}
                  </p>
                  <ExternalLink className="w-3.5 h-3.5 text-white/20 group-hover:text-primary flex-shrink-0 mt-0.5 transition-colors" />
                </div>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="text-white/30 text-xs">#{pr.id}</span>
                  <span className="text-white/30 text-xs">by {pr.author}</span>
                  {pr.branch && (
                    <span className="text-xs bg-white/5 text-white/40 px-1.5 py-0.5 rounded font-mono">
                      {pr.branch}
                    </span>
                  )}
                  {pr.draft && (
                    <span className="text-xs bg-amber-500/15 text-amber-400 px-1.5 py-0.5 rounded">Draft</span>
                  )}
                  {pr.labels.map(label => (
                    <span
                      key={label.name}
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{ background: `#${label.color}22`, color: `#${label.color}` }}
                    >
                      {label.name}
                    </span>
                  ))}
                  <span className="flex items-center gap-1 text-white/25 text-xs ml-auto">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(new Date(pr.updated_at), { addSuffix: true })}
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      )}

      <p className="text-white/20 text-xs mt-3">KaiStats/Term1nus · GitHub</p>
    </div>
  );
}