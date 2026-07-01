'use client';

import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Sun, Moon, Shield, LogOut } from 'lucide-react';

export default function AdminSettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  const adminName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : 'Admin User';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="select-none">
        <h2 className="text-xl font-bold text-text-primary">Admin Settings</h2>
        <p className="text-xs text-text-secondary mt-0.5 font-medium">
          Manage system administrator credentials, layouts, and security preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Account Settings */}
        <Card className="lg:col-span-2 p-6 border-border/80 shadow-sm space-y-6">
          <div className="flex items-center gap-2 select-none">
            <div className="p-2 bg-primary/10 text-primary rounded-lg">
              <Shield size={16} />
            </div>
            <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">
              Administrator Profile
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={user?.firstName || ''}
              disabled
              className="opacity-75"
            />
            <Input
              label="Last Name"
              value={user?.lastName || ''}
              disabled
              className="opacity-75"
            />
          </div>

          <Input
            label="Email Address"
            value={user?.email || ''}
            disabled
            className="opacity-75"
          />

          <div className="space-y-2 border-t border-border pt-5 select-none">
            <label className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Theme Mode
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => theme === 'light' && toggleTheme()}
                type="button"
                className={`
                  flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer
                  ${
                    theme === 'dark'
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-bg-card hover:bg-bg-input text-text-secondary'
                  }
                `}
              >
                <Moon size={14} />
                <span>Dark Theme</span>
              </button>
              <button
                onClick={() => theme === 'dark' && toggleTheme()}
                type="button"
                className={`
                  flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer
                  ${
                    theme === 'light'
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-bg-card hover:bg-bg-input text-text-secondary'
                  }
                `}
              >
                <Sun size={14} className="text-warning" />
                <span>Light Theme</span>
              </button>
            </div>
          </div>
        </Card>

        {/* Action Controls */}
        <Card className="p-6 border-border/80 shadow-sm space-y-5 select-none">
          <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">
            Quick Actions
          </h3>

          <p className="text-xs text-text-secondary leading-relaxed">
            Close the current session. Cookies will be cleared.
          </p>

          <Button
            onClick={logout}
            variant="outline"
            className="w-full border-danger/35 hover:border-danger hover:bg-danger/10 text-danger py-2.5 flex items-center justify-center gap-1.5"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </Button>
        </Card>
      </div>
    </div>
  );
}
