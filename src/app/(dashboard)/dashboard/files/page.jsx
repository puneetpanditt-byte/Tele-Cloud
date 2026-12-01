"use client";

import React, { useEffect, useState } from "react";
import { Upload, Search, Download, Trash2, Edit2, Files } from "lucide-react";
import PageHeader from "@/Components/dashboard/PageHeader";
import EmptyState from "@/Components/dashboard/EmptyState";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";
import Modal from "@/Components/dashboard/Modal";
import { useToast } from "@/Components/dashboard/ToastProvider";

export default function GlobalFilesPage() {
  const { addToast } = useToast();
  const [files, setFiles] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");
  const [selectedProject, setSelectedProject] = useState("");
  const [uploading, setUploading] = useState(false);
  const [renameTarget, setRenameTarget] = useState(null);
  const [newName, setNewName] = useState("");

  const loadFiles = async () => {
    setLoading(true);
    const params = new URLSearchParams({ search, category, sort });
    const res = await fetch(`/api/files?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setFiles(data.files || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => (r.ok ? r.json() : { projects: [] }))
      .then((d) => {
        const list = d.projects || [];
        setProjects(list);
        if (list[0]) setSelectedProject(list[0].id);
      });
  }, []);

  useEffect(() => {
    loadFiles();
  }, [category, sort]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!selectedProject) {
      addToast("Please create or select a project first", "error");
      return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("projectId", selectedProject);

    const res = await fetch("/api/files/upload", { method: "POST", body: formData });
    const data = await res.json();
    setUploading(false);
    if (res.ok) {
      addToast(`Uploaded "${file.name}"`, "success");
      loadFiles();
    } else {
      addToast(data.error || "Upload failed", "error");
    }
  };

  const handleRename = async (e) => {
    e.preventDefault();
    if (!renameTarget) return;
    const res = await fetch(`/api/files/${renameTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
    if (res.ok) {
      addToast("File renamed", "success");
      setRenameTarget(null);
      loadFiles();
    } else {
      addToast("Failed to rename file", "error");
    }
  };

  const handleDelete = async (fileId) => {
    const res = await fetch(`/api/files/${fileId}`, { method: "DELETE" });
    if (res.ok) {
      addToast("File deleted", "success");
      loadFiles();
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Files"
        description="Browse, upload, and manage files across all your projects."
        actions={
          <div className="flex items-center gap-2">
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900"
            >
              {projects.length === 0 && <option value="">No projects</option>}
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer">
              <Upload size={16} />
              {uploading ? "Uploading..." : "Upload File"}
              <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
            </label>
          </div>
        }
      />

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadFiles();
          }}
          className="relative flex-1 max-w-sm"
        >
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm dark:border-slate-800 dark:bg-slate-900"
          />
        </form>

        <div className="flex gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900"
          >
            <option value="all">All Types</option>
            <option value="images">Images</option>
            <option value="videos">Videos</option>
            <option value="pdfs">PDFs</option>
            <option value="documents">Documents</option>
            <option value="audio">Audio</option>
            <option value="archives">Archives</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900"
          >
            <option value="newest">Newest</option>
            <option value="name">Name</option>
            <option value="size">Size</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : files.length === 0 ? (
        <EmptyState
          icon={Files}
          title="No files found"
          description="Select a project and upload your first file."
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:bg-slate-800/50">
              <tr>
                <th className="px-5 py-3">File</th>
                <th className="px-5 py-3">Project</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Size</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {files.map((f) => (
                <tr key={f.id}>
                  <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-white">
                    {f.name}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{f.project_name}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{f.category}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {(Number(f.size_bytes) / 1024).toFixed(1)} KB
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => {
                        setRenameTarget(f);
                        setNewName(f.name);
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                    >
                      <Edit2 size={14} />
                    </button>
                    <a
                      href={`/api/files/${f.id}/download`}
                      className="inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                    >
                      <Download size={14} />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(f.id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename File"
      >
        <form onSubmit={handleRename} className="space-y-4">
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Save Name
          </button>
        </form>
      </Modal>
    </div>
  );
}
