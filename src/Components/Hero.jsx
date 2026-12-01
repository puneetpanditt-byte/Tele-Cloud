'use client';

import React, { useState } from 'react';
import InfiniteSpiral from './InfiniteSpiral';

const images = [
  { src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=400&fit=crop', alt: 'Mountain lake' },
  { src: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=400&fit=crop', alt: 'Forest path' },
  { src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop', alt: 'Rocky summit' },
  { src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=400&fit=crop', alt: 'Ocean shore' },
  { src: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=400&h=400&fit=crop', alt: 'Green meadow' },
  { src: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=400&fit=crop', alt: 'Desert light' },
  { src: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&h=400&fit=crop', alt: 'Sunset valley' },
  { src: 'https://images.unsplash.com/photo-1795154372170-d2c2e6ab8431?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D', alt: 'Active Lifestyle' },
  { src: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=400&fit=crop', alt: 'Autumn trail' },
  { src: 'https://images.unsplash.com/photo-1794938436049-880cdf3aa15a?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D', alt: 'Woman' }
];

const Hero = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setTimeout(() => setSubscribed(false), 3000);
  };

  return (
    <section className="relative w-full min-h-[720px] flex items-center justify-center overflow-hidden ">
      {/* Background glow effects */}
      <div className="absolute -top-1/2 -left-1/2 w-[600px] h-[600px] bg-blue-200/40 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute -bottom-1/2 -right-1/2 w-[600px] h-[600px] bg-indigo-200/40 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-purple-200/30 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Subtle pattern */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'radial-gradient(#0f172a 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-1 md:py-2 flex flex-col md:flex-row items-center gap-12 lg:gap-20">
        {/* Left Side: Details & Email Subscribe */}
        <div className="md:w-1/2 flex flex-col justify-center items-start gap-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border bg-blue-50/80 backdrop-blur-sm text-xs font-medium text-blue-700 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Free &amp; Open Source</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-6xl font-extrabold tracking-tight text-gray-900 leading-[1.05]">
            Explore the Cloud
            <br />
            <span className="text-transparent bg-clip-text bg-violet-600">
              With Style
            </span>
          </h1>

          <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-lg">
            Tele Cloud is a free and open source cloud storage project that uses
            Google Drive to give you seamless, secure, and scalable file
            management for your business. Join thousands of happy users today.
          </p>

          <form
            onSubmit={handleSubscribe}
            className="w-full max-w-md pt-2"
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1 rounded-2xl border border-gray-200 bg-white shadow-lg focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100 transition-all">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 px-5 py-3.5 bg-transparent text-gray-900 text-sm sm:text-base placeholder:text-gray-400 focus:outline-none disabled:opacity-60"
                required
                disabled={subscribed}
              />
              <button
                type="submit"
                disabled={subscribed}
                className="px-7 py-3.5 rounded-xl bg-blue-600 text-white text-sm sm:text-base font-semibold hover:bg-teal-700 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shadow-lg shadow-blue-600/25 cursor-pointer"
              >
                {subscribed ? 'Subscribed!' : 'Subscribe'}
              </button>
            </div>
          </form>

          <div className="flex items-center gap-2.5 text-sm text-gray-500">
            <span
              className={`w-2 h-2 rounded-full transition-colors ${
                subscribed ? 'bg-emerald-500' : 'bg-gray-300'
              }`}
            />
            {subscribed ? (
              <span className="text-emerald-600 font-medium">
                You&apos;re subscribed to updates!
              </span>
            ) : (
              <span>Get the latest news straight to your inbox</span>
            )}
          </div>
        </div>

        {/* Right Side: Infinite Spiral */}
        <div className="md:w-1/2 h-[520px] md:h-[620px] w-full flex items-center justify-center relative">
          <div className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-blue-100/60 via-indigo-50/40 to-violet-100/60 blur-2xl" />
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <InfiniteSpiral
              items={images}
              animationMode="all"
              speed={0.55}
              radius={180}
              cardWidth={110}
              cardHeight={110}
              verticalSpacing={70}
              perspective={1000}
              cardRadius={12}
              centerScale={1.3}
              edgeBlur={6}
              cardsPerTurn={7}
              pauseOnHover
              className="w-full h-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;