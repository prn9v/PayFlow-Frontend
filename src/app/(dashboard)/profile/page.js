'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import api from '@/lib/axios';
import { formatDate } from '@/lib/mockData';
import {
  Building2,
  Star,
  Plus,
  Trash2,
  CreditCard,
  AlertCircle,
} from 'lucide-react';

export default function ProfilePage() {
  const toast = useToast();

  const [merchant, setMerchant] = useState(null);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Edit merchant form state
  const [businessName, setBusinessName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [businessPhone, setBusinessPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);

  // Add Bank Modal State
  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [accHolderName, setAccHolderName] = useState('');
  const [accNumber, setAccNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankName, setBankName] = useState('');
  const [setAsPrimary, setSetAsPrimary] = useState(false);
  const [bankSubmitting, setBankSubmitting] = useState(false);

  // Delete Bank Account State
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [bankToDeleteId, setBankToDeleteId] = useState(null);

  const fetchProfileData = async () => {
    setLoading(true);
    setError(null);
    try {
      const merchantRes = await api.get('/api/merchants/me');
      const m = merchantRes.data;
      setMerchant(m);

      // Populate form fields
      setBusinessName(m.businessName || '');
      setBusinessEmail(m.businessEmail || '');
      setBusinessPhone(m.businessPhone || '');
      setWebsite(m.website || '');
      setBusinessAddress(m.businessAddress || '');
      setPanNumber(m.panNumber || '');

      if (m.merchantId) {
        const banksRes = await api.get(`/api/merchants/bank-accounts`);
        setBankAccounts(Array.isArray(banksRes.data) ? banksRes.data : []);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load profile data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    if (!businessName.trim() || !businessEmail.trim() || !businessPhone.trim() || !panNumber.trim()) {
      toast.error('Please fill in all required fields.');
      return;
    }

    setUpdateLoading(true);
    try {
      const res = await api.put(`/api/merchants/${merchant.merchantId}`, {
        businessName: businessName.trim(),
        businessEmail: businessEmail.trim(),
        businessPhone: businessPhone.trim(),
        website: website.trim(),
        businessAddress: businessAddress.trim(),
        panNumber: panNumber.trim(),
      });

      setMerchant(res.data || { ...merchant, businessName, businessEmail, businessPhone, website, businessAddress, panNumber });
      toast.success('Business profile updated successfully.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update profile.');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleSetPrimary = async (accountId) => {
    try {
      await api.patch(`/api/merchants/bank-accounts/${accountId}/primary`);

      setBankAccounts((prev) =>
        prev.map((acc) => ({
          ...acc,
          primaryAccount: acc.id === accountId,
          isPrimary: acc.id === accountId,
        }))
      );
      toast.success('Primary bank account updated.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update primary account.');
    }
  };

  const handleDeleteBankClick = (accountId) => {
    setBankToDeleteId(accountId);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteBankConfirm = async () => {
    try {
      await api.delete(`/api/merchants/bank-accounts/${bankToDeleteId}`);

      const accToDelete = bankAccounts.find((acc) => acc.id === bankToDeleteId);
      const remaining = bankAccounts.filter((acc) => acc.id !== bankToDeleteId);

      // If we deleted the primary, auto-promote first remaining
      if ((accToDelete?.isPrimary || accToDelete?.primaryAccount) && remaining.length > 0) {
        remaining[0].isPrimary = true;
        remaining[0].primaryAccount = true;
      }

      setBankAccounts(remaining);
      setDeleteConfirmOpen(false);
      toast.success('Bank account removed successfully.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to remove bank account.');
    }
  };

  const handleAddBankSubmit = async (e) => {
    e.preventDefault();

    if (!/^\d{9,18}$/.test(accNumber)) {
      toast.error('Account number must be between 9 and 18 digits.');
      return;
    }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode)) {
      toast.error('IFSC code is invalid. Expected format: ABCD0123456');
      return;
    }

    setBankSubmitting(true);
    try {
      const res = await api.post(`/api/merchants/bank-accounts`, {
        bankName: bankName.trim(),
        accountHolderName: accHolderName.trim(),
        accountNumber: accNumber.trim(),
        ifscCode: ifscCode.trim(),
        primaryAccount: setAsPrimary || bankAccounts.length === 0,
      });

      const newAccount = res.data;

      setBankAccounts((prev) => {
        let updated = [...prev];
        if (newAccount.primaryAccount || newAccount.isPrimary || setAsPrimary) {
          updated = updated.map((acc) => ({ ...acc, isPrimary: false, primaryAccount: false }));
        }
        return [...updated, newAccount];
      });

      toast.success('Bank account added successfully.');
      setBankModalOpen(false);

      // Reset form
      setBankName('');
      setAccHolderName('');
      setAccNumber('');
      setIfscCode('');
      setSetAsPrimary(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add bank account.');
    } finally {
      setBankSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="p-4 bg-danger/10 text-danger rounded-full">
          <AlertCircle size={32} />
        </div>
        <p className="text-sm font-semibold text-danger">{error}</p>
        <Button variant="secondary" onClick={fetchProfileData}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="select-none">
        <h2 className="text-xl font-bold text-text-primary">Profile</h2>
        <p className="text-xs text-text-secondary mt-0.5 font-medium">
          Manage your business information, review KYC details, and hook payout bank routing.
        </p>
      </div>

      {/* ── ROW 1: PROFILE EDIT + KYC STATUS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Profile Edit Card */}
        <Card className="lg:col-span-2 p-6 border-border/80 shadow-sm space-y-5">
          <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider select-none">
            Business Information
          </h3>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Business Name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                required
              />
              <Input
                label="PAN Card Number"
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value)}
                required
                placeholder="ABCDE1234F"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Business Email"
                type="email"
                value={businessEmail}
                onChange={(e) => setBusinessEmail(e.target.value)}
                required
              />
              <Input
                label="Business Phone"
                type="tel"
                value={businessPhone}
                onChange={(e) => setBusinessPhone(e.target.value)}
                required
              />
            </div>

            <Input
              label="Website URL"
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://company.com"
            />

            <Input
              label="Registered Business Address"
              type="textarea"
              value={businessAddress}
              onChange={(e) => setBusinessAddress(e.target.value)}
              placeholder="Enter full physical address..."
            />

            <Button
              type="submit"
              variant="primary"
              loading={updateLoading}
              className="px-6 py-2.5 shadow-sm self-start select-none"
            >
              Update Profile
            </Button>
          </form>
        </Card>

        {/* KYC Status Card */}
        <Card className="p-6 border-border/80 shadow-sm space-y-6 select-none">
          <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">
            Verification Status
          </h3>

          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-border/50">
              <span className="font-semibold text-text-secondary">KYC Verified</span>
              <Badge variant={merchant.kycVerified ? 'success' : 'pending'}>
                {merchant.kycVerified ? 'Verified' : 'Pending'}
              </Badge>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-border/50">
              <span className="font-semibold text-text-secondary">Account Status</span>
              <Badge variant={merchant.status === 'ACTIVE' ? 'success' : 'pending'}>
                {merchant.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-border/50">
              <span className="font-semibold text-text-secondary">Merchant ID</span>
              <span className="font-mono text-text-primary font-bold">#MID_{merchant.merchantId}</span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span className="font-semibold text-text-secondary">Member Since</span>
              <span className="text-text-primary font-bold">{formatDate(merchant.createdAt)}</span>
            </div>
          </div>

          {!merchant.kycVerified && (
            <div className="flex items-start gap-2.5 p-3.5 bg-warning/10 border border-warning/20 text-warning rounded-xl text-[11px] leading-relaxed font-semibold">
              <Building2 className="shrink-0 mt-0.5" size={16} />
              <span>Your documents are under review. Full account privileges are pending.</span>
            </div>
          )}
        </Card>
      </div>

      {/* ── ROW 2: BANK ACCOUNTS ── */}
      <Card className="p-6 border-border/80 shadow-sm space-y-5">
        <div className="flex items-center justify-between select-none">
          <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">
            Settlement Bank Accounts
          </h3>

          <Button
            variant="secondary"
            onClick={() => setBankModalOpen(true)}
            className="flex items-center gap-1.5 py-1.5 px-3 text-xs"
          >
            <Plus size={14} />
            <span>Add Bank Account</span>
          </Button>
        </div>

        {/* Bank List */}
        {bankAccounts.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-10 text-center">
            <div className="p-4 bg-primary/10 text-primary rounded-full mb-3">
              <CreditCard size={24} />
            </div>
            <p className="text-xs text-text-secondary font-semibold">No bank accounts linked yet.</p>
            <p className="text-[10px] text-text-secondary mt-1">Add a bank account to receive payouts.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bankAccounts.map((acc) => {
              const isPrimary = acc.isPrimary || acc.primaryAccount;
              return (
                <div
                  key={acc.id}
                  className={`
                    relative flex items-center justify-between gap-4 p-5 rounded-2xl border transition-all select-none
                    ${isPrimary
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-border bg-bg-card hover:bg-bg-input/20'
                    }
                  `}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl ${isPrimary ? 'bg-primary/20 text-primary' : 'bg-bg-input text-text-secondary'}`}>
                      <CreditCard size={20} />
                    </div>
                    <div className="space-y-1 text-left text-xs">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-text-primary">{acc.bankName}</h4>
                        {isPrimary && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-black text-primary uppercase tracking-wide">
                            <Star size={8} fill="currentColor" />
                            <span>Primary</span>
                          </span>
                        )}
                      </div>
                      <p className="text-text-secondary font-medium">{acc.accountHolderName}</p>
                      <p className="font-mono text-text-secondary font-semibold">
                        A/C: {acc.accountNumber} | IFSC: {acc.ifscCode}
                      </p>
                    </div>
                  </div>

                  {/* Bank Card Actions */}
                  <div className="flex items-center gap-1.5 self-start">
                    {!isPrimary && (
                      <button
                        onClick={() => handleSetPrimary(acc.id)}
                        className="text-[10px] font-bold text-primary hover:text-primary-dark transition-colors px-2 py-1 rounded-md hover:bg-primary/10 cursor-pointer"
                      >
                        Set Primary
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteBankClick(acc.id)}
                      className="p-1.5 rounded-lg border border-transparent hover:border-danger/25 text-text-secondary hover:text-danger hover:bg-danger/10 transition-all focus:outline-none cursor-pointer"
                      title="Remove Bank"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* ── ADD BANK ACCOUNT MODAL ── */}
      <Modal
        isOpen={bankModalOpen}
        onClose={() => setBankModalOpen(false)}
        title="Add Bank Account"
        size="md"
      >
        <form onSubmit={handleAddBankSubmit} className="space-y-4">
          <Input
            label="Bank Name"
            required
            placeholder="e.g. HDFC Bank, ICICI Bank"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
          />

          <Input
            label="Account Holder Name"
            required
            placeholder="e.g. John Doe"
            value={accHolderName}
            onChange={(e) => setAccHolderName(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Account Number"
              type="text"
              required
              placeholder="e.g. 501002345678"
              value={accNumber}
              onChange={(e) => setAccNumber(e.target.value)}
            />
            <Input
              label="IFSC Code"
              type="text"
              required
              placeholder="e.g. HDFC0001234"
              value={ifscCode}
              onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary select-none cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={setAsPrimary}
              onChange={(e) => setSetAsPrimary(e.target.checked)}
              className="w-4 h-4 rounded text-primary border-border focus:ring-primary focus:ring-offset-bg"
            />
            <span>Set as primary settlement bank account</span>
          </label>

          <div className="flex justify-end gap-3 pt-3 border-t border-border select-none">
            <Button
              variant="secondary"
              onClick={() => setBankModalOpen(false)}
              disabled={bankSubmitting}
              className="py-2"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={bankSubmitting}
              className="py-2"
            >
              Add Account
            </Button>
          </div>
        </form>
      </Modal>

      {/* ── DELETE BANK CONFIRMATION MODAL ── */}
      <Modal
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        title="Remove Bank Account"
        size="sm"
      >
        <div className="space-y-4 select-none">
          <p className="text-xs text-text-secondary leading-relaxed">
            Are you sure you want to remove this bank account? PayFlow will no longer settle wallet payouts to this destination.
          </p>

          <div className="flex justify-end gap-3 pt-2 border-t border-border">
            <Button
              variant="secondary"
              onClick={() => setDeleteConfirmOpen(false)}
              className="py-1.5"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteBankConfirm}
              className="bg-danger hover:bg-danger-dark text-white border-0 shadow-sm py-1.5"
            >
              Remove Account
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
