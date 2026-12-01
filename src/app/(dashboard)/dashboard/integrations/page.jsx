"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cloud, Plug, CheckCircle2, Trash2, Star } from "lucide-react";
import PageHeader from "@/Components/dashboard/PageHeader";
import EmptyState from "@/Components/dashboard/EmptyState";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";
import { useToast } from "@/Components/dashboard/ToastProvider";

export default function IntegrationsPage() {
  const { addToast } = useToast();
  const [accounts, setAccounts] = useState([]);
  const [oauthConfigured, setOauthConfigured] = useState(true);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/integrations/google/accounts");
    if (res.ok) {
      const data = await res.json();
      setAccounts(data.accounts || []);
      setOauthConfigured(data.oauthConfigured);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSetDefault = async (accountId) => {
    const res = await fetch(`/api/integrations/google/accounts/${accountId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    if (res.ok) {
      addToast("Default Google Drive updated", "success");
      load();
    }
  };

  const handleDisconnect = async (accountId) => {
    const res = await fetch(`/api/integrations/google/accounts/${accountId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      addToast("Google Drive disconnected", "success");
      load();
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Integrations"
        description="Connect and manage your Google Drive storage accounts."
        actions={
          <Link
            href="/dashboard/integrations/google"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plug size={16} /> Manage Google Drive
          </Link>
        }
      />

      {!oauthConfigured && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
          <strong>Configuration Required:</strong> Set{" "}
          <code className="font-mono">GOOGLE_CLIENT_ID</code>,{" "}
          <code className="font-mono">GOOGLE_CLIENT_SECRET</code>, and{" "}
          <code className="font-mono">GOOGLE_REDIRECT_URI</code> in{" "}
          <code className="font-mono">.env</code> to enable Google OAuth.
        </div>
      )}

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : accounts.length === 0 ? (
        <EmptyState
          icon={Cloud}
          title="No Google Drive accounts connected"
          description="Connect one or more Google Drive accounts to store your project files."
          action={
            <a
              href="/api/integrations/google/connect"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Connect Google Drive
            </a>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {accounts.map((acc) => (
            <div
              key={acc.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {acc.google_email}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {acc.google_name || "Google Account"} •{" "}
                    {acc.assigned_projects?.length || 0} assigned projects
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 size={12} /> {acc.status}
                </span>
              </div>

              <div className="mt-4 text-xs text-slate-500">
                Quota:{" "}
                {(Number(acc.storage_used || 0) / (1024 * 1024 * 1024)).toFixed(2)}{" "}
                GB /{" "}
                {acc.storage_limit
                  ? `${(Number(acc.storage_limit) / (1024 * 1024 * 1024)).toFixed(1)} GB`
                  : "Unknown"}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                {acc.is_default ? (
                  <span className="text-xs font-semibold text-blue-600">
                    Default Account
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(acc.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-600 cursor-pointer"
                  >
                    <Star size={13} /> Set Default
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDisconnect(acc.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  <Trash2 size={13} /> Disconnect
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
