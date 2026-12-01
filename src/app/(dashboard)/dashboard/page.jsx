"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Files,
  HardDrive,
  Activity,
  Cloud,
  KeyRound,
  FolderKanban,
  Upload,
  PlusCircle,
  Plug,
  ArrowUpRight,
} from "lucide-react";
import StatsCard from "@/Components/dashboard/StatsCard";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";
import EmptyState from "@/Components/dashboard/EmptyState";

function formatBytes(bytes) {
  const num = Number(bytes || 0);
  if (num === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(num) / Math.log(k));
  return `${(num / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard/stats").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/dashboard/activity").then((r) => (r.ok ? r.json() : { activities: [] })),
    ])
      .then(([statsData, actData]) => {
        setData(statsData);
        setActivities(actData?.activities || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton rows={5} />
      </div>
    );
  }

  const stats = data?.stats || {
    totalProjects: 0,
    totalFiles: 0,
    storageUsed: 0,
    apiRequests: 0,
    connectedDrives: 0,
    activeApiKeys: 0,
  };

  return (
    <div className="space-y-8">
      {/* Welcome & Quick Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back{data?.user?.name ? `, ${data.user.name}` : ""}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage your projects, Google Drive storage, files, and API keys.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/projects/new"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
          >
            <PlusCircle size={16} />
            Create Project
          </Link>
          <Link
            href="/dashboard/files"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Upload size={16} />
            Upload File
          </Link>
        </div>
      </div>

      {/* 6 Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatsCard
          title="Total Projects"
          value={stats.totalProjects}
          description="Active workspaces"
          icon={FolderKanban}
        />
        <StatsCard
          title="Total Files"
          value={stats.totalFiles}
          description="Stored across projects"
          icon={Files}
        />
        <StatsCard
          title="Storage Used"
          value={formatBytes(stats.storageUsed)}
          description="Tracked file volume"
          icon={HardDrive}
        />
        <StatsCard
          title="API Requests"
          value={stats.apiRequests}
          description="Total logged requests"
          icon={Activity}
        />
        <StatsCard
          title="Connected Drives"
          value={stats.connectedDrives}
          description="Google Drive accounts"
          icon={Cloud}
        />
        <StatsCard
          title="Active API Keys"
          value={stats.activeApiKeys}
          description="Live & test keys"
          icon={KeyRound}
        />
      </div>

      {/* Quick Action Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Create Project",
            desc: "Start a new isolated storage workspace",
            href: "/dashboard/projects/new",
            icon: PlusCircle,
          },
          {
            title: "Upload File",
            desc: "Upload images, videos, or PDFs",
            href: "/dashboard/files",
            icon: Upload,
          },
          {
            title: "Connect Google Drive",
            desc: "Link a Google account via OAuth",
            href: "/dashboard/integrations/google",
            icon: Plug,
          },
          {
            title: "Generate API Key",
            desc: "Create live or test credentials",
            href: "/dashboard/api-keys",
            icon: KeyRound,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              href={item.href}
              className="group rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <Icon size={18} className="text-blue-600" />
                <ArrowUpRight
                  size={15}
                  className="text-slate-400 group-hover:text-blue-600 transition-colors"
                />
              </div>
              <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                {item.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">{item.desc}</p>
            </Link>
          );
        })}
      </div>

      {/* Recent Projects & Recent Files */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Projects
            </h2>
            <Link
              href="/dashboard/projects"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View all
            </Link>
          </div>
          {!data?.recentProjects?.length ? (
            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description="Create your first project to start organizing files."
              action={
                <Link
                  href="/dashboard/projects/new"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Create Project
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.recentProjects.map((p) => (
                <Link
                  key={p.id}
                  href={`/dashboard/projects/${p.id}`}
                  className="flex items-center justify-between py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 px-2 rounded-lg transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {p.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {p.slug} • {p.environment}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {p.file_count} files
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Activity
            </h2>
          </div>
          {activities.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="No activity yet"
              description="Actions like creating projects, uploading files, and generating keys appear here."
            />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {activities.slice(0, 6).map((act) => (
                <div key={act.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      {act.details || act.action}
                    </p>
                    {act.project_name && (
                      <p className="text-xs text-slate-500">{act.project_name}</p>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {new Date(act.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
