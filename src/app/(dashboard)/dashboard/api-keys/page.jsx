"use client";

import React, { useEffect, useState } from "react";
import { KeyRound, Plus, Copy, RefreshCw, Trash2, Eye, Edit2 } from "lucide-react";
import PageHeader from "@/Components/dashboard/PageHeader";
import Modal from "@/Components/dashboard/Modal";
import EmptyState from "@/Components/dashboard/EmptyState";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";
import { useToast } from "@/Components/dashboard/ToastProvider";

export default function GlobalApiKeysPage() {
  const { addToast } = useToast();
  const [keys, setKeys] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [projectId, setProjectId] = useState("");
  const [name, setName] = useState("");
  const [environment] = useState("live");
  const [newSecret, setNewSecret] = useState("");
  const [viewKey, setViewKey] = useState(null);
  const [editKey, setEditKey] = useState(null);
  const [editName, setEditName] = useState("");
  const [editStatus, setEditStatus] = useState("active");

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/api-keys");
    if (res.ok) {
      const data = await res.json();
      setKeys(data.apiKeys || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    fetch("/api/projects")
      .then((r) => (r.ok ? r.json() : { projects: [] }))
      .then((d) => {
        const list = d.projects || [];
        setProjects(list);
        if (list[0]) setProjectId(list[0].id);
      });
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/api-keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, name, environment }),
    });
    const data = await res.json();
    if (res.ok) {
      setNewSecret(data.secretKey);
      setName("");
      setModalOpen(false);
      addToast("API key generated", "success");
      load();
    } else {
      addToast(data.error || "Failed to generate key", "error");
    }
  };

  const handleRotate = async (keyId) => {
    const res = await fetch(`/api/api-keys/${keyId}/rotate`, { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      setNewSecret(data.secretKey);
      addToast("API key rotated", "success");
      load();
    }
  };

  const handleRevoke = async (keyId) => {
    const res = await fetch(`/api/api-keys/${keyId}`, { method: "DELETE" });
    if (res.ok) {
      addToast("API key revoked", "success");
      load();
    }
  };

  const handleViewKey = async (k) => {
    setViewKey({ ...k, secretKey: null, loadingSecret: true });
    try {
      const res = await fetch(`/api/api-keys/${k.id}`);
      if (res.ok) {
        const data = await res.json();
        setViewKey({ ...k, secretKey: data.secretKey, loadingSecret: false });
      } else {
        setViewKey({ ...k, secretKey: null, loadingSecret: false });
      }
    } catch {
      setViewKey({ ...k, secretKey: null, loadingSecret: false });
    }
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    if (!editKey) return;
    const res = await fetch(`/api/api-keys/${editKey.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName, status: editStatus }),
    });
    if (res.ok) {
      addToast("API key updated", "success");
      setEditKey(null);
      load();
    } else {
      addToast("Failed to update API key", "error");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="API Keys"
        description="Manage live API keys across all your TeleCloud projects."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            <Plus size={16} /> Generate Key
          </button>
        }
      />

      {newSecret && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/50">
          <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
            Copy your secret key now — it will not be shown again:
          </p>
          <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 font-mono text-xs border border-amber-200 dark:bg-slate-900 dark:border-amber-900">
            <span className="truncate">{newSecret}</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(newSecret);
                addToast("Copied to clipboard", "success");
              }}
              className="inline-flex items-center gap-1 text-blue-600 font-semibold cursor-pointer"
            >
              <Copy size={14} /> Copy
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : keys.length === 0 ? (
        <EmptyState
          icon={KeyRound}
          title="No API keys yet"
          description="Generate a live key for any project to start integrating."
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:bg-slate-800/50">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Project</th>
                <th className="px-5 py-3">Prefix</th>
                <th className="px-5 py-3">Env</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {keys.map((k) => (
                <tr key={k.id}>
                  <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                    {k.name}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{k.project_name}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                    {k.key_prefix}...
                  </td>
                  <td className="px-5 py-3.5 text-xs uppercase">{k.environment}</td>
                  <td className="px-5 py-3.5 text-xs">{k.status}</td>
                  <td className="px-5 py-3.5 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => handleViewKey(k)}
                      title="View key"
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditKey(k);
                        setEditName(k.name);
                        setEditStatus(k.status);
                      }}
                      title="Edit key"
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRotate(k.id)}
                      title="Rotate key"
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                    >
                      <RefreshCw size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRevoke(k.id)}
                      title="Revoke key"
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Generate Live API Key">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Project</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Key Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Backend Service"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Generate Live Key
          </button>
        </form>
      </Modal>

      <Modal open={Boolean(viewKey)} onClose={() => setViewKey(null)} title="API Key Details">
        {viewKey && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Name</span>
              <span className="font-semibold">{viewKey.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Prefix</span>
              <span className="font-mono text-xs">{viewKey.key_prefix}...</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Environment</span>
              <span className="uppercase text-xs font-semibold">{viewKey.environment}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status</span>
              <span className="text-xs font-semibold">{viewKey.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Created</span>
              <span className="text-xs">{new Date(viewKey.created_at).toLocaleString()}</span>
            </div>
            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-500">API Key</span>
              {viewKey.loadingSecret ? (
                <p className="text-xs text-slate-400">Decrypting...</p>
              ) : viewKey.secretKey ? (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 font-mono text-xs">
                  <span className="truncate">{viewKey.secretKey}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(viewKey.secretKey);
                      addToast("API key copied", "success");
                    }}
                    className="inline-flex items-center gap-1 text-blue-600 font-semibold shrink-0 cursor-pointer"
                  >
                    <Copy size={13} /> Copy
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Rotate this key to view and copy a new secret.
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(editKey)} onClose={() => setEditKey(null)} title="Edit API Key">
        <form onSubmit={handleEditSave} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Key Name</label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Status</label>
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="active">Active</option>
              <option value="revoked">Revoked</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Save Changes
          </button>
        </form>
      </Modal>
    </div>
  );
}
