"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Upload,
  Download,
  Trash2,
  Files,
  Folder,
  Image as ImageIcon,
  Film,
  FileText,
  Music,
  Archive,
  ChevronRight,
  Search,
  Share2,
  DatabaseBackup,
  Eye,
  LayoutGrid,
  List,
  Copy,
} from "lucide-react";
import PageHeader from "@/Components/dashboard/PageHeader";
import EmptyState from "@/Components/dashboard/EmptyState";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";
import Modal from "@/Components/dashboard/Modal";
import { useToast } from "@/Components/dashboard/ToastProvider";

const FOLDERS = [
  { id: "images", label: "Images", icon: ImageIcon, color: "text-blue-600 bg-blue-50 dark:bg-blue-950/60" },
  { id: "videos", label: "Videos", icon: Film, color: "text-violet-600 bg-violet-50 dark:bg-violet-950/60" },
  { id: "pdfs", label: "PDFs", icon: FileText, color: "text-rose-600 bg-rose-50 dark:bg-rose-950/60" },
  { id: "documents", label: "Documents", icon: FileText, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60" },
  { id: "audio", label: "Audio", icon: Music, color: "text-amber-600 bg-amber-50 dark:bg-amber-950/60" },
  { id: "archives", label: "Archives", icon: Archive, color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60" },
  { id: "other", label: "Other", icon: Folder, color: "text-slate-600 bg-slate-100 dark:bg-slate-800" },
];

export default function ProjectFilesPage() {
  const { projectId } = useParams();
  const { addToast } = useToast();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [activeFolder, setActiveFolder] = useState("all");
  const [search, setSearch] = useState("");
  const [backupEnabled, setBackupEnabled] = useState(false);
  const [backupDays, setBackupDays] = useState(3);
  const [backingUp, setBackingUp] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [previewFile, setPreviewFile] = useState(null);

  const load = async () => {
    setLoading(true);
    const [filesRes, projRes] = await Promise.all([
      fetch(`/api/files?projectId=${projectId}`),
      fetch(`/api/projects/${projectId}`),
    ]);
    if (filesRes.ok) {
      const data = await filesRes.json();
      setFiles(data.files || []);
    }
    if (projRes.ok) {
      const pData = await projRes.json();
      if (pData?.project) {
        setBackupEnabled(Boolean(pData.project.backup_enabled));
        setBackupDays(Number(pData.project.backup_interval_days || 3));
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [projectId]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("projectId", projectId);

    const res = await fetch("/api/files/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    setUploading(false);
    if (res.ok) {
      addToast(`Uploaded "${file.name}" into ${data.file?.category || "Drive"} folder`, "success");
      load();
    } else {
      addToast(data.error || "Upload failed", "error");
    }
  };

  const handleDelete = async (fileId) => {
    const res = await fetch(`/api/files/${fileId}`, { method: "DELETE" });
    if (res.ok) {
      addToast("File deleted", "success");
      load();
    }
  };

  const handleShare = async (fileId, expiresInDays = null) => {
    const res = await fetch(`/api/files/${fileId}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expiresInDays }),
    });
    const data = await res.json();
    if (res.ok && data.shareUrl) {
      navigator.clipboard.writeText(data.shareUrl);
      addToast(
        expiresInDays
          ? `Expiring (${expiresInDays}d) share link copied`
          : "Share link copied to clipboard",
        "success"
      );
    } else {
      addToast(data.error || "Failed to create share link", "error");
    }
  };

  const handleBackupConfig = async (enabled, days) => {
    setBackupEnabled(enabled);
    setBackupDays(days);
    const res = await fetch(`/api/projects/${projectId}/backup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "configure",
        backup_enabled: enabled,
        backup_interval_days: days,
      }),
    });
    if (res.ok) {
      addToast(
        enabled ? `Auto backup set to every ${days} day(s)` : "Auto backup disabled",
        "success"
      );
    }
  };

  const handleBackupNow = async () => {
    setBackingUp(true);
    const res = await fetch(`/api/projects/${projectId}/backup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "run" }),
    });
    setBackingUp(false);
    if (res.ok) {
      addToast("Backup saved to Google Drive /backup folder", "success");
    } else {
      addToast("Backup failed", "error");
    }
  };

  const filteredFiles = files.filter((f) => {
    const matchesFolder = activeFolder === "all" || f.category === activeFolder;
    const matchesSearch =
      !search || f.name.toLowerCase().includes(search.toLowerCase());
    return matchesFolder && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Project Files"
        description="Files are automatically organized by type into Google Drive folders."
        actions={
          <label className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer">
            <Upload size={16} />
            {uploading ? "Uploading..." : "Upload File"}
            <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        }
      />

      {/* Breadcrumb & View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <button
            type="button"
            onClick={() => setActiveFolder("all")}
            className="hover:text-blue-600 cursor-pointer"
          >
            TeleCloud
          </button>
          <ChevronRight size={14} className="text-slate-400" />
          <button
            type="button"
            onClick={() => setActiveFolder("all")}
            className="hover:text-blue-600 cursor-pointer"
          >
            Project Root
          </button>
          {activeFolder !== "all" && (
            <>
              <ChevronRight size={14} className="text-slate-400" />
              <span className="capitalize text-blue-600">{activeFolder}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900"
            />
          </div>
          <div className="flex items-center rounded-xl border border-slate-200 bg-white p-0.5 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Gallery View"
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === "grid"
                  ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
                  : "text-slate-400"
              }`}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              title="List View"
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === "list"
                  ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
                  : "text-slate-400"
              }`}
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Auto Backup Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center dark:bg-indigo-950/60">
            <DatabaseBackup size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Auto Backup to Drive (/backup)
            </p>
            <p className="text-xs text-slate-500">
              Automatically snapshots project files on schedule
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={backupEnabled}
              onChange={(e) => handleBackupConfig(e.target.checked, backupDays)}
              className="h-4 w-4"
            />
            Enable
          </label>
          <select
            value={backupDays}
            onChange={(e) => handleBackupConfig(backupEnabled, Number(e.target.value))}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
          >
            <option value={1}>Every 1 day</option>
            <option value={3}>Every 3 days</option>
            <option value={7}>Every 7 days</option>
            <option value={30}>Every 30 days</option>
          </select>
          <button
            type="button"
            onClick={handleBackupNow}
            disabled={backingUp}
            className="rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 cursor-pointer disabled:opacity-60"
          >
            {backingUp ? "Backing up..." : "Backup Now"}
          </button>
        </div>
      </div>

      {/* Category Folder Cards (shown at root) */}
      {activeFolder === "all" && !search && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {FOLDERS.map((folder) => {
            const Icon = folder.icon;
            const count = files.filter((f) => f.category === folder.id).length;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => setActiveFolder(folder.id)}
                className="rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-blue-400 hover:shadow-md transition-all cursor-pointer dark:border-slate-800 dark:bg-slate-900"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${folder.color}`}>
                  <Icon size={20} />
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {folder.label}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{count} files</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Files inside selected folder (or search results) */}
      {(activeFolder !== "all" || search) && (
        loading ? (
          <LoadingSkeleton rows={4} />
        ) : filteredFiles.length === 0 ? (
          <EmptyState
            icon={Files}
            title="No files in this folder"
            description="Upload any photo, video, PDF, or document — TeleCloud will sort it automatically."
          />
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredFiles.map((f) => {
              const fileUrl = `/api/files/${f.id}/download`;
              const isImage = f.mime_type?.startsWith("image/");
              const isVideo = f.mime_type?.startsWith("video/");
              return (
                <div
                  key={f.id}
                  className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
                >
                  <div
                    onClick={() => setPreviewFile(f)}
                    className="h-40 bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden cursor-pointer relative"
                  >
                    {isImage ? (
                      <img
                        src={fileUrl}
                        alt={f.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : isVideo ? (
                      <video src={fileUrl} className="w-full h-full object-cover" muted />
                    ) : (
                      <FileText size={36} className="text-slate-400" />
                    )}
                    <span className="absolute top-2 right-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                      {f.category}
                    </span>
                  </div>
                  <div className="p-3.5 space-y-2.5">
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {f.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {(Number(f.size_bytes) / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setPreviewFile(f)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        <Eye size={13} /> Preview
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleShare(f.id)}
                          title="Copy CDN share link"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                        >
                          <Share2 size={14} />
                        </button>
                        <a
                          href={`${fileUrl}?download=1`}
                          title="Download"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                        >
                          <Download size={14} />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDelete(f.id)}
                          title="Delete"
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:bg-slate-800/50">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Folder</th>
                  <th className="px-5 py-3">Size</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredFiles.map((f) => (
                  <tr key={f.id}>
                    <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-white">
                      {f.name}
                    </td>
                    <td className="px-5 py-3.5 text-xs capitalize text-slate-500">
                      {f.category}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {(Number(f.size_bytes) / 1024).toFixed(1)} KB
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setPreviewFile(f)}
                        title="Preview"
                        className="inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShare(f.id)}
                        title="Copy share link"
                        className="inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                      >
                        <Share2 size={15} />
                      </button>
                      <a
                        href={`/api/files/${f.id}/download?download=1`}
                        className="inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                      >
                        <Download size={15} />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDelete(f.id)}
                        className="inline-flex p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      <Modal
        open={Boolean(previewFile)}
        onClose={() => setPreviewFile(null)}
        title={previewFile?.name || "Media Preview"}
      >
        {previewFile && (
          <div className="space-y-4">
            <div className="rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center max-h-[340px]">
              {previewFile.mime_type?.startsWith("image/") ? (
                <img
                  src={`/api/files/${previewFile.id}/download`}
                  alt={previewFile.name}
                  className="max-h-[340px] object-contain"
                />
              ) : previewFile.mime_type?.startsWith("video/") ? (
                <video
                  src={`/api/files/${previewFile.id}/download`}
                  controls
                  className="max-h-[340px] w-full"
                />
              ) : previewFile.mime_type === "application/pdf" ? (
                <iframe
                  src={`/api/files/${previewFile.id}/download`}
                  className="w-full h-[340px]"
                  title={previewFile.name}
                />
              ) : (
                <p className="p-8 text-xs text-slate-500">
                  Preview not available for {previewFile.mime_type}.
                </p>
              )}
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Developer Embed Snippets
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const origin = window.location.origin;
                    const url = `${origin}/api/files/${previewFile.id}/download`;
                    const tag = previewFile.mime_type?.startsWith("video/")
                      ? `<video src="${url}" controls />`
                      : `<img src="${url}" alt="${previewFile.name}" />`;
                    navigator.clipboard.writeText(tag);
                    addToast("HTML embed copied", "success");
                  }}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400 cursor-pointer"
                >
                  Copy HTML Tag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const origin = window.location.origin;
                    const url = `${origin}/api/files/${previewFile.id}/download`;
                    navigator.clipboard.writeText(`![${previewFile.name}](${url})`);
                    addToast("Markdown copied", "success");
                  }}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400 cursor-pointer"
                >
                  Copy Markdown
                </button>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleShare(previewFile.id, null)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  <Copy size={14} /> Copy Public CDN Link
                </button>
                <button
                  type="button"
                  onClick={() => handleShare(previewFile.id, 7)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                >
                  7-Day Link
                </button>
              </div>
              <a
                href={`/api/files/${previewFile.id}/download?download=1`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                <Download size={14} /> Download
              </a>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
