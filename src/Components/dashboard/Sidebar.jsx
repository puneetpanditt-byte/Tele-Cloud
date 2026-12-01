"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Files,
  Folder,
  Plug,
  KeyRound,
  BookOpen,
  BarChart3,
  Settings,
  ShieldCheck,
  Menu,
  X,
  Cloud,
  HardDrive,
  CircleHelp,
  ChevronRight,
  UserCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Layers,
  PlusCircle,
  ArrowLeft,
} from "lucide-react";

const navGroups = [
  {
    label: "",
    items: [
      {
        name: "Overview",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "All Files",
        href: "/dashboard/files",
        icon: Files,
      },
      {
        name: "Folders",
        href: "/dashboard/folders",
        icon: Folder,
      },
      {
        name: "Integrations",
        href: "/dashboard/integrations",
        icon: Plug,
      },
    ],
  },
  {
    label: "PROJECTS",
    items: [
      {
        name: "All Projects",
        href: "/dashboard/projects",
        icon: Layers,
      },
      {
        name: "Create Project",
        href: "/dashboard/projects/new",
        icon: PlusCircle,
      },
    ],
  },
  {
    label: "DEVELOPER",
    items: [
      {
        name: "API Keys",
        href: "/dashboard/api-keys",
        icon: KeyRound,
      },
      {
        name: "Documentation",
        href: "/dashboard/docs",
        icon: BookOpen,
      },
      {
        name: "Usage & Analytics",
        href: "/dashboard/usage",
        icon: BarChart3,
      },
    ],
  },
  {
    label: "ACCOUNT",
    items: [
      {
        name: "Profile Settings",
        href: "/dashboard/settings/profile",
        icon: Settings,
      },
      {
        name: "Security",
        href: "/dashboard/settings/security",
        icon: ShieldCheck,
      },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [driveUsage, setDriveUsage] = useState({ used: 0, limit: 0, connected: false });
  const [userInfo, setUserInfo] = useState({ name: "My Account", email: "TeleCloud User" });

  useEffect(() => {
    fetch("/api/integrations/google/accounts")
      .then((r) => (r.ok ? r.json() : { accounts: [] }))
      .then((d) => {
        const accs = d.accounts || [];
        if (accs.length > 0) {
          const used = accs.reduce((sum, a) => sum + Number(a.storage_used || 0), 0);
          const limit = accs.reduce((sum, a) => sum + Number(a.storage_limit || 0), 0);
          setDriveUsage({ used, limit, connected: true });
        }
      })
      .catch(() => {});

    fetch("/api/dashboard/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) {
          setUserInfo({
            name: d.user.name || "My Account",
            email: d.user.email || "TeleCloud User",
          });
        }
      })
      .catch(() => {});
  }, []);

  const projectMatch = pathname.match(/^\/dashboard\/projects\/([^/]+)/);
  const activeProjectId =
    projectMatch && projectMatch[1] !== "new" ? projectMatch[1] : null;

  const displayedGroups = activeProjectId
    ? [
        {
          label: "PROJECT WORKSPACE",
          items: [
            {
              name: "Overview",
              href: `/dashboard/projects/${activeProjectId}`,
              icon: LayoutDashboard,
            },
            {
              name: "Files",
              href: `/dashboard/projects/${activeProjectId}/files`,
              icon: Files,
            },
            {
              name: "API Keys",
              href: `/dashboard/projects/${activeProjectId}/api-keys`,
              icon: KeyRound,
            },
            {
              name: "Usage",
              href: `/dashboard/projects/${activeProjectId}/usage`,
              icon: BarChart3,
            },
            {
              name: "Settings",
              href: `/dashboard/projects/${activeProjectId}/settings`,
              icon: Settings,
            },
          ],
        },
      ]
    : navGroups;

  const isActive = (href) => {
    if (href === "/dashboard" || (activeProjectId && href === `/dashboard/projects/${activeProjectId}`)) {
      return pathname === href;
    }
    if (href === "/dashboard/projects") {
      return (
        pathname === "/dashboard/projects" ||
        (pathname.startsWith("/dashboard/projects/") &&
          pathname !== "/dashboard/projects/new")
      );
    }

    return pathname === href || pathname.startsWith(href + "/");
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-lg  border-gray-200 bg-white text-gray-700 shadow-sm md:hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        aria-label="Open sidebar"
      >
        <Menu size={21} />
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex h-screen
          flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-white
          transition-all duration-300 rounded-tr-3xl
          md:sticky md:top-0 md:z-30 md:translate-x-0
          ${collapsed ? "w-[84px]" : "w-[300px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Logo */}
        <div
          className={`flex h-[76px] items-center  border-slate-100 ${
            collapsed ? "justify-center px-3" : "justify-between px-6"
          }`}
        >
          {!collapsed && (
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="TeleCloud Logo"
                className="h-15 w-auto rounded-xl "
              />
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  TeleCloud
                </span>
              </div>
            </div>
          )}

          {/* Desktop Collapse / Expand */}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Show sidebar" : "Hide sidebar"}
            className="hidden md:flex rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900 cursor-pointer transition-colors"
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>

          {/* Mobile Close */}
          <button
            type="button"
            onClick={closeMobile}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 md:hidden cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-6 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-4 py-6">
          {activeProjectId && (
            <Link
              href="/dashboard/projects"
              onClick={closeMobile}
              className={`flex items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                collapsed ? "justify-center p-2.5" : "gap-2 px-3.5 py-2.5"
              }`}
              title="Back to All Projects"
            >
              <ArrowLeft size={15} />
              {!collapsed && <span>All Projects</span>}
            </Link>
          )}
          {displayedGroups.map((group) => (
            <div key={group.label}>
              {group.label && !collapsed && (
                <p className="mb-2.5 px-3 text-[11px] font-bold tracking-[1.5px] text-slate-400">
                  {group.label}
                </p>
              )}

              <div className="space-y-1.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobile}
                      title={collapsed ? item.name : undefined}
                      aria-current={active ? "page" : undefined}
                      className={`
                        group flex items-center rounded-xl
                        text-[15px] font-semibold transition-allduration-200
                        ${collapsed ? "justify-center px-2 py-3.5" : "gap-3.5 px-4 py-3.5"}
                        ${
                          active
                            ? "bg-fuchsia-600 text-white shadow-md shadow-fuchsia-600/20"
                            : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-900 dark:hover:text-white"
                        }
                      `}
                    >
                      <Icon
                        size={20}
                        strokeWidth={active ? 2.2 : 1.9}
                        className={
                          active
                            ? "text-white shrink-0"
                            : "text-slate-400 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-white shrink-0"
                        }
                      />

                      {!collapsed && <span className="flex-1">{item.name}</span>}

                      {!collapsed && active && (
                        <span className="h-2 w-2 rounded-full bg-white" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Storage Widget & User Profile */}
        <div className="border-t border-slate-100 dark:border-slate-800 p-4 space-y-3 bg-slate-50/60 dark:bg-slate-900/50">
          {!collapsed && (
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <HardDrive size={14} className="text-blue-600" />
                  Google Drive
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {driveUsage.connected
                    ? `${(driveUsage.used / (1024 * 1024 * 1024)).toFixed(1)} / ${(driveUsage.limit / (1024 * 1024 * 1024)).toFixed(0)} GB`
                    : "Not Connected"}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-500"
                  style={{
                    width:
                      driveUsage.connected && driveUsage.limit > 0
                        ? `${Math.min(100, Math.round((driveUsage.used / driveUsage.limit) * 100))}%`
                        : "0%",
                  }}
                />
              </div>
            </div>
          )}

          <div
            className={`flex items-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs ${
              collapsed ? "justify-center p-2.5" : "gap-3 p-3"
            }`}
          >
            <img
              src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(
                userInfo.email || userInfo.name
              )}`}
              alt={userInfo.name}
              className="h-10 w-10 rounded-full bg-blue-50 dark:bg-blue-950 object-cover shrink-0 border border-slate-200 dark:border-slate-700"
            />

            {!collapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                    {userInfo.name}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {userInfo.email}
                  </p>
                </div>

                <Settings size={17} className="text-slate-400 hover:text-slate-700 transition-colors" />
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
