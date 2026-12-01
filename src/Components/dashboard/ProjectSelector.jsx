"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FolderKanban, ChevronDown } from "lucide-react";

export default function ProjectSelector() {
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => (r.ok ? r.json() : { projects: [] }))
      .then((d) => setProjects(d.projects || []))
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setSelected(val);
    if (val) {
      router.push(`/dashboard/projects/${val}`);
    }
  };

  return (
    <div className="relative hidden sm:flex items-center">
      <FolderKanban
        size={15}
        className="pointer-events-none absolute left-3 text-slate-400"
      />
      <select
        value={selected}
        onChange={handleChange}
        aria-label="Select project"
        className="appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
      >
        <option value="">Jump to project...</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-2.5 text-slate-400"
      />
    </div>
  );
}
