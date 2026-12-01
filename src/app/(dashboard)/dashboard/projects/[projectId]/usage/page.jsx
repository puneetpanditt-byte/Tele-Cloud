"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Activity, CheckCircle2, AlertCircle, HardDrive } from "lucide-react";
import PageHeader from "@/Components/dashboard/PageHeader";
import StatsCard from "@/Components/dashboard/StatsCard";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";

export default function ProjectUsagePage() {
  const { projectId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/projects/${projectId}/usage`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [projectId]);

  if (loading) return <LoadingSkeleton rows={4} />;

  const s = data?.summary || {};

  return (
    <div className="space-y-6">
      <PageHeader
        title="Project Usage"
        description={`Analytics for ${data?.project?.name || "project"}`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Requests" value={s.total_requests || 0} icon={Activity} />
        <StatsCard title="Successful" value={s.successful_requests || 0} icon={CheckCircle2} />
        <StatsCard title="Failed" value={s.failed_requests || 0} icon={AlertCircle} />
        <StatsCard
          title="Storage Used"
          value={`${((Number(s.storage_used || 0)) / (1024 * 1024)).toFixed(2)} MB`}
          icon={HardDrive}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          Daily Activity (Last 30 Days)
        </h3>
        {!data?.daily?.length ? (
          <p className="text-sm text-slate-500">No usage records yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {data.daily.map((row) => (
              <div key={row.day} className="py-2.5 flex justify-between">
                <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                  {row.day}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {row.requests} requests
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
