import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { apiFetch } from "../api/client";
import type { DashboardSummary, Directive } from "../types/api";
import { TimelineAlert } from "../components/TimelineAlert";
import { ContemptRadar } from "../components/ContemptRadar";

type RadarRow = {
  case_id: string;
  case_number: string;
  court_name: string;
  directive: Directive;
};

function StatCard({
  label,
  count,
  colorClass
}: {
  label: string;
  count: number;
  colorClass: string;
}) {
  return (
    <div className="border border-white/10 rounded-xl bg-black/30 backdrop-blur-sm text-slate-100 p-4">
      <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{label}</div>
      <div className={`mt-2 text-3xl font-bold ${colorClass}`}>{count}</div>
    </div>
  );
}

export function Dashboard() {
  const summary = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => apiFetch<DashboardSummary>("/api/dashboard/summary"),
    retry: false,
  });

  const directives = useQuery({
    queryKey: ["dashboard-directives"],
    queryFn: () => apiFetch<{ items: RadarRow[] }>("/api/dashboard/directives?limit=50&page=1"),
    retry: false,
  });

  const s = summary.data;
  const rows = directives.data?.items ?? [];
  const [showAllTypes, setShowAllTypes] = useState(false);

  const visibleRows = showAllTypes
    ? rows
    : rows.filter((r) => !r.directive.directive_type || r.directive.directive_type === "government_action" || r.directive.directive_type === "ongoing_injunction");

  const t0 = visibleRows.filter((r) => r.directive.risk_level === "overdue").length;
  const t3 = visibleRows.filter((r) => r.directive.risk_level === "critical").length;

  return (
    <div className="space-y-4">
      {/* ── Government header banner ─────────────────────────────────── */}
      <div className="flex items-center gap-5 p-5 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md shadow-lg shadow-black/40">
        {/* Left: Emblem */}
        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-saffron/60 shadow-lg shadow-saffron/20 shrink-0">
          <img src="/emblem.jpeg" alt="Karnataka High Court" className="w-full h-full object-cover" />
        </div>

        {/* Center: Title block */}
        <div className="flex-1 min-w-0">
          <div className="text-[10px] text-saffron/80 uppercase tracking-[0.25em] font-semibold mb-0.5">Government of Karnataka</div>
          <div className="text-lg font-bold text-white tracking-wide leading-tight">High Court of Karnataka</div>
          <div className="text-xs text-slate-300 mt-0.5 font-medium">Court Order Compliance Monitoring System</div>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-[10px] text-slate-500 font-mono bg-white/5 px-2 py-0.5 rounded border border-white/10">AadeshPaalan</span>
            <span className="text-[10px] text-slate-500 font-mono bg-white/5 px-2 py-0.5 rounded border border-white/10">Internal Use Only</span>
            <span className="text-[10px] text-slate-500 font-mono bg-white/5 px-2 py-0.5 rounded border border-white/10">JWT Secured</span>
          </div>
        </div>

        {/* Right: Status */}
        <div className="text-right shrink-0 space-y-1">
          <div className="text-[10px] text-slate-500 uppercase tracking-widest">System Status</div>
          <div className="text-sm text-risk-compliant font-bold">● LIVE</div>
          <div className="text-[10px] text-slate-500">Auditable &amp; Append-Only</div>
          <div className="text-[10px] text-slate-600 font-mono">{new Date().toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}</div>
        </div>
      </div>

      <TimelineAlert t3={t3} t0={t0} />

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        <StatCard label="Overdue" count={s?.overdue_count ?? 0} colorClass="text-risk-overdue" />
        <StatCard label="Critical" count={s?.critical_count ?? 0} colorClass="text-risk-critical" />
        <StatCard label="Due Soon" count={s?.due_soon_count ?? 0} colorClass="text-risk-dueSoon" />
        <StatCard label="Watch" count={s?.watch_count ?? 0} colorClass="text-risk-watch" />
        <StatCard label="Compliant" count={s?.compliant_count ?? 0} colorClass="text-risk-compliant" />
      </div>

      <ContemptRadar
        rows={visibleRows}
        showAllTypes={showAllTypes}
        onToggleTypes={() => setShowAllTypes((v) => !v)}
        onExportCsv={() => {
          const header = ["case_number", "directive_text", "owner", "deadline", "risk"].join(",");
          const lines = rows.map((r) =>
            [
              r.case_number,
              JSON.stringify(r.directive.directive_text),
              JSON.stringify(r.directive.owner_designation),
              r.directive.deadline ?? "",
              r.directive.risk_level ?? ""
            ].join(",")
          );
          const csv = [header, ...lines].join("\n");
          const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "aadeshpaalan-directives.csv";
          a.click();
          URL.revokeObjectURL(url);
        }}
      />

      {(summary.isLoading || directives.isLoading) && (
        <div className="text-sm text-slate-400">Loading dashboard data…</div>
      )}
      {(summary.isError || directives.isError) && (
        <div className="text-sm text-risk-overdue">
          Unable to load dashboard data. Check backend connectivity and authentication.
        </div>
      )}
    </div>
  );
}

