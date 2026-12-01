import React from 'react';
import Link from 'next/link';
import { GitBranch, Mail, Globe, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="w-full bg-white text-slate-600 border-slate-200">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-200">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="TeleCloud Logo"
                className="w-30 h- object-contain"
              />
              <span className="text-xl font-bold tracking-tight text-slate-900">
                TeleCloud
              </span>
            </Link>
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              Free and open source cloud storage. 
              Upload, organize, and share files with zero vendor lock-in.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://github.com/puneetpanditt-byte/Tele-Cloud"
                target="_blank"
                aria-label="GitHub"
                className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-colors"
              >
                <GitBranch className="w-4 h-4" />
              </a>
              <a
                href="mailto:hello@telecloud.app"
                aria-label="Email"
                className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
              <Link
                href="/"
                aria-label="Website"
                className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-colors"
              >
                <Globe className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Links Columns */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Product
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link href="/#showcase" className="hover:text-slate-900 transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-slate-900 transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-slate-900 transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/#reviews" className="hover:text-slate-900 transition-colors">
                  Reviews
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Resources
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link href="/how-it-works" className="hover:text-slate-900 transition-colors">
                  Drive API Setup
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-slate-900 transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <a href="#github" className="hover:text-slate-900 transition-colors">
                  GitHub Repo
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Legal
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <a href="#privacy" className="hover:text-slate-900 transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#terms" className="hover:text-slate-900 transition-colors">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 TeleCloud. Open Source</p>
          <p className="inline-flex items-center gap-1.5 font-medium text-slate-600">
            <span>Made with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" />
            <span>by</span>
            <span className="font-semibold text-slate-900">Puneet Kumar</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
