'use client';

import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import api from '@/lib/axios';

export default function DashboardLayout({ children, title }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [businessName, setBusinessName] = useState('Merchant');

  useEffect(() => {
    api.get('/api/merchants/me')
      .then((res) => {
        if (res.data?.businessName) {
          setBusinessName(res.data.businessName);
        }
      })
      .catch(() => {
        // fallback to default name on error
      });
  }, []);

  return (
    <div className="flex min-h-screen bg-bg text-text-primary">
      {/* Sidebar Navigation */}
      <Sidebar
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
          businessName={businessName}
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
