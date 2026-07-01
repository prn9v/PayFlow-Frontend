'use client';

export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-bg">
      {/* Left side (hidden on mobile, 50% on desktop) */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-tr from-primary-dark via-primary to-primary-light text-white p-12 flex-col justify-between relative overflow-hidden select-none">
        {/* Floating background shapes */}
        <div className="absolute top-1/4 -left-12 w-64 h-64 rounded-full bg-white/5 blur-2xl" />
        <div className="absolute bottom-1/4 -right-12 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute top-12 right-12 w-32 h-32 rounded-lg bg-white/5 rotate-45 animate-pulse" />

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <span className="w-10 h-10 rounded-xl bg-white text-primary flex items-center justify-center font-black text-lg shadow-lg">
            PF
          </span>
          <span className="text-2xl font-black tracking-tight">PayFlow</span>
        </div>

        {/* Tagline / Art */}
        <div className="my-auto space-y-6 relative z-10 max-w-lg">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight drop-shadow-sm">
            Accept Payments.<br />
            Grow Your Business.
          </h2>
          <p className="text-white/80 text-base leading-relaxed font-medium">
            PayFlow provides robust APIs, custom checkout overlays, and an all-in-one payment management system designed for developers and modern businesses.
          </p>

          {/* Simple floating mockup cards using pure CSS */}
          <div className="pt-8 flex gap-4">
            <div className="w-48 bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl shadow-xl flex flex-col gap-3 transform -rotate-3 hover:rotate-0 transition-transform duration-300">
              <div className="flex justify-between items-center">
                <span className="text-[10px] opacity-75 font-bold uppercase">Balance</span>
                <span className="w-6 h-4 bg-white/20 rounded" />
              </div>
              <span className="text-lg font-bold">₹45,250.00</span>
              <span className="text-[9px] opacity-60">Verified KYC Account</span>
            </div>
            <div className="w-48 bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl shadow-xl flex flex-col gap-3 transform rotate-6 hover:rotate-0 transition-transform duration-300">
              <div className="flex justify-between items-center">
                <span className="text-[10px] opacity-75 font-bold uppercase">Sales</span>
                <span className="w-6 h-4 bg-white/20 rounded" />
              </div>
              <span className="text-lg font-bold">+₹12,400.00</span>
              <span className="text-[9px] text-accent font-bold">● 99.9% Uptime</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-sm opacity-60 relative z-10 font-medium">
          © {new Date().getFullYear()} PayFlow Technologies. All rights reserved.
        </div>
      </div>

      {/* Right side (Form area) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-bg">
        <div className="w-full max-w-md bg-bg-card border border-border/80 p-8 rounded-2xl shadow-lg relative overflow-hidden animate-slide-up">
          {/* Mobile logo header */}
          <div className="flex lg:hidden items-center gap-2 mb-8">
            <span className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-black text-sm">
              PF
            </span>
            <span className="text-lg font-bold text-text-primary">PayFlow</span>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
