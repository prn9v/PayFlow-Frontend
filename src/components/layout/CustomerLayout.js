'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { LogOut } from 'lucide-react';

export default function CustomerLayout({ children }) {
  const { user, logout } = useAuth();
  const userName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Customer';

  return (
    <div className="flex flex-col min-h-screen bg-bg text-text-primary">
      {/* Top Navbar */}
      <header className="h-16 bg-bg-card border-b border-border px-6 flex items-center justify-between sticky top-0 z-30 select-none shadow-sm">
        <Link
          href="/customer/payments"
          className="flex items-center gap-2.5 font-black text-xl tracking-tight bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent"
        >
          <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-extrabold text-base">
            PF
          </span>
          <span>PayFlow</span>
        </Link>

        {user && (
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-text-secondary">
              Welcome, <span className="text-text-primary font-bold">{userName}</span>
            </span>
            <button
              onClick={logout}
              type="button"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold text-danger hover:bg-danger/10 transition-all duration-150 cursor-pointer"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
