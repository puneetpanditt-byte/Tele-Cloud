"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/Components/dashboard/PageHeader";
import { authClient } from "@/lib/auth/client";
import { useToast } from "@/Components/dashboard/ToastProvider";

export default function SecuritySettingsPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (error) {
        addToast(error.message || "Failed to change password", "error");
      } else {
        addToast("Password updated", "success");
        setCurrentPassword("");
        setNewPassword("");
      }
    } catch {
      addToast("Failed to change password", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/auth");
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Security"
        description="Manage your password and active session."
      />

      <form
        onSubmit={handleChangePassword}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <h3 className="text-base font-bold">Change Password</h3>
        <div>
          <label className="block text-sm font-semibold mb-1">
            Current Password
          </label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">
            New Password
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-60"
        >
          {saving ? "Updating..." : "Update Password"}
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold">Session</h3>
        <p className="text-xs text-slate-500 mt-1">
          Sign out of your current TeleCloud session.
        </p>
        <button
          type="button"
          onClick={handleSignOut}
          className="mt-4 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer dark:border-slate-700 dark:text-slate-200"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
