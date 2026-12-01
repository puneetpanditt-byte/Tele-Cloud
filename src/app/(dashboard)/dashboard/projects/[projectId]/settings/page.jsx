"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import PageHeader from "@/Components/dashboard/PageHeader";
import ConfirmDialog from "@/Components/dashboard/ConfirmDialog";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";
import { useToast } from "@/Components/dashboard/ToastProvider";

export default function ProjectSettingsPage() {
  const { projectId } = useParams();
  const router = useRouter();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("active");
  const [createdAt, setCreatedAt] = useState("");

  useEffect(() => {
    fetch(`/api/projects/${projectId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.project) {
          setName(d.project.name);
          setSlug(d.project.slug);
          setDescription(d.project.description || "");
          setStatus(d.project.status);
          setCreatedAt(d.project.created_at);
        }
      })
      .finally(() => setLoading(false));
  }, [projectId]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch(`/api/projects/${projectId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug, description, status }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      addToast("Project settings saved", "success");
    } else {
      addToast(data.error || "Failed to update project", "error");
    }
  };

  const handleDelete = async () => {
    const res = await fetch(`/api/projects/${projectId}`, { method: "DELETE" });
    if (res.ok) {
      addToast("Project deleted", "success");
      router.push("/dashboard/projects");
    } else {
      addToast("Failed to delete project", "error");
    }
  };

  if (loading) return <LoadingSkeleton rows={4} />;

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Project Settings"
        description={
          createdAt
            ? `Created on ${new Date(createdAt).toLocaleDateString()}`
            : "Manage project configuration"
        }
      />

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-white">
            Project Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-white">
            Slug
          </label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-mono dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-white">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-white">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>

      <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-6 dark:border-rose-900 dark:bg-rose-950/30">
        <h3 className="text-base font-bold text-rose-700 dark:text-rose-400">
          Danger Zone
        </h3>
        <p className="text-xs text-rose-600 dark:text-rose-300 mt-1">
          Deleting this project permanently removes its files metadata and API keys.
        </p>
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
        >
          Delete Project
        </button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        danger
        title="Delete Project"
        description="This action cannot be undone. Are you sure?"
        confirmLabel="Delete"
      />
    </div>
  );
}
