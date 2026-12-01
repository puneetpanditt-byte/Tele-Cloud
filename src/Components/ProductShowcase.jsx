'use client';

import React, { useState } from 'react';
import {
  Folder,
  FileText,
  Image as ImageIcon,
  Film,
  Archive,
  UploadCloud,
  HardDrive,
  Share2,
  Search,
  Check,
  Copy,
  Lock,
  Globe,
  Users,
  MoreHorizontal,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  Clock,
  LayoutGrid,
  List,
} from 'lucide-react';

const TABS = [
  { id: 'files', label: 'File Manager', icon: Folder },
  { id: 'upload', label: 'Upload Interface', icon: UploadCloud },
  { id: 'storage', label: 'Storage Usage', icon: HardDrive },
  { id: 'sharing', label: 'Sharing & Access', icon: Share2 },
];

const INITIAL_FILES = [
  {
    name: 'Brand Guidelines 2026.pdf',
    type: 'pdf',
    size: '14.2 MB',
    updated: '2 mins ago',
    shared: true,
    icon: FileText,
    color: 'text-rose-600 bg-rose-50',
  },
  {
    name: 'Product Launch Keynote.mp4',
    type: 'video',
    size: '428.5 MB',
    updated: '1 hour ago',
    shared: true,
    icon: Film,
    color: 'text-violet-600 bg-violet-50',
  },
  {
    name: 'Hero Illustrations Pack.zip',
    type: 'archive',
    size: '86.0 MB',
    updated: 'Yesterday',
    shared: false,
    icon: Archive,
    color: 'text-amber-600 bg-amber-50',
  },
  {
    name: 'Dashboard Mockups.png',
    type: 'image',
    size: '8.4 MB',
    updated: 'Nov 28',
    shared: true,
    icon: ImageIcon,
    color: 'text-blue-600 bg-blue-50',
  },
  {
    name: 'Q4 Financial Model.xlsx',
    type: 'doc',
    size: '3.1 MB',
    updated: 'Nov 25',
    shared: false,
    icon: FileText,
    color: 'text-emerald-600 bg-emerald-50',
  },
];

const STORAGE_BREAKDOWN = [
  { label: 'Videos & Media', used: '22.4 GB', percent: 45, color: 'bg-violet-500' },
  { label: 'Documents & PDFs', used: '10.8 GB', percent: 22, color: 'bg-blue-500' },
  { label: 'Backups & Archives', used: '6.9 GB', percent: 14, color: 'bg-amber-500' },
  { label: 'Images & Assets', used: '2.7 GB', percent: 6, color: 'bg-emerald-500' },
];

