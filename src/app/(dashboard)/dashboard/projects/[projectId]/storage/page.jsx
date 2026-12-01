"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Cloud, HardDrive, Trash2 } from "lucide-react";
import PageHeader from "@/Components/dashboard/PageHeader";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";
import EmptyState from "@/Components/dashboard/EmptyState";
import { useToast } from "@/Components/dashboard/ToastProvider";

export default function ProjectStoragePage() {
  const { projectId } = useParams();
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDrive, setSelectedDrive] = useState("");

  const load = async () => {
    setLoading(true);
    const res = await fetch(`/api/projects/${projectId}/storage`);
    if (res.ok) {
      setData(await res.json());
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [projectId]);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedDrive) return;
    const res = await fetch(`/api/projects/${projectId}/storage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ driveConnectionId: selectedDrive }),
    });
    if (res.ok) {
      addToast("Google Drive assigned to project", "success");
      setSelectedDrive("");
      load();
    } else {
      addToast("Failed to assign Drive", "error");
    }
  };

  const handleRemove = async (driveConnectionId) => {
    const res = await fetch(
      `/api/projects/${projectId}/storage?driveConnectionId=${driveConnectionId}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      addToast("Drive assignment removed", "success");
      load();
    }
  };

  if (loading) return <LoadingSkeleton rows={4} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Project Storage"
        description={`Manage Google Drive assignment for ${data?.project?.name || "project"}`}
        actions={
          <Link
            href="/dashboard/integrations/google"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            Connect New Google Account
          </Link>
        }
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 mb-4">
          <HardDrive size={18} className="text-blue-600" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Project Usage: {((data?.projectStorageUsed || 0) / (1024 * 1024)).toFixed(2)} MB ({data?.fileCount || 0} files)
          </h3>
        </div>

        <form onSubmit={handleAssign} className="flex flex-col sm:flex-row gap-3 mb-6">
          <select
            value={selectedDrive}
            onChange={(e) => setSelectedDrive(e.target.value)}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">Select a connected Google Drive account...</option>
            {(data?.allAccounts || []).map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.google_email} ({acc.status})
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={!selectedDrive}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            Assign as Default
          </button>
        </form>

        {!data?.assigned?.length ? (
          <EmptyState
            icon={Cloud}
            title="No Google Drive assigned"
            description="Assign a connected Google Drive account above."
          />
        ) : (
          <div className="space-y-3">
            {data.assigned.map((item) => (
              <div
                key={item.assignment_id}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.google_email}
                  </p>
                  <p className="text-xs text-slate-500">
                    Folder ID: {item.drive_folder_id || "Root"} • Status: {item.status}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(item.drive_connection_id)}
                  className="p-2 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
