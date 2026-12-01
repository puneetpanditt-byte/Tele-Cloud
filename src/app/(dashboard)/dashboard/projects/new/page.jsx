"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/Components/dashboard/PageHeader";
import { useToast } from "@/Components/dashboard/ToastProvider";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function NewProjectPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [environment, setEnvironment] = useState("production");
  const [driveConnectionId, setDriveConnectionId] = useState("");
  const [drives, setDrives] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/integrations/google/accounts")
      .then((r) => (r.ok ? r.json() : { accounts: [] }))
      .then((d) => setDrives(d.accounts || []))
      .catch(() => {});
  }, []);

  const handleNameChange = (val) => {
    setName(val);
    setSlug(
      val
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "")
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          description,
          environment,
          driveConnectionId: driveConnectionId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast(data.error || "Failed to create project", "error");
      } else {
        addToast("Project created successfully", "success");
        router.push(`/dashboard/projects/${data.project.id}`);
      }
    } catch {
      addToast("Network error while creating project", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Create Project"
        description="Set up a new isolated storage project."
        actions={
          <Link
            href="/dashboard/projects"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft size={16} /> Back
          </Link>
        }
      />

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
            Project Name
          </label>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="e.g. Marketing Assets"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
            Project Slug
          </label>
          <input
            type="text"
            required
            minLength={2}
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="marketing-assets"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional project description..."
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Environment
            </label>
            <input
              type="text"
              readOnly
              value="Production"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Connected Google Drive Account
            </label>
            <select
              value={driveConnectionId}
              onChange={(e) => setDriveConnectionId(e.target.value)}
              required={drives.length > 0}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {drives.length === 0 ? (
                <option value="">No Google Drive connected — connect first</option>
              ) : (
                drives.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.google_email}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
          >
            {submitting && <Loader2 size={16} className="animate-spin" />}
            Create Project
          </button>
        </div>
      </form>
    </div>
  );
}