const ProductShowcase = () => {
  const [activeTab, setActiveTab] = useState('files');
  const [viewMode, setViewMode] = useState('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [accessLevel, setAccessLevel] = useState('anyone');
  const [permission, setPermission] = useState('viewer');
  const [uploadProgress, setUploadProgress] = useState(72);

  const filteredFiles = INITIAL_FILES.filter((file) =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCopyLink = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulateUpload = () => {
    setUploadProgress(15);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 17;
      });
    }, 220);
  };

  return (
    <section
      id="showcase"
      className="relative w-full py-20 md:py-28 bg-slate-50/60 border-slate-200/70 overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white to-transparent" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
            Your Google Drive,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
              Reimagined
            </span>
          </h2>
          <p className="mt-4 text-base md:text-lg text-slate-600 leading-relaxed">
            Explore the TeleCloud workspace — manage files, upload at full
            speed, track storage usage, and share securely with your team.
          </p>
        </div>
        {/* Dashboard Preview Window */}
        <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-200/70 overflow-hidden">
          {/* Browser Top Bar */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-slate-200 bg-slate-50/80">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-400" />
              <span className="w-3 h-3 rounded-full bg-amber-400" />
              <span className="w-3 h-3 rounded-full bg-emerald-400" />
            </div>
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1 rounded-lg bg-white border border-slate-200 text-xs text-slate-500 font-mono">
              <Lock className="w-3 h-3 text-emerald-600" />
              <span>telecloud/{activeTab}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Drive Synced</span>
            </div>
          </div>

          {/* Dashboard Body */}
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px]">
            {/* Left Sidebar */}
            <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/50 p-5 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center gap-2.5 px-2 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                    T
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 leading-none">
                      TeleCloud
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Workspace Pro
                    </p>
                  </div>
                </div>

                <nav className="space-y-1">
                  {TABS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-blue-50 text-blue-700'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Mini Storage Widget */}
              <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-2">
                  <span>Google Drive</span>
                  <span className="text-slate-500">42.8 / 100 GB</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full w-[43%] rounded-full bg-gradient-to-r from-blue-600 to-indigo-600" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2">
                  57.2 GB available across connected Drive
                </p>
              </div>
            </aside>

            {/* Main Content Area */}
            <div className="lg:col-span-9 p-6 sm:p-8 bg-white">
              {/* TAB 1: FILE MANAGER */}
              {activeTab === 'files' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                        My Drive / TeleCloud Assets
                      </p>
                      <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                        All Files
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search files..."
                          className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 w-44 sm:w-56"
                        />
                      </div>
                      <div className="flex items-center rounded-xl border border-slate-200 p-0.5 bg-slate-50">
                        <button
                          onClick={() => setViewMode('list')}
                          aria-label="List view"
                          className={`p-1.5 rounded-lg cursor-pointer ${
                            viewMode === 'list'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500'
                          }`}
                        >
                          <List className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setViewMode('grid')}
                          aria-label="Grid view"
                          className={`p-1.5 rounded-lg cursor-pointer ${
                            viewMode === 'grid'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500'
                          }`}
                        >
                          <LayoutGrid className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {viewMode === 'list' ? (
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <div className="grid grid-cols-12 px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                        <div className="col-span-6">Name</div>
                        <div className="col-span-2">Size</div>
                        <div className="col-span-3">Modified</div>
                        <div className="col-span-1 text-right">Action</div>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {filteredFiles.map((file) => {
                          const Icon = file.icon;
                          return (
                            <div
                              key={file.name}
                              className="grid grid-cols-12 items-center px-4 py-3 hover:bg-slate-50/80 transition-colors text-sm"
                            >
                              <div className="col-span-6 flex items-center gap-3 min-w-0">
                                <div
                                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${file.color}`}
                                >
                                  <Icon className="w-4 h-4" />
                                </div>
                                <span className="font-medium text-slate-800 truncate">
                                  {file.name}
                                </span>
                              </div>
                              <div className="col-span-2 text-slate-500 text-xs sm:text-sm">
                                {file.size}
                              </div>
                              <div className="col-span-3 text-slate-500 text-xs sm:text-sm">
                                {file.updated}
                              </div>
                              <div className="col-span-1 flex justify-end">
                                <button
                                  type="button"
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                                >
                                  <MoreHorizontal className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {filteredFiles.map((file) => {
                        const Icon = file.icon;
                        return (
                          <div
                            key={file.name}
                            className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all bg-white"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center ${file.color}`}
                              >
                                <Icon className="w-5 h-5" />
                              </div>
                              {file.shared && (
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                                  Shared
                                </span>
                              )}
                            </div>
                            <p className="font-semibold text-slate-900 text-sm truncate">
                              {file.name}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                              {file.size} • {file.updated}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: UPLOAD INTERFACE */}
              {activeTab === 'upload' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">
                        Upload to Google Drive
                      </h3>
                      <p className="text-sm text-slate-500 mt-0.5">
                        Direct chunked uploads with automatic resume support
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSimulateUpload}
                      className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors cursor-pointer"
                    >
                      Simulate Upload
                    </button>
                  </div>

                  <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center bg-slate-50/60 hover:border-blue-400 hover:bg-blue-50/30 transition-colors">
                    <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-3">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      Drag and drop files here, or{' '}
                      <span className="text-blue-600 underline">browse</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Supports files up to 5 TB • End-to-end encrypted transfer
                    </p>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Upload Queue
                    </p>
                    <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2.5 font-medium text-slate-800">
                          <Film className="w-4 h-4 text-violet-600" />
                          <span>Product_Demo_4K.mp4</span>
                        </div>
                        <span className="text-xs font-semibold text-blue-600">
                          {uploadProgress >= 100
                            ? 'Completed'
                            : `${uploadProgress}% • 18.4 MB/s`}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            uploadProgress >= 100
                              ? 'bg-emerald-500'
                              : 'bg-blue-600'
                          }`}
                          style={{ width: `${Math.min(uploadProgress, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2.5 text-slate-700 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Design_System_Tokens.json</span>
                      </div>
                      <span className="text-xs text-slate-500">
                        1.2 MB • Synced
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: STORAGE USAGE */}
              {activeTab === 'storage' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">
                        Storage Analytics
                      </h3>
                      <p className="text-sm text-slate-500 mt-0.5">
                        Real-time breakdown of your connected Google Drive
                      </p>
                    </div>
                    <div className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold">
                      42.8 GB / 100 GB Used
                    </div>
                  </div>

                  {/* Segmented Bar */}
                  <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-4">
                    <div className="w-full h-4 rounded-full bg-slate-200 overflow-hidden flex">
                      {STORAGE_BREAKDOWN.map((item) => (
                        <div
                          key={item.label}
                          className={`${item.color} h-full`}
                          style={{ width: `${item.percent}%` }}
                          title={`${item.label}: ${item.used}`}
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                      {STORAGE_BREAKDOWN.map((item) => (
                        <div
                          key={item.label}
                          className="p-3 rounded-xl bg-white border border-slate-200/80"
                        >
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${item.color}`}
                            />
                            <span className="truncate">{item.label}</span>
                          </div>
                          <p className="text-base font-bold text-slate-900 mt-1">
                            {item.used}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl border border-blue-200 bg-blue-50/60">
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          Smart Deduplication Active
                        </p>
                        <p className="text-xs text-slate-600">
                          Saved 6.4 GB by indexing duplicate media files
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-blue-600" />
                  </div>
                </div>
              )}

              {/* TAB 4: SHARING & ACCESS */}
              {activeTab === 'sharing' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Share &ldquo;Brand Guidelines 2026.pdf&rdquo;
                    </h3>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Control who can view, comment, or edit this file
                    </p>
                  </div>

                  {/* Copy Link Box */}
                  <div className="flex flex-col sm:flex-row gap-2 p-2 rounded-xl border border-slate-200 bg-slate-50">
                    <input
                      type="text"
                      readOnly
                      value="https://telecloud.netbus.online"
                      className="flex-1 px-3 py-2 bg-transparent text-sm text-slate-700 font-mono focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Access Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-slate-200 space-y-2">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Link Access
                      </label>
                      <div className="flex flex-col gap-2 pt-1">
                        {[
                          {
                            id: 'anyone',
                            label: 'Anyone with the link',
                            icon: Globe,
                          },
                          {
                            id: 'team',
                            label: 'Workspace members only',
                            icon: Users,
                          },
                        ].map((opt) => {
                          const Icon = opt.icon;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setAccessLevel(opt.id)}
                              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                                accessLevel === opt.id
                                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 space-y-2">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Default Permission
                      </label>
                      <div className="flex flex-col gap-2 pt-1">
                        {[
                          { id: 'viewer', label: 'Can View & Download' },
                          { id: 'editor', label: 'Can Edit & Upload' },
                        ].map((role) => (
                          <button
                            key={role.id}
                            type="button"
                            onClick={() => setPermission(role.id)}
                            className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                              permission === role.id
                                ? 'border-blue-600 bg-blue-50 text-blue-700'
                                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span>{role.label}</span>
                            {permission === role.id && (
                              <Check className="w-4 h-4" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductShowcase;
