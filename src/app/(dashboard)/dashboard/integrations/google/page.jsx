"use client";

import React, { useEffect, useState } from "react";
import { Cloud, ExternalLink, ShieldCheck } from "lucide-react";
import PageHeader from "@/Components/dashboard/PageHeader";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";

export default function GoogleIntegrationPage() {
  const [accounts, setAccounts] = useState([]);
  const [oauthConfigured, setOauthConfigured] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/integrations/google/accounts")
      .then((r) => (r.ok ? r.json() : { accounts: [], oauthConfigured: false }))
      .then((d) => {
        setAccounts(d.accounts || []);
        setOauthConfigured(d.oauthConfigured);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Google Drive Integration"
        description="Authorize Google Drive accounts with drive.file scope and offline refresh tokens."
        actions={
          <a
            href="/api/integrations/google/connect"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <ExternalLink size={16} /> Connect Google Account
          </a>
        }
      />

      {!oauthConfigured && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <p className="font-bold mb-1">Google OAuth Environment Variables Missing</p>
          <p className="text-xs">
            Add <code className="font-mono">GOOGLE_CLIENT_ID</code>,{" "}
            <code className="font-mono">GOOGLE_CLIENT_SECRET</code>, and{" "}
            <code className="font-mono">GOOGLE_REDIRECT_URI</code> (e.g.{" "}
            <code className="font-mono">http://localhost:3000/api/integrations/google/callback</code>)
            to your <code className="font-mono">.env</code> file.
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <ShieldCheck size={18} className="text-emerald-600" />
          Connected Google Drive Accounts ({accounts.length})
        </div>

        {loading ? (
          <LoadingSkeleton rows={2} />
        ) : accounts.length === 0 ? (
          <p className="text-sm text-slate-500">
            No Google Drive accounts connected yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {accounts.map((acc) => (
              <div key={acc.id} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Cloud size={18} className="text-blue-600" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {acc.google_email}
                    </p>
                    <p className="text-xs text-slate-500">
                      Root Folder ID: {acc.root_folder_id || "TeleCloud"}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-600">
                  {acc.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
