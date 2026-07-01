'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard,
  CreditCard,
  RefreshCcw,
  Wallet,
  Landmark,
  Key,
  User,
  Settings,
  Sun,
  Moon,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { name: 'Payments', icon: CreditCard, path: '/payments' },
  { name: 'Refunds', icon: RefreshCcw, path: '/refunds' },
  { name: 'Wallet', icon: Wallet, path: '/wallet' },
  { name: 'Settlements', icon: Landmark, path: '/settlements' },
  { name: 'API Keys', icon: Key, path: '/api-keys' },
  { name: 'Profile', icon: User, path: '/profile' },
  { name: 'Settings', icon: Settings, path: '/settings' },
];

export default function Sidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose,
}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();

  const handleNavClick = () => {
    if (mobileOpen && onMobileClose) {
      onMobileClose();
    }
  };

  const content = (
    <div className="flex flex-col h-full bg-bg-sidebar select-none">
      {/* Header */}
      <div className="flex items-center justify-between h-16 px-6 border-b border-border shrink-0">
        <Link
          href="/dashboard"
          onClick={handleNavClick}
          className="flex items-center gap-2.5 font-black text-xl tracking-tight bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent"
        >
          <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-extrabold text-base">
            PF
          </span>
          {!collapsed && <span>PayFlow</span>}
        </Link>

        {mobileOpen && (
          <button
            onClick={onMobileClose}
            className="md:hidden p-1.5 rounded-lg text-text-secondary hover:bg-bg-input hover:text-text-primary transition-colors focus:outline-none"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation menu */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto scrollbar-none">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
          return (
            <Link
              key={item.name}
              href={item.path}
              onClick={handleNavClick}
              className={`
                flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group relative
                ${
                  isActive
                    ? 'bg-primary/10 text-primary font-bold'
                    : 'text-text-secondary hover:bg-bg-input hover:text-text-primary'
                }
              `}
            >
              {isActive && (
                <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-primary rounded-r" />
              )}
              <Icon
                size={18}
                className={`transition-colors shrink-0 ${
                  isActive ? 'text-primary' : 'text-text-secondary group-hover:text-text-primary'
                }`}
              />
              {!collapsed && <span>{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer Controls */}
      <div className="p-4 border-t border-border space-y-2 shrink-0 bg-bg-sidebar">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          type="button"
          className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-text-secondary hover:bg-bg-input hover:text-text-primary transition-all duration-200 cursor-pointer"
        >
          {theme === 'dark' ? (
            <>
              <Sun size={18} className="text-warning shrink-0" />
              {!collapsed && <span>Light Mode</span>}
            </>
          ) : (
            <>
              <Moon size={18} className="text-primary shrink-0" />
              {!collapsed && <span>Dark Mode</span>}
            </>
          )}
        </button>

        {/* Logout */}
        <button
          onClick={logout}
          type="button"
          className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-danger hover:bg-danger/10 transition-all duration-200 cursor-pointer"
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>

        {/* Collapse button for Desktop */}
        {!mobileOpen && (
          <button
            onClick={onToggle}
            className="hidden md:flex mx-auto p-1.5 rounded-lg border border-border bg-bg-card hover:bg-bg-input text-text-secondary hover:text-text-primary transition-all duration-200 focus:outline-none cursor-pointer"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          onClick={onMobileClose}
          className="md:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`
          fixed md:sticky top-0 bottom-0 left-0 z-40 border-r border-border h-screen shrink-0 transition-all duration-300
          ${mobileOpen ? 'translate-x-0 w-[260px]' : '-translate-x-full md:translate-x-0'}
          ${collapsed ? 'md:w-[70px]' : 'md:w-[260px]'}
        `}
      >
        {content}
      </aside>
    </>
  );
}
