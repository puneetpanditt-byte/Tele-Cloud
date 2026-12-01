import React from "react";
import Link from "next/link";
import { Sparkles, GitBranch, LogIn } from "lucide-react";

const Navbar = () => {
  return (
    <nav className="w-full bg-white px-6 py-4 ">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <a href="/" className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Tele Cloud Logo"
            className="w-30 object-contain"
          />
          <span className="text-xl font-bold tracking-wider text-green-700">
            Tele Cloud
          </span>
        </a>
        <div className="flex items-center gap-8">
          <div className="hidden items-center gap-7 sm:flex">
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-black-600 transition-colors hover:text-green-600"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>How It Works</span>
            </Link>
            <a
              href="https://github.com/puneetpanditt-byte/Tele-Cloud"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-black-600 transition-colors hover:text-green-600"
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>
          </div>

          <Link
            href="/auth"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#78D672] px-6 py-2.5 text-xs font-bold tracking-wider text-white transition-all hover:bg-teal-400 active:scale-95 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>SIGN IN</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
