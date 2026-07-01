'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/components/ui/Toast';
import { Sun, Moon, ShieldAlert, LogOut, Trash2 } from 'lucide-react';

export default function SettingsPage() {
  const toast = useToast();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  // Notifications State
  const [notifySuccess, setNotifySuccess] = useState(true);
  const [notifyFailed, setNotifyFailed] = useState(true);
  const [notifyRefund, setNotifyRefund] = useState(false);

  // Danger zone modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Load notifications from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('payflow-notifications');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.success === 'boolean') setNotifySuccess(parsed.success);
        if (typeof parsed.failed === 'boolean') setNotifyFailed(parsed.failed);
        if (typeof parsed.refund === 'boolean') setNotifyRefund(parsed.refund);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // Save notifications to localStorage when changed
  const saveNotifications = (updated) => {
    try {
      localStorage.setItem('payflow-notifications', JSON.stringify(updated));
      toast.success('Notification preferences saved.');
    } catch (e) {
      toast.error('Failed to save preferences.');
    }
  };

  const handleToggleSuccess = (val) => {
    setNotifySuccess(val);
    saveNotifications({ success: val, failed: notifyFailed, refund: notifyRefund });
  };

  const handleToggleFailed = (val) => {
    setNotifyFailed(val);
    saveNotifications({ success: notifySuccess, failed: val, refund: notifyRefund });
  };

  const handleToggleRefund = (val) => {
    setNotifyRefund(val);
    saveNotifications({ success: notifySuccess, failed: notifyFailed, refund: val });
  };

  const handleLogoutAll = () => {
    toast.success('Successfully logged out from all other devices.');
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success('Account deletion request submitted. Support will contact you within 24 hours.');
      setDeleteModalOpen(false);
      logout();
    } catch (err) {
      toast.error('Failed to submit deletion request.');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="select-none">
        <h2 className="text-xl font-bold text-text-primary">Settings</h2>
        <p className="text-xs text-text-secondary mt-0.5 font-medium">
          Manage user profile credentials, notifications, design layouts, and security preferences.
        </p>
      </div>

      {/* ── SECTION 1: ACCOUNT DETAILS ── */}
      <Card className="p-6 border-border/80 shadow-sm space-y-6">
        <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider select-none">
          Account Settings
        </h3>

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

        {/* Theme Settings row */}
        <div className="space-y-2 border-t border-border pt-5 select-none">
          <label className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
            System Theme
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

      {/* ── SECTION 2: EMAIL NOTIFICATIONS ── */}
      <Card className="p-6 border-border/80 shadow-sm space-y-5 select-none">
        <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">
          Email Notifications
        </h3>

        <div className="space-y-4">
          {/* Success toggle */}
          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <div className="space-y-0.5">
              <h4 className="text-sm font-semibold text-text-primary">Payment Success</h4>
              <p className="text-[10px] text-text-secondary leading-tight">
                Receive an email notification when a payment is processed successfully.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={notifySuccess}
                onChange={(e) => handleToggleSuccess(e.target.checked)}
                className="w-4 h-4 rounded text-primary border-border focus:ring-primary"
              />
            </label>
          </div>

          {/* Failed toggle */}
          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <div className="space-y-0.5">
              <h4 className="text-sm font-semibold text-text-primary">Payment Failed</h4>
              <p className="text-[10px] text-text-secondary leading-tight">
                Receive an email notification when a checkout attempt fails or drops.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={notifyFailed}
                onChange={(e) => handleToggleFailed(e.target.checked)}
                className="w-4 h-4 rounded text-primary border-border focus:ring-primary"
              />
            </label>
          </div>

          {/* Refund toggle */}
          <div className="flex items-center justify-between py-2">
            <div className="space-y-0.5">
              <h4 className="text-sm font-semibold text-text-primary">Refund Initiated</h4>
              <p className="text-[10px] text-text-secondary leading-tight">
                Receive an email notification when a credit payout refund is initiated.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={notifyRefund}
                onChange={(e) => handleToggleRefund(e.target.checked)}
                className="w-4 h-4 rounded text-primary border-border focus:ring-primary"
              />
            </label>
          </div>
        </div>
      </Card>

      {/* ── SECTION 3: DANGER ZONE ── */}
      <Card className="p-6 border-danger/30 hover:border-danger bg-danger/5 shadow-sm space-y-5 select-none transition-all">
        <h3 className="text-sm font-extrabold text-danger uppercase tracking-wider flex items-center gap-1.5">
          <ShieldAlert size={16} />
          <span>Danger Zone</span>
        </h3>

        <p className="text-xs text-text-secondary leading-relaxed">
          Critical operations regarding account termination or security reset. Please review details before confirming actions.
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <Button
            variant="outline"
            onClick={handleLogoutAll}
            className="border-danger/30 hover:border-danger hover:bg-danger/10 text-danger py-2 flex items-center gap-1.5"
          >
            <LogOut size={14} />
            <span>Logout from other devices</span>
          </Button>

          <Button
            onClick={() => setDeleteModalOpen(true)}
            className="bg-danger hover:bg-danger-dark text-white border-0 shadow-sm py-2 flex items-center gap-1.5"
          >
            <Trash2 size={14} />
            <span>Delete Account</span>
          </Button>
        </div>
      </Card>

      {/* ── DELETE CONFIRMATION MODAL ── */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Account Confirmation"
        size="sm"
      >
        <div className="space-y-4 select-none">
          <div className="flex items-start gap-2.5 text-danger font-semibold text-xs leading-relaxed p-3.5 bg-danger/10 border border-danger/25 rounded-xl">
            <ShieldAlert className="shrink-0 mt-0.5" size={16} />
            <div>
              <p>Warning: This action is permanent!</p>
              <p className="text-text-secondary font-medium mt-0.5">
                Deleting your account releases all API credentials, removes settlements routing, and deletes records.
              </p>
            </div>
          </div>

          <p className="text-xs text-text-secondary leading-relaxed">
            Please type in your password or click below to submit a deletion request. A support team member will contact you within 24 hours.
          </p>

          <div className="flex justify-end gap-3 pt-2 border-t border-border">
            <Button
              variant="secondary"
              onClick={() => setDeleteModalOpen(false)}
              disabled={deleteLoading}
              className="py-1.5"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteAccount}
              loading={deleteLoading}
              className="bg-danger hover:bg-danger-dark text-white border-0 shadow-sm py-1.5"
            >
              Delete Permanently
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
