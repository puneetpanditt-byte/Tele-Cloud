"use client";

import React, { useEffect, useState } from "react";
import { Mail, MailOpen, CheckCheck, Bell } from "lucide-react";
import PageHeader from "@/Components/dashboard/PageHeader";
import EmptyState from "@/Components/dashboard/EmptyState";
import LoadingSkeleton from "@/Components/dashboard/LoadingSkeleton";
import { useToast } from "@/Components/dashboard/ToastProvider";

export default function NotificationsPage() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/notifications");
    if (res.ok) {
      const data = await res.json();
      const list = data.notifications || [];
      setItems(list);
      if (list.length > 0 && !selected) {
        setSelected(list[0]);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    const res = await fetch("/api/notifications", { method: "PATCH" });
    if (res.ok) {
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      if (selected) setSelected((s) => ({ ...s, is_read: true }));
      addToast("All notifications marked as read", "success");
    }
  };

  const unreadCount = items.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description={`${unreadCount} unread message${unreadCount === 1 ? "" : "s"} in your inbox`}
        actions={
          unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              <CheckCheck size={15} /> Mark all read
            </button>
          )
        }
      />

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="Your inbox is empty"
          description="Notifications about projects, API keys, and Google Drive activity will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs dark:border-slate-800 dark:bg-slate-900 min-h-[460px]">
          {/* Left: Mail List */}
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 max-h-[540px] overflow-y-auto">
            {items.map((n) => {
              const isSelected = selected?.id === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelected(n)}
                  className={`w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-blue-50/70 dark:bg-blue-950/40"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div className="mt-0.5 text-blue-600 shrink-0">
                    {n.is_read ? <MailOpen size={16} /> : <Mail size={16} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-sm truncate ${
                          n.is_read
                            ? "font-medium text-slate-700 dark:text-slate-300"
                            : "font-bold text-slate-900 dark:text-white"
                        }`}
                      >
                        {n.title}
                      </p>
                      {!n.is_read && (
                        <span className="h-2 w-2 rounded-full bg-blue-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {n.message}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {new Date(n.created_at).toLocaleString()}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Reading Pane */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            {selected ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-blue-700 dark:bg-blue-950 dark:text-blue-300 mb-2">
                      {selected.type || "info"}
                    </span>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      {selected.title}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      TeleCloud System • {new Date(selected.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {selected.message}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Select a notification to read.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
