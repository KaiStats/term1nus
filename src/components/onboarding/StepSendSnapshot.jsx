import React, { useState } from "react";
import { Copy, Check, Send, Mail, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function StepSendSnapshot({ snapshot, project, client, onFinish, finishing }) {
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const projectName = project?.name || "your project";
  const clientName = client?.name || "Client";
  const clientEmail = client?.email || "";

  const emailSubject = `Project Scope — Let's make sure we're on the same page`;
  const emailBody = `Hi ${clientName},

Attached is the scope snapshot for ${projectName}. This outlines exactly what's included and what's not included.

Please review and let me know if you have any questions. Once you confirm, we'll be ready to start.

Best,
[Your name]`;

  const includedItems = (() => {
    try { return JSON.parse(snapshot?.is_included_items || "[]"); } catch { return []; }
  })();
  const excludedItems = (() => {
    try { return JSON.parse(snapshot?.is_not_included_items || "[]"); } catch { return []; }
  })();

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(`Subject: ${emailSubject}\n\n${emailBody}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendViaTerminus = async () => {
    if (!clientEmail) {
      setError("No client email on file. Copy the template and send manually.");
      return;
    }
    setSending(true);
    setError("");
    try {
      await base44.integrations.Core.SendEmail({
        to: clientEmail,
        subject: emailSubject,
        body: emailBody,
      });
      setSent(true);
      await base44.entities.ScopeSnapshot.update(snapshot.id, {
        client_signature_requested: true,
      });
    } catch (err) {
      setError(err.message || "Failed to send. Try copying the template.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-extrabold text-white mb-1">Your scope is ready.</h2>
      <p className="text-white/40 text-sm mb-6">Send it to {clientName} so you both agree before work starts.</p>

      {/* Snapshot preview */}
      <div className="bg-slate-800 border border-white/10 rounded-2xl p-4 mb-6 space-y-4">
        <div>
          <p className="text-white font-semibold text-sm mb-1">{projectName}</p>
          <p className="text-white/30 text-xs">{new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
        </div>

        <div>
          <p className="text-success text-xs font-bold uppercase tracking-wider mb-2">✓ Included</p>
          <ul className="space-y-1">
            {includedItems.map((item, i) => (
              <li key={i} className="text-white/70 text-xs flex gap-2">
                <span className="text-success flex-shrink-0">•</span>{item}
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-white/5 pt-3">
          <p className="text-destructive text-xs font-bold uppercase tracking-wider mb-2">✕ Not included</p>
          <ul className="space-y-1">
            {excludedItems.map((item, i) => (
              <li key={i} className="text-white/70 text-xs flex gap-2">
                <span className="text-destructive flex-shrink-0">•</span>{item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Send options */}
      <div className="space-y-3">
        {sent ? (
          <div className="flex items-center gap-3 bg-success/10 border border-success/20 rounded-xl px-4 py-3">
            <Check className="w-5 h-5 text-success flex-shrink-0" />
            <p className="text-success text-sm font-semibold">Sent to {clientEmail}!</p>
          </div>
        ) : (
          <>
            <button
              onClick={handleSendViaTerminus}
              disabled={sending || !clientEmail}
              className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 disabled:opacity-40 text-white font-semibold rounded-xl py-3 text-sm transition-all"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {sending ? "Sending…" : `Send via Terminus${clientEmail ? ` to ${clientEmail}` : ""}`}
            </button>

            <button
              onClick={handleCopyEmail}
              className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white font-semibold rounded-xl py-3 text-sm transition-all"
            >
              {copied ? <Check className="w-4 h-4 text-success" /> : <Mail className="w-4 h-4" />}
              {copied ? "Copied to clipboard!" : "Copy email template & send myself"}
            </button>
          </>
        )}

        {error && <p className="text-destructive text-xs bg-destructive/10 rounded-xl px-3 py-2">{error}</p>}
      </div>

      <button
        onClick={onFinish}
        disabled={finishing}
        className="w-full mt-4 bg-slate-700 hover:bg-slate-600 text-white/80 hover:text-white font-semibold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2"
      >
        {finishing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Finish setup & go to dashboard →"}
      </button>
    </div>
  );
}