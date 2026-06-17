import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import * as Sentry from "@sentry/react";
import { format } from "date-fns";
import { ArrowLeft, Shield, CheckCircle2, XCircle, Send, Copy, Check, Loader2, ExternalLink, Edit2, FileDown, Link2 } from "lucide-react";
import { Link } from "react-router-dom";

export default function ScopeSnapshotDetail() {
  const SNAPSHOT_ID = new URLSearchParams(window.location.search).get("id");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sendError, setSendError] = useState("");
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleVal, setTitleVal] = useState("");
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [generatingLink, setGeneratingLink] = useState(false);
  const [signingLink, setSigningLink] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);

  const handleGeneratePdf = async () => {
    setGeneratingPdf(true);
    try {
      const res = await base44.functions.invoke('generateSnapshotPDF', { snapshot_id: SNAPSHOT_ID });
      qc.invalidateQueries({ queryKey: ["snapshot-detail", SNAPSHOT_ID] });
      if (res.data?.pdf_url) window.open(res.data.pdf_url, '_blank');
    } finally {
      setGeneratingPdf(false);
    }
  };

  const qc = useQueryClient();

  const { data: snapshot, isLoading } = useQuery({
    queryKey: ["snapshot-detail", SNAPSHOT_ID],
    queryFn: () => base44.entities.ScopeSnapshot.filter({ id: SNAPSHOT_ID }).then(r => r[0]),
    enabled: !!SNAPSHOT_ID,
  });

  const { data: project } = useQuery({
    queryKey: ["project", snapshot?.project_id],
    queryFn: () => base44.entities.Project.filter({ id: snapshot.project_id }).then(r => r[0]),
    enabled: !!snapshot?.project_id,
  });

  const { data: client } = useQuery({
    queryKey: ["client", project?.client_id],
    queryFn: () => base44.entities.Client.filter({ id: project.client_id }).then(r => r[0]),
    enabled: !!project?.client_id,
  });

  const includedItems = (() => {
    try { return JSON.parse(snapshot?.is_included_items || "[]"); } catch { return []; }
  })();
  const excludedItems = (() => {
    try { return JSON.parse(snapshot?.is_not_included_items || "[]"); } catch { return []; }
  })();

  const clientEmail = client?.email || "";
  const emailSubject = `Project Scope — Let's make sure we're on the same page`;
  const emailBody = `Hi ${client?.name || "Client"},\n\nAttached is the scope snapshot for ${project?.name || "our project"}. This outlines exactly what's included and what's not included.\n\n${snapshot?.pdf_url ? `View / download the scope document here:\n${snapshot.pdf_url}\n\n` : ""}Please review and let me know if you have any questions.\n\nBest,\n[Your name]`;

  const handleSend = async () => {
    if (!clientEmail) { setSendError("No client email on file."); return; }
    setSending(true);
    setSendError("");
    try {
      await base44.integrations.Core.SendEmail({ to: clientEmail, subject: emailSubject, body: emailBody });
      await base44.entities.ScopeSnapshot.update(SNAPSHOT_ID, { client_signature_requested: true });
      qc.invalidateQueries({ queryKey: ["snapshot-detail", SNAPSHOT_ID] });
      Sentry.addBreadcrumb({ category: 'scope', message: 'Scope snapshot sent to client', level: 'info' });
      setSent(true);
    } catch (err) {
      setSendError(err.message || "Failed to send.");
    } finally { setSending(false); }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(`Subject: ${emailSubject}\n\n${emailBody}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleMarkAcknowledged = async () => {
    await base44.entities.ScopeSnapshot.update(SNAPSHOT_ID, {
      client_acknowledged: true,
      client_acknowledged_at: new Date().toISOString(),
    });
    qc.invalidateQueries({ queryKey: ["snapshot-detail", SNAPSHOT_ID] });
    qc.invalidateQueries({ queryKey: ["scope-snapshots"] });
  };

  const handleMarkSigned = async () => {
    await base44.entities.ScopeSnapshot.update(SNAPSHOT_ID, {
      client_signed: true,
      client_signed_at: new Date().toISOString(),
    });
    qc.invalidateQueries({ queryKey: ["snapshot-detail", SNAPSHOT_ID] });
    qc.invalidateQueries({ queryKey: ["scope-snapshots"] });
  };

  const handleGenerateSigningLink = async () => {
    setGeneratingLink(true);
    setSigningLink("");
    const res = await base44.functions.invoke("generateSigningLink", { snapshot_id: SNAPSHOT_ID });
    setGeneratingLink(false);
    if (res.data?.signing_url) {
      setSigningLink(res.data.signing_url);
    }
  };

  const handleCopySigningLink = () => {
    navigator.clipboard.writeText(signingLink);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const handleSaveTitle = async () => {
    if (titleVal.trim()) {
      await base44.entities.ScopeSnapshot.update(SNAPSHOT_ID, { title: titleVal.trim() });
      qc.invalidateQueries({ queryKey: ["snapshot-detail", SNAPSHOT_ID] });
    }
    setEditingTitle(false);
  };

  if (!SNAPSHOT_ID) return <div className="p-6 text-white/40">No snapshot selected.</div>;
  if (isLoading || !snapshot) return (
    <div className="p-6 flex justify-center">
      <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  const isSigned = snapshot.client_signed;
  const isAcknowledged = snapshot.client_acknowledged;
  const isSent = snapshot.client_signature_requested;

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 max-w-3xl mx-auto overflow-x-hidden">
      {/* Back */}
      <Link to="/scope-snapshots" className="flex items-center gap-1 text-white/30 hover:text-white/60 text-sm mb-6 transition-colors w-fit">
        <ArrowLeft className="w-4 h-4" /> All snapshots
      </Link>

      {/* Header */}
      <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 mb-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            {editingTitle ? (
              <div className="flex items-center gap-2">
                <input value={titleVal} onChange={e => setTitleVal(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") handleSaveTitle(); if (e.key === "Escape") setEditingTitle(false); }}
                  className="bg-slate-800 border border-primary/50 rounded-xl px-3 py-1.5 text-white font-bold text-lg outline-none flex-1" autoFocus />
                <button onClick={handleSaveTitle} className="text-emerald-400 hover:text-emerald-300 text-sm font-semibold">Save</button>
                <button onClick={() => setEditingTitle(false)} className="text-white/30 hover:text-white/60 text-sm">Cancel</button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group">
                <h1 className="text-white font-extrabold text-xl">{snapshot.title}</h1>
                <button onClick={() => { setTitleVal(snapshot.title); setEditingTitle(true); }}
                  className="text-white/20 hover:text-white/50 opacity-0 group-hover:opacity-100 transition-all">
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
            )}
            <div className="flex items-center gap-3 mt-2 flex-wrap text-xs text-white/30">
              {project && <span className="text-primary/60 font-medium">{project.name}</span>}
              {client && <span>{client.name}</span>}
              {snapshot.created_date && !isNaN(new Date(snapshot.created_date)) && <span>{format(new Date(snapshot.created_date), "MMMM d, yyyy")}</span>}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {snapshot.pdf_url && (
              <a href={snapshot.pdf_url} target="_blank" rel="noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/50 text-sm font-medium transition-colors">
                <ExternalLink className="w-4 h-4" /> View PDF
              </a>
            )}
            <button onClick={handleGeneratePdf} disabled={generatingPdf}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary text-sm font-semibold transition-colors disabled:opacity-50">
              {generatingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
              {generatingPdf ? "Generating…" : snapshot.pdf_url ? "Regenerate PDF" : "Generate PDF"}
            </button>
          </div>
        </div>

        {/* Status badges */}
        <div className="flex items-center gap-2 mt-4 flex-wrap">
          {isSigned && (
            <span className="flex items-center gap-1.5 text-xs bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full font-semibold">
              <Check className="w-3 h-3" /> Client signed
            </span>
          )}
          {isAcknowledged && !isSigned && (
            <span className="flex items-center gap-1.5 text-xs bg-blue-500/15 border border-blue-500/20 text-blue-400 px-3 py-1 rounded-full font-semibold">
              <CheckCircle2 className="w-3 h-3" /> Client acknowledged
            </span>
          )}
          {isSent && !isAcknowledged && (
            <span className="flex items-center gap-1.5 text-xs bg-amber-500/15 border border-amber-500/20 text-amber-400 px-3 py-1 rounded-full font-semibold">
              <Send className="w-3 h-3" /> Sent — awaiting response
            </span>
          )}
          {!isSent && (
            <span className="text-xs bg-white/5 border border-white/10 text-white/30 px-3 py-1 rounded-full">Draft</span>
          )}
        </div>
      </div>

      {/* Scope items */}
      <div className="grid md:grid-cols-2 gap-4 mb-5">
        {/* Included */}
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <p className="text-emerald-400 font-semibold text-sm">IS INCLUDED</p>
          </div>
          <div className="space-y-2">
            {includedItems.length === 0 ? (
              <p className="text-white/20 text-xs">No items defined.</p>
            ) : includedItems.map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5 text-xs flex-shrink-0">✓</span>
                <span className="text-white/70 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Excluded */}
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <XCircle className="w-4 h-4 text-red-400" />
            <p className="text-red-400 font-semibold text-sm">NOT INCLUDED</p>
          </div>
          <div className="space-y-2">
            {excludedItems.length === 0 ? (
              <p className="text-white/20 text-xs">No items defined.</p>
            ) : excludedItems.map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-red-400 mt-0.5 text-xs flex-shrink-0">✕</span>
                <span className="text-white/70 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Send / status actions */}
      <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 space-y-4">
        <p className="text-white font-semibold text-sm">Client status</p>

        {!isSigned && (
          <div className="space-y-2">
            {!isAcknowledged && !isSent ? (
              <>
                <button onClick={handleSend} disabled={sending || !clientEmail}
                  className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 disabled:opacity-40 text-white font-semibold rounded-xl py-3 text-sm transition-all">
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {sending ? "Sending…" : clientEmail ? `Send to ${clientEmail}` : "No client email — copy template"}
                </button>
                <button onClick={handleCopy}
                  className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 font-semibold rounded-xl py-2.5 text-sm transition-all">
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Copied!" : "Copy email template"}
                </button>
              </>
            ) : !isAcknowledged ? (
              <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                <Send className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <p className="text-amber-400 text-sm flex-1">Sent — waiting for client response</p>
                <button onClick={handleCopy} className="text-white/30 hover:text-white/60 transition-colors">
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            ) : null}
            {!isAcknowledged && sendError && <p className="text-red-400 text-xs">{sendError}</p>}
            {!isAcknowledged && sent && <p className="text-emerald-400 text-xs">✓ Email sent to {clientEmail}</p>}

            {/* Signing link */}
            <div className="pt-1 border-t border-white/5">
              {!signingLink ? (
                <button onClick={handleGenerateSigningLink} disabled={generatingLink}
                  className="w-full flex items-center justify-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 font-semibold rounded-xl py-2.5 text-sm transition-all disabled:opacity-50">
                  {generatingLink ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                  {generatingLink ? "Generating link…" : "Generate secure signing link"}
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 bg-slate-800 border border-white/10 rounded-xl px-3 py-2">
                    <p className="text-white/40 text-xs flex-1 truncate font-mono">{signingLink}</p>
                    <button onClick={handleCopySigningLink} className="text-white/40 hover:text-white/70 flex-shrink-0 transition-colors">
                      {linkCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-white/20 text-xs">Single-use · Expires in 72 hours · 404s after signing</p>
                  <button onClick={handleGenerateSigningLink} disabled={generatingLink}
                    className="text-white/30 hover:text-white/50 text-xs transition-colors">
                    Regenerate link
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Manual status updates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {!isAcknowledged && !isSigned && (
            <button onClick={handleMarkAcknowledged}
              className="py-2.5 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/20 text-blue-400 text-sm font-semibold transition-all">
              ✓ Mark acknowledged
            </button>
          )}
          {!isSigned && (
            <button onClick={handleMarkSigned}
              className="py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/20 text-emerald-400 text-sm font-semibold transition-all">
              ✍️ Mark as signed
            </button>
          )}
        </div>

        {(isSigned || isAcknowledged) && (
          <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
            <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <div>
              <p className="text-emerald-400 font-semibold text-sm">
                {isSigned ? "🛡️ Legally protected — client has signed" : "🛡️ Client has acknowledged the scope"}
              </p>
              <p className="text-emerald-300/60 text-xs mt-0.5">
                {isSigned && snapshot.client_signed_at
                  ? `Signed on ${snapshot.client_signed_at && !isNaN(new Date(snapshot.client_signed_at)) ? format(new Date(snapshot.client_signed_at), "MMM d, yyyy") : ""}`
                  : isAcknowledged && snapshot.client_acknowledged_at
                  ? `Acknowledged on ${!isNaN(new Date(snapshot.client_acknowledged_at)) ? format(new Date(snapshot.client_acknowledged_at), "MMM d, yyyy") : ""}`
                  : "You can now charge extra for any out-of-scope requests."}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}