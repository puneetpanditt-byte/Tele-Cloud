"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import ProjectSelector from "./ProjectSelector";
import NotificationMenu from "./NotificationMenu";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  const pathname = usePathname();
  const rawPage = pathname.split("/").filter(Boolean).pop() || "Dashboard";
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    rawPage
  );
  const projectMatch = pathname.match(/^\/dashboard\/projects\/([^/]+)/);
  const activeProjectId =
    projectMatch && projectMatch[1] !== "new" ? projectMatch[1] : null;

  const [projectName, setProjectName] = useState("");
  const [userSeed, setUserSeed] = useState("telecloud");

  useEffect(() => {
    if (activeProjectId && isUuid) {
      fetch(`/api/projects/${activeProjectId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.project?.name) setProjectName(d.project.name);
        })
        .catch(() => {});
    } else {
      setProjectName("");
    }
  }, [activeProjectId, isUuid]);

  const page = isUuid
    ? projectName || "Project"
    : rawPage.replaceAll("-", " ");

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user?.email) setUserSeed(d.user.email);
      })
      .catch(() => {});
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-6 pl-16 md:pl-6 dark:border-slate-800 dark:bg-slate-950/90">
      <div>
        <h2 className="text-lg sm:text-xl font-bold capitalize tracking-tight text-slate-900 dark:text-white">
          {page}
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <ProjectSelector />
        <ThemeToggle />
        <NotificationMenu />
        <Link
          href="/dashboard/settings/profile"
          aria-label="Profile Settings"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white overflow-hidden hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900"
        >
          <img
            src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(
              userSeed
            )}`}
            alt="User Avatar"
            className="h-full w-full object-cover"
          />
        </Link>
      </div>
    </header>
  );
}
