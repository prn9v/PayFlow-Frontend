'use client';

import { useState } from 'react';
import AdminSidebar from './AdminSidebar';
import Topbar from './Topbar';
import { useAuth } from '@/context/AuthContext';

export default function AdminLayout({ children, title }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  const adminName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : 'Admin User';

  return (
    <div className="flex min-h-screen bg-bg text-text-primary">
      {/* Admin Sidebar Navigation */}
      <AdminSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header */}
        <Topbar
          title={title}
          businessName={adminName}
          onMenuClick={() => setMobileOpen(true)}
        />

        {/* Content Wrapper */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 scrollbar-thin">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
