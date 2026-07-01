'use client';

import { Bell, Menu, User as UserIcon, Settings as SettingsIcon, LogOut } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import DropdownMenu from '@/components/ui/DropdownMenu';

export default function Topbar({ title, onMenuClick, businessName = 'Merchant' }) {
  const { logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');

  const avatarLetter = businessName ? businessName.charAt(0).toUpperCase() : 'M';

  const dropdownItems = [
    ...(isAdmin
      ? []
      : [
          {
            label: 'Profile',
            icon: UserIcon,
            onClick: () => router.push('/profile'),
          },
        ]),
    {
      label: 'Settings',
      icon: SettingsIcon,
      onClick: () => router.push(isAdmin ? '/admin/settings' : '/settings'),
    },
    {
      label: 'Logout',
      icon: LogOut,
      danger: true,
      onClick: logout,
    },
  ];

  return (
    <header className="sticky top-0 z-30 h-16 w-full bg-bg-card border-b border-border px-6 flex items-center justify-between select-none">
      {/* Left side: Hamburger (Mobile) + Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          type="button"
          className="md:hidden p-2 rounded-xl text-text-secondary hover:bg-bg-input hover:text-text-primary transition-all duration-200 focus:outline-none"
        >
          <Menu size={20} />
        </button>
        {title && (
          <h1 className="text-lg font-bold text-text-primary capitalize tracking-wide">
            {title}
          </h1>
        )}
      </div>

      {/* Right side: Notifications + User Profile */}
      <div className="flex items-center gap-4">
        {/* Notifications Bell */}
        <button
          type="button"
          className="relative p-2 rounded-xl text-text-secondary hover:bg-bg-input hover:text-text-primary transition-all duration-200 focus:outline-none"
        >
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full border border-bg-card" />
        </button>

        {/* User Info & Dropdown */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-sm font-semibold text-text-primary leading-tight">
              {businessName}
            </span>
            <span className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider">
              {isAdmin ? 'System Administrator' : 'Merchant Account'}
            </span>
          </div>

          <DropdownMenu
            trigger={
              <button
                type="button"
                className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-sm hover:bg-primary/20 transition-all duration-200 focus:outline-none cursor-pointer"
              >
                {avatarLetter}
              </button>
            }
            items={dropdownItems}
          />
        </div>
      </div>
    </header>
  );
}
