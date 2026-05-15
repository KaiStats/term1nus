import React, { useState } from "react";
import { Download, Trash2, Shield, FileText, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { format } from "date-fns";

export default function SettingsDataPrivacy({ user }) {
  const [exporting, setExporting] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const handleExport = async (format_type) => {
    setExporting(format_type);
    try {
      const [projects, requests, changeOrders, invoices, clients] = await Promise.all([
        base44.entities.Project.list(),
        base44.entities.Request.list(),
        base44.entities.ChangeOrder.list(),
        base44.entities.Invoice.list(),
        base44.entities.Client.list(),
      ]);
      const data = { projects, requests, changeOrders, invoices, clients, exportedAt: new Date().toISOString() };

      let content, mime, ext;
      if (format_type === "json") {
        content = JSON.stringify(data, null, 2);
        mime = "application/json";
        ext = "json";
      } else {
        const rows = [["Type", "ID", "Created", "Data"]];
        const flatten = (type, arr) => arr.forEach(item => rows.push([type, item.id, item.created_date || "", JSON.stringify(item)]));
        flatten("Project", projects || []);
        flatten("Request", requests || []);
        flatten("ChangeOrder", changeOrders || []);
        flatten("Invoice", invoices || []);
        flatten("Client", clients || []);
        content = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
        mime = "text/csv";
        ext = "csv";
      }

      const blob = new Blob([content], { type: mime });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `scopeguard-export-${format(new Date(), "yyyy-MM-dd")}.${ext}`;
      a.click();
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-5 max-w-lg">
      <div>
        <h2 className="text-white font-bold text-lg">Data & Privacy</h2>
        <p className="text-white/30 text-sm mt-0.5">Control your data and account</p>
      </div>

      {/* Export */}
      <div className="bg-slate-900 border border-white/5 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <Download className="w-4 h-4 text-white/40" />
          <p className="text-white font-semibold text-sm">Export your data</p>
        </div>
        <p className="text-white/40 text-xs">Download all your projects, requests, change orders, and invoices.</p>
        <div className="flex gap-2">
          <button onClick={() => handleExport("json")} disabled={!!exporting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 text-sm font-medium transition-all disabled:opacity-40">
            {exporting === "json" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
            Export as JSON
          </button>
          <button onClick={() => handleExport("csv")} disabled={!!exporting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 text-sm font-medium transition-all disabled:opacity-40">
            {exporting === "csv" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
            Export as CSV
          </button>
        </div>
      </div>

      {/* Legal & Support */}
      <div className="bg-slate-900 border border-white/5 rounded-xl p-5 space-y-2">
        <div className="flex items-center gap-2 mb-1">
          <FileText className="w-4 h-4 text-white/40" />
          <p className="text-white font-semibold text-sm">Legal & Support</p>
        </div>
        <a href="/privacy" target="_blank" className="block text-primary/70 hover:text-primary text-sm transition-colors">Privacy Policy →</a>
        <a href="/terms" target="_blank" className="block text-primary/70 hover:text-primary text-sm transition-colors">Terms of Service →</a>
        <a href="/refunds" target="_blank" className="block text-primary/70 hover:text-primary text-sm transition-colors">Refund Policy →</a>
        <a href="mailto:kai@terminus.io" className="block text-primary/70 hover:text-primary text-sm transition-colors">Contact Support: kai@terminus.io →</a>
        <p className="text-white/20 text-xs pt-1">GDPR requests: email <span className="text-white/40">kai@terminus.io</span> with subject "GDPR Request"</p>
      </div>

      {/* Delete account */}
      <div className="bg-red-500/5 border border-red-500/15 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Trash2 className="w-4 h-4 text-red-400" />
          <p className="text-red-400 font-semibold text-sm">Delete account</p>
        </div>
        <p className="text-white/40 text-xs">Permanently delete your account and all associated data. This cannot be undone.</p>
        {!deleteConfirm ? (
          <button onClick={() => setDeleteConfirm(true)}
            className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-sm font-semibold transition-all">
            Request account deletion
          </button>
        ) : (
          <div className="space-y-2">
            <p className="text-red-400 text-xs font-semibold">Are you absolutely sure? This is permanent.</p>
            <div className="flex gap-2">
              <button className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-semibold">
                Yes, delete everything
              </button>
              <button onClick={() => setDeleteConfirm(false)}
                className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/40 text-sm font-medium">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}