"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Files,
  HardDrive,
  Activity,
  KeyRound,
  Settings,
  Cloud,
} from "lucide-react";
import PageHeader from "@/Components/dashboard/PageHeader";
import StatsCard from "@/Components/dashboard/StatsCard";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";
import EmptyState from "@/Components/dashboard/EmptyState";

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/projects/${projectId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [projectId]);

  if (loading) return <LoadingSkeleton rows={5} />;
  if (!data?.project) {
    return (
      <EmptyState
        title="Project not found"
        description="This project may have been deleted or you do not have access."
        action={
          <Link
            href="/dashboard/projects"
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Projects
          </Link>
        }
      />
    );
  }

  const { project, recentFiles, recentActivity, driveConnections } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.name}
        description={`Slug: ${project.slug} • Status: ${project.status} • Env: ${project.environment}`}
        actions={
          <Link
            href={`/dashboard/projects/${projectId}/settings`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <Settings size={15} /> Settings
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Files" value={project.file_count} icon={Files} />
        <StatsCard
          title="Storage Used"
          value={`${(Number(project.storage_used || 0) / (1024 * 1024)).toFixed(2)} MB`}
          icon={HardDrive}
        />
        <StatsCard
          title="API Requests"
          value={project.api_request_count}
          icon={Activity}
        />
        <StatsCard
          title="Active API Keys"
          value={project.active_keys_count}
          icon={KeyRound}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Google Drive Connection
          </h3>
          {driveConnections.length === 0 ? (
            <EmptyState
              icon={Cloud}
              title="No Drive assigned"
              description="Assign a Google Drive account to store this project's files."
              action={
                <Link
                  href={`/dashboard/projects/${projectId}/storage`}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Assign Google Drive
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {driveConnections.map((d) => (
                <div
                  key={d.assignment_id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {d.google_email}
                    </p>
                    <p className="text-xs text-slate-500">Status: {d.status}</p>
                  </div>
                  {d.is_default && (
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                      Default
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Files ({recentFiles.length})
            </h3>
            <Link
              href={`/dashboard/projects/${projectId}/files`}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Manage Files
            </Link>
          </div>
          {recentFiles.length === 0 ? (
            <EmptyState
              icon={Files}
              title="No files uploaded yet"
              description="Upload images, videos, or PDFs to this project."
              action={
                <Link
                  href={`/dashboard/projects/${projectId}/files`}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Upload File
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentFiles.map((f) => (
                <div key={f.id} className="py-2.5 flex justify-between text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                    {f.name}
                  </span>
                  <span className="text-xs text-slate-500">
                    {(Number(f.size_bytes) / 1024).toFixed(1)} KB
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {recentActivity.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">
            Recent Activity
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentActivity.map((a) => (
              <div key={a.id} className="py-2.5 flex justify-between text-xs">
                <span className="text-slate-700 dark:text-slate-300">
                  {a.details || a.action}
                </span>
                <span className="text-slate-400">
                  {new Date(a.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
