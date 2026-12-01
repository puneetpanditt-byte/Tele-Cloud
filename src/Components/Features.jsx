import React from 'react';
import {
  Cloud,
  Zap,
  Share2,
  Code2,
  Images,
  BarChart3,
  Layers,
  ArrowRight,
} from 'lucide-react';

const FEATURES = [
  {
    number: '01',
    title: 'Cloud File Storage',
    description:
      'Store, organize, and access all your business files seamlessly on top of Google Drive with zero vendor lock-in.',
    icon: Cloud,
    ring: 'ring-blue-100 bg-blue-50 text-blue-600',
    badge: 'bg-blue-600 text-white',
    bar: 'group-hover:bg-blue-600',
  },
  {
    number: '02',
    title: 'Fast File Upload',
    description:
      'Multi-part chunked uploads with automatic resume support so large files transfer at maximum speed.',
    icon: Zap,
    ring: 'ring-amber-100 bg-amber-50 text-amber-600',
    badge: 'bg-amber-500 text-white',
    bar: 'group-hover:bg-amber-500',
  },
  {
    number: '03',
    title: 'File Sharing',
    description:
      'Generate secure shareable links with granular viewer/editor permissions and team-only access controls.',
    icon: Share2,
    ring: 'ring-emerald-100 bg-emerald-50 text-emerald-600',
    badge: 'bg-emerald-600 text-white',
    bar: 'group-hover:bg-emerald-600',
  },
  {
    number: '04',
    title: 'API Integration',
    description:
      'Clean RESTful endpoints and webhooks to connect TeleCloud with your existing apps, CI/CD, and workflows.',
    icon: Code2,
    ring: 'ring-indigo-100 bg-indigo-50 text-indigo-600',
    badge: 'bg-indigo-600 text-white',
    bar: 'group-hover:bg-indigo-600',
  },
  {
    number: '05',
    title: 'Image & Video Management',
    description:
      'Instant previews, smart thumbnails, and organized media galleries for your high-resolution assets.',
    icon: Images,
    ring: 'ring-violet-100 bg-violet-50 text-violet-600',
    badge: 'bg-violet-600 text-white',
    bar: 'group-hover:bg-violet-600',
  },
  {
    number: '06',
    title: 'Storage Analytics',
    description:
      'Real-time visibility into Drive usage, file type breakdowns, and smart deduplication insights.',
    icon: BarChart3,
    ring: 'ring-rose-100 bg-rose-50 text-rose-600',
    badge: 'bg-rose-600 text-white',
    bar: 'group-hover:bg-rose-600',
  },
];

const Features = () => {
  return (
    <section
      id="features"
      className="relative w-full py-20 md:py-28 bg-slate-50/60 border-slate-200/70"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
            Everything you need to{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
              scale your cloud
            </span>
          </h2>
          <p className="mt-4 text-base md:text-lg text-slate-600 leading-relaxed">
            Built for speed, security, and developer flexibility — without the
            complexity of traditional cloud storage.
          </p>
        </div>

        {/* Listar-style Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.number}
                className="group relative bg-white rounded-2xl border border-slate-200/90 p-8 pt-10 text-center shadow-sm hover:shadow-2xl hover:shadow-slate-200/70 hover:-translate-y-1.5 transition-all duration-300 flex flex-col items-center justify-between overflow-hidden"
              >
                {/* Subtle right accent bar */}
                <div
                  className={`absolute right-0 top-8 bottom-8 w-1 rounded-l-full bg-slate-100 transition-colors duration-300 ${feature.bar}`}
                />

                <div className="flex flex-col items-center">
                  {/* Circular Icon Wrapper */}
                  <div className="relative mb-6">
                    <div
                      className={`w-20 h-20 rounded-full ring-8 flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-105 ${feature.ring}`}
                    >
                      <Icon className="w-8 h-8" />
                    </div>
                  </div>

                  {/* Counter + Title */}
                  <div className="flex items-center justify-center gap-2.5 mb-3">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full shadow-xs ${feature.badge}`}
                    >
                      {feature.number}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                      {feature.title}
                    </h3>
                  </div>

                  {/* Excerpt */}
                  <p className="text-sm text-slate-600 leading-relaxed max-w-xs">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
