'use client';

import { useState } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { useTheme } from '@/context/ThemeContext';
import {
  Zap,
  BarChart3,
  Shield,
  Code,
  Wallet,
  Headphones,
  UserPlus,
  Key,
  CreditCard,
  Menu,
  X,
  ArrowRight,
  Sun,
  Moon,
} from 'lucide-react';

const features = [
  {
    icon: Zap,
    title: 'Instant Payments',
    description: 'Accept payments instantly via UPI, Cards, Net Banking, and Wallets.',
  },
  {
    icon: BarChart3,
    title: 'Real-time Analytics',
    description: 'Track your business performance with live dashboards and transaction reports.',
  },
  {
    icon: Shield,
    title: 'Secure Transactions',
    description: 'Bank-grade security with full PCI DSS compliance and fraud protection.',
  },
  {
    icon: Code,
    title: 'Easy Integration',
    description: 'Simple API integration with comprehensive guides and code snippets.',
  },
  {
    icon: Wallet,
    title: 'Wallet Management',
    description: 'Manage your earnings with built-in instant settlements and wallet system.',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Round-the-clock support for any query or onboarding assistance.',
  },
];

const steps = [
  {
    icon: UserPlus,
    title: 'Sign up and complete KYC',
    description: 'Register in minutes and verify your business details to unlock instant payments.',
  },
  {
    icon: Key,
    title: 'Get your API keys',
    description: 'Access your test and production keys inside our dashboard with a single click.',
  },
  {
    icon: CreditCard,
    title: 'Accept payments',
    description: 'Integrate the checkout overlay and start collecting payments worldwide.',
  },
];

