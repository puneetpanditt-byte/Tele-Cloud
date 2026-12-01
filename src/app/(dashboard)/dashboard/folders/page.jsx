"use client";

import React, { useEffect, useState } from "react";
import { Folder, FolderPlus, Trash2, ChevronRight } from "lucide-react";
import PageHeader from "@/Components/dashboard/PageHeader";
import EmptyState from "@/Components/dashboard/EmptyState";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";
import Modal from "@/Components/dashboard/Modal";
import { useToast } from "@/Components/dashboard/ToastProvider";

export default function FoldersPage() {
  const { addToast } = useToast();
  const [folders, setFolders] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [breadcrumbs, setBreadcrumbs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [folderName, setFolderName] = useState("");

  const currentParentId = breadcrumbs[breadcrumbs.length - 1]?.id || "root";

  const loadFolders = async () => {
    setLoading(true);
    const params = new URLSearchParams({
      parentId: currentParentId,
      ...(selectedProject ? { projectId: selectedProject } : {}),
    });
    const res = await fetch(`/api/folders?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setFolders(data.folders || []);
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
    loadFolders();
  }, [selectedProject, currentParentId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!selectedProject) {
      addToast("Select a project first", "error");
      return;
    }
    const res = await fetch("/api/folders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: folderName,
        projectId: selectedProject,
        parentId: currentParentId === "root" ? null : currentParentId,
      }),
    });
    if (res.ok) {
      addToast("Folder created", "success");
      setFolderName("");
      setModalOpen(false);
      loadFolders();
    } else {
      addToast("Failed to create folder", "error");
    }
  };

  const handleDelete = async (folderId) => {
    const res = await fetch(`/api/folders/${folderId}`, { method: "DELETE" });
    if (res.ok) {
      addToast("Folder deleted", "success");
      loadFolders();
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Folders"
        description="Organize project files with nested folders."
        actions={
          <div className="flex items-center gap-2">
            <select
              value={selectedProject}
              onChange={(e) => {
                setSelectedProject(e.target.value);
                setBreadcrumbs([]);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              <FolderPlus size={16} /> New Folder
            </button>
          </div>
        }
      />

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
        <button
          type="button"
          onClick={() => setBreadcrumbs([])}
          className="hover:text-blue-600 cursor-pointer"
        >
          Root
        </button>
        {breadcrumbs.map((b, idx) => (
          <React.Fragment key={b.id}>
            <ChevronRight size={14} className="text-slate-400" />
            <button
              type="button"
              onClick={() => setBreadcrumbs(breadcrumbs.slice(0, idx + 1))}
              className="hover:text-blue-600 cursor-pointer"
            >
              {b.name}
            </button>
          </React.Fragment>
        ))}
      </div>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : folders.length === 0 ? (
        <EmptyState
          icon={Folder}
          title="No folders here"
          description="Create a folder to organize your project files."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {folders.map((f) => (
            <div
              key={f.id}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-blue-300 transition-all dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => setBreadcrumbs([...breadcrumbs, { id: f.id, name: f.name }])}
                className="flex items-center gap-3 text-left cursor-pointer"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950">
                  <Folder size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {f.name}
                  </p>
                  <p className="text-xs text-slate-500">{f.file_count} files</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(f.id)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Folder">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            type="text"
            required
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            placeholder="Folder name"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Create Folder
          </button>
        </form>
      </Modal>
    </div>
  );
}
