"use client";

import React, { useEffect, useState } from "react";
import PageHeader from "@/Components/dashboard/PageHeader";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";
import { useToast } from "@/Components/dashboard/ToastProvider";

export default function SettingsPreferencesPage() {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [theme, setTheme] = useState("light");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) {
          setTheme(d.settings.theme || "light");
          setEmailNotifications(d.settings.email_notifications !== false);
          setSecurityAlerts(d.settings.security_alerts !== false);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        theme,
        email_notifications: emailNotifications,
        security_alerts: securityAlerts,
      }),
    });
    setSaving(false);
    if (res.ok) {
      localStorage.setItem("telecloud-theme", theme);
      document.documentElement.classList.toggle("dark", theme === "dark");
      addToast("Preferences saved", "success");
    } else {
      addToast("Failed to save preferences", "error");
    }
  };

  if (loading) return <LoadingSkeleton rows={3} />;

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Preferences"
        description="Manage theme and notification preferences."
      />

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div>
          <label className="block text-sm font-semibold mb-1.5">Theme</label>
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>

        <label className="flex items-center justify-between text-sm">
          <span>Email notifications</span>
          <input
            type="checkbox"
            checked={emailNotifications}
            onChange={(e) => setEmailNotifications(e.target.checked)}
            className="h-4 w-4"
          />
        </label>

        <label className="flex items-center justify-between text-sm">
          <span>Security alerts</span>
          <input
            type="checkbox"
            checked={securityAlerts}
            onChange={(e) => setSecurityAlerts(e.target.checked)}
            className="h-4 w-4"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Preferences"}
        </button>
      </form>
    </div>
  );
}
