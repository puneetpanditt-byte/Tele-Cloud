'use client';

import React, { useState } from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';

const FAQS = [
  {
    question: 'What are the storage limits on TeleCloud?',
    answer:
      'Your storage limit matches your connected Google Drive quota (15 GB free on standard Google accounts, or up to multi-terabyte plans on Google Workspace). TeleCloud adds zero artificial caps.',
  },
  {
    question: 'How does TeleCloud handle my privacy?',
    answer:
      'TeleCloud is open source and never sells or mines your data. Files are stored directly in your own Google Drive, and we only request the minimum OAuth scopes needed to upload and manage your files.',
  },
  {
    question: 'Are my files secure during upload and storage?',
    answer:
      'Yes. All transfers use TLS encryption in transit, OAuth 2.0 token-based authentication, and Google Drive’s enterprise-grade encryption at rest.',
  },
  {
    question: 'Can I use the TeleCloud API in my own apps?',
    answer:
      'Yes. You can connect your own Google Cloud API Key and OAuth credentials to use our RESTful endpoints and webhooks for automated uploads, previews, and folder management.',
  },
  {
    question: 'Is TeleCloud free, or are there billing plans?',
    answer:
      'TeleCloud’s core open-source platform is completely free to self-host and use. Optional managed cloud hosting and team features are available if you prefer zero-maintenance infrastructure.',
  },
  {
    question: 'What happens if I delete my TeleCloud account?',
    answer:
      'You can delete your account anytime from your workspace settings. Deleting your TeleCloud account revokes OAuth access immediately while your files remain safely untouched in your Google Drive.',
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faq"
      className="relative w-full py-20 md:py-28 bg-white border-slate-200/70"
    >
      <div className="max-w-4xl mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
            Frequently asked{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
              questions
            </span>
          </h2>
          <p className="mt-4 text-base text-slate-600 max-w-xl mx-auto">
            Everything you need to know about storage limits, privacy, security,
            API usage, billing, and account deletion.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className={`rounded-2xl border transition-all duration-200 ${
                  isOpen
                    ? 'border-blue-200 bg-blue-50/30 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                >
                  <span className="text-base font-bold text-slate-900">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