export default function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-bg text-text-primary flex flex-col font-sans">
      {/* ── NAVBAR ── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-bg-card/85 backdrop-blur-md border-b border-border select-none">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 font-black text-xl tracking-tight bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent"
          >
            <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-extrabold text-base">
              PF
            </span>
            <span>PayFlow</span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-text-secondary">
            <a href="#features" className="hover:text-text-primary transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-text-primary transition-colors">
              How it Works
            </a>
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-4">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-text-secondary hover:bg-bg-input hover:text-text-primary transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <Link href="/login">
              <Button variant="secondary" size="sm" className="px-4.5">
                Login
              </Button>
            </Link>
            <Link href="/signup">
              <Button variant="primary" size="sm" className="px-4.5 shadow-sm">
                Sign Up
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Toggler */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-text-secondary hover:bg-bg-input hover:text-text-primary transition-colors"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-xl text-text-secondary hover:bg-bg-input hover:text-text-primary transition-colors focus:outline-none"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown menu */}
        {mobileOpen && (
          <div className="md:hidden border-b border-border bg-bg-card/95 backdrop-blur-md px-6 py-4 flex flex-col gap-4 text-sm font-bold text-text-secondary animate-slide-down">
            <a
              href="#features"
              onClick={() => setMobileOpen(false)}
              className="py-2 hover:text-text-primary transition-colors"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="py-2 hover:text-text-primary transition-colors"
            >
              How it Works
            </a>
            <div className="h-px bg-border my-1" />
            <Link href="/login" onClick={() => setMobileOpen(false)}>
              <Button variant="secondary" className="w-full">
                Login
              </Button>
            </Link>
            <Link href="/signup" onClick={() => setMobileOpen(false)}>
              <Button variant="primary" className="w-full shadow-sm">
                Sign Up
              </Button>
            </Link>
          </div>
        )}
      </header>

      {/* ── HERO SECTION ── */}
      <section className="pt-32 pb-20 md:py-36 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left Side: Copy */}
        <div className="space-y-6 flex flex-col text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-bold w-fit animate-pulse">
            <span>PayFlow Gateway v1.0</span>
            <ArrowRight size={12} />
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-text-primary leading-[1.1] max-w-xl">
            Accept{' '}
            <span className="bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
              Payments
            </span>
            .<br />
            Grow Your Business.
          </h1>
          <p className="text-text-secondary text-base sm:text-lg leading-relaxed max-w-lg font-medium">
            PayFlow gives you the tools to accept online payments, route settlements automatically, and track business revenue globally with zero integration hassle.
          </p>
          <div className="pt-4 flex flex-wrap gap-4 select-none">
            <Link href="/signup">
              <Button variant="primary" size="lg" className="shadow-lg group">
                <span>Start for free</span>
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <a href="#features">
              <Button variant="secondary" size="lg">
                Learn more
              </Button>
            </a>
          </div>
        </div>

        {/* Right Side: Animated Card Mockup */}
        <div className="hidden lg:flex justify-center items-center relative select-none">
          <div className="w-96 h-96 rounded-full bg-primary/5 blur-3xl absolute" />

          {/* CSS floating animated cards */}
          <div className="relative w-full max-w-sm h-64">
            <div className="absolute top-0 right-4 w-72 h-44 bg-gradient-to-br from-primary-dark via-primary to-primary-light text-white p-6 rounded-2xl shadow-2xl flex flex-col justify-between transform -rotate-6 animate-float">
              <div className="flex justify-between items-center">
                <span className="text-xs opacity-75 font-bold uppercase tracking-wider">Merchant Balance</span>
                <span className="w-8 h-6 bg-white/20 rounded-md" />
              </div>
              <span className="text-2xl font-black tracking-tight">₹4,52,250.00</span>
              <div className="flex justify-between items-center text-[10px] opacity-75 font-semibold">
                <span>TECH SOLUTIONS PVT LTD</span>
                <span>Active</span>
              </div>
            </div>

            <div className="absolute bottom-0 left-4 w-64 h-40 bg-bg-card border border-border p-5 rounded-2xl shadow-xl flex flex-col justify-between transform rotate-3 hover:rotate-0 transition-transform duration-300">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider">Sales Revenue</span>
                <span className="w-5 h-5 rounded-full bg-accent/25 flex items-center justify-center text-accent">
                  ✓
                </span>
              </div>
              <span className="text-xl font-bold text-text-primary">+₹15,400.00</span>
              <span className="text-[9px] font-bold text-accent-dark">UPI Transfer Success</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES SECTION ── */}
      <section id="features" className="py-20 bg-bg-card border-y border-border scroll-mt-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-xs font-black uppercase tracking-widest text-primary">Everything you need</span>
            <h2 className="text-3xl font-extrabold tracking-tight text-text-primary">
              All-in-one payment infrastructure
            </h2>
            <p className="text-text-secondary text-sm leading-relaxed font-medium">
              Accept payments across multiple integration channels, route settlements, and review business records on a clean interface.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <Card key={idx} hover className="p-6 flex flex-col text-left group">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                    <Icon size={22} />
                  </div>
                  <h3 className="text-base font-bold text-text-primary mb-2 group-hover:text-primary transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-text-secondary text-xs leading-relaxed font-medium">
                    {feat.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── STATS SECTION ── */}
      <section className="py-16 bg-gradient-to-tr from-primary-dark to-primary text-white select-none">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black">₹100Cr+</div>
            <div className="text-xs opacity-75 font-semibold uppercase tracking-wider">Processed Volume</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black">10,000+</div>
            <div className="text-xs opacity-75 font-semibold uppercase tracking-wider">Merchants Enrolled</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black">99.9%</div>
            <div className="text-xs opacity-75 font-semibold uppercase tracking-wider">Gateway Uptime</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black">50+</div>
            <div className="text-xs opacity-75 font-semibold uppercase tracking-wider">Payment Methods</div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-20 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-xs font-black uppercase tracking-widest text-primary">Simple integration</span>
            <h2 className="text-3xl font-extrabold tracking-tight text-text-primary">
              Get up and running in minutes
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 relative">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className="flex flex-col items-center text-center relative group">
                  {/* Step bubble */}
                  <div className="w-16 h-16 rounded-full bg-bg-card border border-border text-primary flex items-center justify-center font-bold text-lg shadow-sm mb-6 group-hover:border-primary transition-colors duration-300 relative z-10">
                    <Icon size={24} />
                    <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center font-black text-xs">
                      {idx + 1}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-text-primary mb-2">
                    {step.title}
                  </h3>
                  <p className="text-text-secondary text-xs leading-relaxed max-w-xs font-medium">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="mt-auto bg-bg-card border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 items-center text-center md:text-left">
          {/* Brand */}
          <div className="space-y-3">
            <Link
              href="/"
              className="flex items-center justify-center md:justify-start gap-2.5 font-black text-lg tracking-tight bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent"
            >
              <span className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center text-white font-extrabold text-sm">
                PF
              </span>
              <span>PayFlow</span>
            </Link>
            <p className="text-text-secondary text-xs font-medium">
              © {new Date().getFullYear()} PayFlow Technologies. All rights reserved.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-wrap justify-center gap-6 text-xs font-bold text-text-secondary">
            <a href="#" className="hover:text-text-primary transition-colors">
              Documentation
            </a>
            <a href="#" className="hover:text-text-primary transition-colors">
              Blog
            </a>
            <a href="#" className="hover:text-text-primary transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-text-primary transition-colors">
              Terms of Use
            </a>
          </div>

          {/* Credit */}
          <div className="text-xs font-bold text-text-secondary md:text-right">
            Built with ❤️ in India
          </div>
        </div>
      </footer>
    </div>
  );
}
