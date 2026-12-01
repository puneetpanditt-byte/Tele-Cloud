"use client";

import React, { useEffect, useState } from "react";
import { Activity, CheckCircle2, AlertCircle, HardDrive, Download } from "lucide-react";
import PageHeader from "@/Components/dashboard/PageHeader";
import StatsCard from "@/Components/dashboard/StatsCard";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";

export default function UsagePage() {
  const [data, setData] = useState(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/usage?days=${days}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [days]);

  const exportCsv = () => {
    if (!data?.daily?.length) return;
    const rows = [
      ["Date", "Requests", "Uploaded Bytes", "Downloaded Bytes"],
      ...data.daily.map((d) => [d.day, d.requests, d.uploaded_bytes, d.downloaded_bytes]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `telecloud-usage-${days}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSkeleton rows={4} />;
  const s = data?.summary || {};

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usage & Analytics"
        description="Monitor API requests, bandwidth, and storage across your account."
        actions={
          <div className="flex items-center gap-2">
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900"
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Requests" value={s.total_requests || 0} icon={Activity} />
        <StatsCard title="Successful" value={s.successful_requests || 0} icon={CheckCircle2} />
        <StatsCard title="Failed" value={s.failed_requests || 0} icon={AlertCircle} />
        <StatsCard
          title="Storage Used"
          value={`${(Number(s.storage_used || 0) / (1024 * 1024)).toFixed(2)} MB`}
          icon={HardDrive}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          Project-wise Usage
        </h3>
        {!data?.byProject?.length ? (
          <p className="text-sm text-slate-500">No project usage recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {data.byProject.map((p) => (
              <div key={p.id} className="py-3 flex justify-between">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {p.name}
                </span>
                <span className="text-xs text-slate-500">{p.requests} requests</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
