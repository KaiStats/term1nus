import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Pencil, Check, X, FileText, AlertTriangle, Receipt, File } from "lucide-react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import CreepHistoryChart from "@/components/projects/CreepHistoryChart";
import ChangeOrderWizard from "@/components/change-orders/ChangeOrderWizard";

const TABS = ["Overview", "Requests", "Change Orders", "Invoices", "Files"];

const STATUS_STYLE = {
  active: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  paused: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  completed: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  cancelled: "bg-red-500/15 text-red-400 border-red-500/20",
};

const REQ_BADGE = {
  out_of_scope: { label: "Out of scope", cls: "bg-red-500/15 text-red-400 border-red-500/20" },
  needs_review: { label: "Needs review", cls: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  in_scope: { label: "In scope", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
  minor_revision: { label: "Minor revision", cls: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
};

const CO_BADGE = {
  draft: "bg-white/5 text-white/40 border-white/10",
  sent: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  approved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  rejected: "bg-red-500/15 text-red-400 border-red-500/20",
  expired: "bg-white/5 text-white/30 border-white/10",
};

const INV_BADGE = {
  draft: "bg-white/5 text-white/40 border-white/10",
  sent: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  paid: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  overdue: "bg-red-500/15 text-red-400 border-red-500/20",
  cancelled: "bg-white/5 text-white/30 border-white/10",
};

export default function ProjectDetail() {
  const PROJECT_ID = new URLSearchParams(window.location.search).get("id");
  const [activeTab, setActiveTab] = useState("Overview");
  const [editingName, setEditingName] = useState(false);
  const [nameVal, setNameVal] = useState("");
  const [reqFilter, setReqFilter] = useState("all");
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardRequestIds, setWizardRequestIds] = useState([]);

  const qc = useQueryClient();

  const { data: project, isLoading, isError } = useQuery({
    queryKey: ["project", PROJECT_ID],
    queryFn: () => base44.entities.Project.filter({ id: PROJECT_ID }).then(r => r[0]),
    enabled: !!PROJECT_ID,
    retry: 2,
    staleTime: 30000,
  });

  const { data: client } = useQuery({
    queryKey: ["client", project?.client_id],
    queryFn: () => base44.entities.Client.filter({ id: project.client_id }).then(r => r[0]),
    enabled: !!project?.client_id,
  });

  const { data: requests } = useQuery({
    queryKey: ["requests", PROJECT_ID],
    queryFn: () => base44.entities.Request.filter({ project_id: PROJECT_ID }),
    enabled: !!PROJECT_ID,
  });

  const { data: changeOrders } = useQuery({
    queryKey: ["change-orders", PROJECT_ID],
    queryFn: () => base44.entities.ChangeOrder.filter({ project_id: PROJECT_ID }),
    enabled: !!PROJECT_ID,
  });

  const { data: invoices } = useQuery({
    queryKey: ["invoices", PROJECT_ID],
    queryFn: () => base44.entities.Invoice.filter({ project_id: PROJECT_ID }),
    enabled: !!PROJECT_ID,
  });

  const { data: deliverables } = useQuery({
    queryKey: ["deliverables", PROJECT_ID],
    queryFn: () => base44.entities.Deliverable.filter({ project_id: PROJECT_ID }),
    enabled: !!PROJECT_ID,
  });

  const updateProject = useMutation({
    mutationFn: (data) => base44.entities.Project.update(PROJECT_ID, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["project", PROJECT_ID] }),
  });

  const handleSaveName = () => {
    if (nameVal.trim()) updateProject.mutate({ name: nameVal.trim() });
    setEditingName(false);
  };

  if (!PROJECT_ID) {
    return (
      <div className="p-6 text-center text-white/40">No project selected.</div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6 flex justify-center">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (isError || (!project && !isLoading)) {
    return (
      <div className="p-6 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-7 h-7 text-red-400" />
        </div>
        <div>
          <p className="text-white font-semibold text-base">Project not found</p>
          <p className="text-white/40 text-sm mt-1">This project may have been deleted or the URL is invalid.</p>
        </div>
        <Link to="/projects" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm font-medium transition-all">
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>
      </div>
    );
  }

  // Normalize legacy billed_extra / approved_in_scope values for filtering
  const filteredRequests = (requests || []).filter(r => {
    if (reqFilter === "all") return true;
    if (reqFilter === "billed") return r.user_decision === "billed" || r.user_decision === "billed_extra";
    if (reqFilter === "approved") return r.user_decision === "approved" || r.user_decision === "approved_in_scope";
    return r.user_decision === reqFilter;
  });

  const totalCreepValue = (requests || []).reduce((s, r) => s + (r.estimated_value || 0), 0);
  const recoveredValue = (changeOrders || [])
    .filter(co => co.status === "approved")
    .reduce((s, co) => s + (co.amount || co.additional_amount || 0), 0);

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 max-w-5xl mx-auto">
      {/* Back */}
      <Link to="/projects" className="flex items-center gap-1 text-white/30 hover:text-white/60 text-sm mb-6 transition-colors w-fit">
        <ArrowLeft className="w-4 h-4" />
        All projects
      </Link>

      {/* Header */}
      <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            {editingName ? (
              <div className="flex items-center gap-2">
                <input
                  value={nameVal}
                  onChange={e => setNameVal(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") handleSaveName(); if (e.key === "Escape") setEditingName(false); }}
                  className="bg-slate-800 border border-primary/50 rounded-xl px-3 py-1.5 text-white font-bold text-xl outline-none flex-1"
                  autoFocus
                />
                <button onClick={handleSaveName} className="text-emerald-400 hover:text-emerald-300">
                  <Check className="w-5 h-5" />
                </button>
                <button onClick={() => setEditingName(false)} className="text-white/30 hover:text-white/60">
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group">
                <h1 className="text-white font-extrabold text-xl truncate">{project.name}</h1>
                <button
                  onClick={() => { setNameVal(project.name); setEditingName(true); }}
                  className="text-white/20 hover:text-white/50 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-3 mt-2 flex-wrap">
              {client && (
                <span className="bg-white/5 border border-white/10 rounded-full px-3 py-0.5 text-white/50 text-xs">
                  {client.company || client.name}
                </span>
              )}
              <span className="text-white/40 text-sm">${(project.contract_amount || 0).toLocaleString()}</span>
              {project.start_date && project.end_date && !isNaN(new Date(project.start_date)) && !isNaN(new Date(project.end_date)) && (
                <span className="text-white/30 text-xs">
                  {format(new Date(project.start_date), "MMM d")} – {format(new Date(project.end_date), "MMM d, yyyy")}
                </span>
              )}
              <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${STATUS_STYLE[project.status] || STATUS_STYLE.active}`}>
                {project.status || "active"}
              </span>
            </div>
          </div>

          <button onClick={() => { setWizardRequestIds([]); setWizardOpen(true); }} className="bg-primary/15 hover:bg-primary/25 border border-primary/30 text-primary text-sm font-semibold px-4 min-h-[44px] py-2.5 rounded-xl flex items-center gap-2 transition-all flex-shrink-0">
            <FileText className="w-4 h-4" />
            Send change order
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-900/50 border border-white/5 rounded-xl p-1 mb-6 overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 min-w-max px-3 min-h-[44px] py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === tab
                ? "bg-primary/20 text-primary"
                : "text-white/40 hover:text-white/70"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "Overview" && (
        <div className="space-y-4">
          {/* Key metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Total alerts", value: (requests || []).length, color: "text-white" },
              { label: "Creep value", value: `$${totalCreepValue.toLocaleString()}`, color: "text-amber-400" },
              { label: "Recovered", value: `$${recoveredValue.toLocaleString()}`, color: "text-emerald-400" },
              { label: "Deliverables", value: `${(deliverables || []).filter(d => d.is_completed).length}/${(deliverables || []).length}`, color: "text-indigo-400" },
            ].map(m => (
              <div key={m.label} className="bg-slate-900 border border-white/5 rounded-xl p-4">
                <p className="text-white/40 text-xs mb-1">{m.label}</p>
                <p className={`font-extrabold text-xl ${m.color}`}>{m.value}</p>
              </div>
            ))}
          </div>

          {/* Description */}
          {project.description && (
            <div className="bg-slate-900 border border-white/5 rounded-xl p-4">
              <p className="text-white/40 text-xs font-medium mb-2">Scope description</p>
              <p className="text-white/70 text-sm leading-relaxed">{project.description}</p>
            </div>
          )}

          {/* Deliverables */}
          {(deliverables || []).length > 0 && (
            <div className="bg-slate-900 border border-white/5 rounded-xl p-4">
              <p className="text-white/40 text-xs font-medium mb-3">Deliverables</p>
              <div className="space-y-2">
                {deliverables.map(d => (
                  <div key={d.id} className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${d.is_completed ? "border-emerald-500 bg-emerald-500/20" : "border-white/15"}`}>
                      {d.is_completed && <Check className="w-3 h-3 text-emerald-400" />}
                    </div>
                    <span className={`text-sm ${d.is_completed ? "text-white/30 line-through" : "text-white/70"}`}>{d.name}</span>
                    {d.estimated_hours && <span className="text-white/20 text-xs ml-auto">{d.estimated_hours}h</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Creep history chart */}
          <div className="bg-slate-900 border border-white/5 rounded-xl p-4">
            <p className="text-white/60 text-sm font-semibold mb-3">Creep history</p>
            <CreepHistoryChart project={project} requests={requests} />
          </div>
        </div>
      )}

      {activeTab === "Requests" && (
        <div className="space-y-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {["all", "pending", "approved", "billed", "rejected"].map(f => (
              <button
                key={f}
                onClick={() => setReqFilter(f)}
                className={`px-3 min-h-[44px] py-2 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                  reqFilter === f ? "bg-primary/20 text-primary" : "bg-white/5 text-white/40 hover:text-white/70"
                }`}
              >
                {f === "all" ? "All" : f.replace(/_/g, " ")}
              </button>
            ))}
          </div>

          {filteredRequests.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-10">No requests found.</p>
          ) : (
            <div className="space-y-2">
              {filteredRequests.map(req => {
                const badge = REQ_BADGE[req.ai_classification] || REQ_BADGE.needs_review;
                return (
                  <div key={req.id} className="bg-slate-900 border border-white/5 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-white/70 text-sm leading-relaxed flex-1">{req.raw_text}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full border flex-shrink-0 ${badge.cls}`}>{badge.label}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      {req.estimated_hours > 0 && <span className="text-white/30 text-xs">{req.estimated_hours}h</span>}
                      {req.estimated_value > 0 && <span className="text-amber-400 text-xs font-semibold">${req.estimated_value}</span>}
                      <span className="text-white/20 text-xs capitalize">{(req.user_decision || "pending").replace(/_/g, " ")}</span>
                      {req.created_date && !isNaN(new Date(req.created_date)) && <span className="text-white/20 text-xs ml-auto">{format(new Date(req.created_date), "MMM d, yyyy")}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === "Change Orders" && (
        <div className="space-y-2">
          {(changeOrders || []).length === 0 ? (
            <p className="text-white/30 text-sm text-center py-10">No change orders yet.</p>
          ) : (
            changeOrders.map(co => (
              <div key={co.id} className="bg-slate-900 border border-white/5 rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm">{co.title}</p>
                  {co.description && <p className="text-white/40 text-xs mt-0.5 line-clamp-1">{co.description}</p>}
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-white font-bold text-sm">${(co.amount || co.additional_amount || 0).toLocaleString()}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${CO_BADGE[co.status] || CO_BADGE.draft}`}>{co.status}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "Invoices" && (
        <div className="space-y-2">
          {(invoices || []).length === 0 ? (
            <p className="text-white/30 text-sm text-center py-10">No invoices yet.</p>
          ) : (
            invoices.map(inv => (
              <div key={inv.id} className="bg-slate-900 border border-white/5 rounded-xl p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-white font-semibold text-sm">Invoice #{inv.invoice_number}</p>
                  {inv.due_date && !isNaN(new Date(inv.due_date)) && <p className="text-white/30 text-xs mt-0.5">Due {format(new Date(inv.due_date), "MMM d, yyyy")}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-white font-bold text-sm">${(inv.amount || 0).toLocaleString()}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${INV_BADGE[inv.status] || INV_BADGE.draft}`}>{inv.status}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {wizardOpen && (
        <ChangeOrderWizard
          projectId={PROJECT_ID}
          requestIds={wizardRequestIds}
          onClose={() => setWizardOpen(false)}
          onCreated={() => { setWizardOpen(false); qc.invalidateQueries({ queryKey: ["change-orders", PROJECT_ID] }); }}
        />
      )}

      {activeTab === "Files" && (
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-8 text-center">
          <File className="w-10 h-10 text-white/10 mx-auto mb-3" />
          <p className="text-white/40 text-sm font-medium">File storage</p>
          <p className="text-white/20 text-xs mt-1">Contract, scope docs, and deliverable files — coming soon.</p>
        </div>
      )}
    </div>
  );
}