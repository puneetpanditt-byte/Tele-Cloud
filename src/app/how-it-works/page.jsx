import React from 'react';
import Link from 'next/link';
import Navbar from '@/Components/Navbar';
import {
  UserPlus,
  KeyRound,
  UploadCloud,
  ArrowRight,
  ArrowLeft,
  LayoutDashboard,
  Cloud,
  ShieldCheck,
  Image as ImageIcon,
  Film,
  FileText,
  HardDrive,
  Sparkles,
  FolderSync,
} from 'lucide-react';
import Footer from '@/Components/Footer';

const STEPS = [
  {
    step: '01',
    title: 'Create Account',
    description: 'Sign up with email or Google to launch your workspace in seconds.',
    image:
      'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&auto=format&fit=crop&q=80',
    icon: UserPlus,
    accent: 'text-blue-600 bg-blue-50',
  },
  {
    step: '02',
    title: 'Connect Storage',
    description: 'Link your Google Account & Drive API key in your project.',
    image:
      'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=800&auto=format&fit=crop&q=80',
    icon: KeyRound,
    accent: 'text-indigo-600 bg-indigo-50',
  },
  {
    step: '03',
    title: 'Upload & Manage',
    description: 'Save photos, videos, images, and PDFs directly to Google Drive.',
    image:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
    icon: UploadCloud,
    accent: 'text-emerald-600 bg-emerald-50',
  },
];

const SUPPORTED_FORMATS = [
  {
    title: 'Photos & Images',
    formats: 'JPG, PNG, WEBP, SVG',
    icon: ImageIcon,
    color: 'text-blue-600 bg-blue-50',
  },
  {
    title: 'Videos & Media',
    formats: 'MP4, MOV, MKV, WEBM',
    icon: Film,
    color: 'text-violet-600 bg-violet-50',
  },
  {
    title: 'PDFs & Docs',
    formats: 'PDF, DOCX, XLSX, TXT',
    icon: FileText,
    color: 'text-rose-600 bg-rose-50',
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      {/* Clean Hero */}
      <section className="relative overflow-hidden  py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
            Sync with{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
              Google Drive
            </span>{' '}
            in 3 steps
          </h1>
          <p className="mt-4 text-base text-slate-600 max-w-xl mx-auto">
            Connect your Google Account, add your API key, and save photos,
            videos, images, and PDFs directly to Drive.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold text-slate-700">
            <span className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200">
              1. Create Account
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200">
              2. Connect Storage
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200">
              3. Upload &amp; Manage
            </span>
          </div>
        </div>
      </section>

      {/* 3 Clean Visual Step Cards */}
      <section className="py-16 md:py-20 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="group rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-sm hover:shadow-xl hover:shadow-slate-200/60 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/90 backdrop-blur-sm text-xs font-bold text-slate-900 shadow-xs">
                    Step {item.step}
                  </span>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.accent}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {item.title}
                    </h2>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Google Drive API & Supported Formats (Minimal Text) */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: API Setup */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Google Drive API v3</span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Direct Google Drive Sync
            </h2>
            <p className="text-sm text-slate-600">
              Add your Google OAuth &amp; API Key to{' '}
              <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-slate-200">
                .env.local
              </code>{' '}
              and save files straight to your Drive.
            </p>

            <div className="rounded-xl bg-slate-900 text-slate-100 p-4 font-mono text-xs leading-relaxed overflow-x-auto shadow-md">
              <div>
                <span className="text-blue-400">GOOGLE_CLIENT_ID</span>=your_client_id
              </div>
              <div>
                <span className="text-blue-400">GOOGLE_CLIENT_SECRET</span>=your_client_secret
              </div>
              <div>
                <span className="text-blue-400">GOOGLE_API_KEY</span>=your_drive_api_key
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-white border border-slate-200 text-center">
                <KeyRound className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
                <p className="text-xs font-semibold text-slate-800">API Key</p>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200 text-center">
                <FolderSync className="w-4 h-4 text-blue-600 mx-auto mb-1" />
                <p className="text-xs font-semibold text-slate-800">OAuth 2.0</p>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200 text-center">
                <HardDrive className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                <p className="text-xs font-semibold text-slate-800">Drive Sync</p>
              </div>
            </div>
          </div>

          {/* Right: Supported Formats */}
          <div className="lg:col-span-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xl shadow-slate-200/60 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">
                  Supported Uploads
                </h3>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Drive Ready
                </span>
              </div>

              <div className="space-y-3">
                {SUPPORTED_FORMATS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.color}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-semibold text-slate-900">
                          {item.title}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-600 bg-white px-2.5 py-1 rounded-md border border-slate-200">
                        {item.formats}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 md:py-20 px-6">
        <div className="max-w-6xl mx-auto rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white overflow-hidden shadow-2xl shadow-slate-300/60">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-8 sm:p-12 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-blue-300">
                <Cloud className="w-3.5 h-3.5" />
                <span>Start with Google Drive</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Ready to connect your Drive?
              </h2>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-slate-900 text-sm font-semibold hover:bg-slate-100 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Home</span>
                </Link>
                <Link
                  href="/#showcase"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/20 bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>View Dashboard Preview</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 h-56 lg:h-full relative overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=900&auto=format&fit=crop&q=80"
                alt="Cloud infrastructure and Google Drive sync"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-l from-transparent via-slate-900/30 to-slate-900" />
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
