'use client';

import React from 'react';
import { Star, MessageSquareQuote } from 'lucide-react';

const STATS = [
  { value: '100+', label: 'Active Users' },
  { value: '4.9 / 5', label: 'Average Rating' },
  { value: '50+', label: 'Files Synced' },
  { value: '99.9%', label: 'Uptime SLA' },
];

const REVIEWS = [
  {
    name: 'Aarav Sharma',
    role: 'Product Designer',
    rating: 5,
    quote:
      'TeleCloud turned our messy Google Drive into a fast, clean workspace. Uploading 4K design videos is effortless.',
    avatar: 'AS',
    color: 'bg-blue-600',
  },
  {
    name: 'Priya Nair',
    role: 'Full-Stack Developer',
    rating: 5,
    quote:
      'Connecting our own Google API key took 2 minutes. Zero vendor lock-in and the REST endpoints are super clean.',
    avatar: 'PN',
    color: 'bg-indigo-600',
  },
  {
    name: 'Rohan Verma',
    role: 'Agency Founder',
    rating: 5,
    quote:
      'Client file sharing with granular viewer/editor permissions saved us hours every week. Best open-source Drive UI.',
    avatar: 'RV',
    color: 'bg-emerald-600',
  },
  {
    name: 'Ananya Gupta',
    role: 'Content Creator',
    rating: 5,
    quote:
      'Resumable chunked uploads mean my large RAW photos and MP4s never fail halfway. Everything lands straight in Drive.',
    avatar: 'AG',
    color: 'bg-violet-600',
  },
  {
    name: 'Vikram Patel',
    role: 'DevOps Engineer',
    rating: 5,
    quote:
      'Self-hosted in minutes, clean Next.js codebase, and storage analytics gave us instant visibility into Drive usage.',
    avatar: 'VP',
    color: 'bg-rose-600',
  },
];

const ReviewCard = ({ review }) => (
  <div className="w-[340px] sm:w-[380px] shrink-0 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm hover:shadow-lg transition-shadow">
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-1 text-amber-400">
        {Array.from({ length: review.rating }).map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-amber-400" />
        ))}
      </div>
      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
        Verified User
      </span>
    </div>

    <p className="text-sm text-slate-700 leading-relaxed mb-5">
      &ldquo;{review.quote}&rdquo;
    </p>

    <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
      <div
        className={`w-10 h-10 rounded-full ${review.color} text-white flex items-center justify-center text-xs font-bold shrink-0`}
      >
        {review.avatar}
      </div>
      <div>
        <p className="text-sm font-bold text-slate-900">{review.name}</p>
        <p className="text-xs text-slate-500">{review.role}</p>
      </div>
    </div>
  </div>
);

const Reviews = () => {
  return (
    <section
      id="reviews"
      className="relative w-full py-20 md:py-28 bg-slate-50/60 border-slate-200/70 overflow-hidden"
    >
      <style>{`
        @keyframes marquee-rtl {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee-rtl {
          display: flex;
          width: max-content;
          animation: marquee-rtl 36s linear infinite;
        }
        .animate-marquee-rtl:hover {
          animation-play-state: paused;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
            Loved by{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
              thousands of teams
            </span>
          </h2>
          <p className="mt-4 text-base text-slate-600">
            See why developers, creators, and businesses trust TeleCloud with
            their Google Drive workflows.
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mb-14">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="p-5 rounded-2xl bg-white border border-slate-200/90 text-center shadow-xs"
            >
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {stat.value}
              </p>
              <p className="text-xs font-medium text-slate-500 mt-1">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Right-to-Left Moving Marquee */}
      <div className="relative w-full">
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 sm:w-28 z-10 bg-gradient-to-r from-slate-50 to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 sm:w-28 z-10 bg-gradient-to-l from-slate-50 to-transparent" />

        <div className="animate-marquee-rtl gap-6 px-3">
          {[...REVIEWS, ...REVIEWS].map((review, idx) => (
            <ReviewCard key={`${review.name}-${idx}`} review={review} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Reviews;
