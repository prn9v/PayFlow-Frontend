'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { SkeletonTable, SkeletonCard } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency, formatDate } from '@/lib/mockData';
import api from '@/lib/axios';
import {
  Users,
  CheckCircle,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  AlertCircle,
} from 'lucide-react';

export default function AdminDashboard() {
  const toast = useToast();

  // ── Merchants state (server-side paginated) ────────────────────────────────
  const [merchants, setMerchants] = useState([]);
  const [merchantsLoading, setMerchantsLoading] = useState(true);
  const [merchantsMeta, setMerchantsMeta] = useState({
    totalElements: 0,
    totalPages: 1,
    page: 0,
  });

  // ── Payments state (server-side paginated) ────────────────────────────────
  const [payments, setPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [paymentsMeta, setPaymentsMeta] = useState({
    totalElements: 0,
    totalPages: 1,
    page: 0,
  });

  const [error, setError] = useState(null);

  // ── Merchant Action ────────────────────────────────────────────────────────
  const [selectedMerchant, setSelectedMerchant] = useState(null);
  const [actionType, setActionType] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // ── Fetch helpers ──────────────────────────────────────────────────────────
  const fetchMerchants = async (page = 0) => {
    setMerchantsLoading(true);
    try {
      const res = await api.get('/api/merchants', {
        params: { page, size: 5, sortBy: 'createdAt', sortDir: 'desc' },
      });
      const d = res.data;
      setMerchants(d.content ?? []);
      setMerchantsMeta({
        totalElements: d.totalElements ?? 0,
        totalPages: d.totalPages ?? 1,
        page: d.number ?? 0,
      });
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load merchants.');
    } finally {
      setMerchantsLoading(false);
    }
  };

  const fetchPayments = async (page = 0) => {
    setPaymentsLoading(true);
    try {
      const res = await api.get('/api/payments/admin/all', {
        params: { page, size: 5, sortBy: 'createdAt', sortDir: 'desc' },
      });
      const d = res.data;
      setPayments(d.content ?? []);
      setPaymentsMeta({
        totalElements: d.totalElements ?? 0,
        totalPages: d.totalPages ?? 1,
        page: d.number ?? 0,
      });
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load payments.');
    } finally {
      setPaymentsLoading(false);
    }
  };

  useEffect(() => {
    fetchMerchants(0);
    fetchPayments(0);
  }, []);

  // ── Derived stats (from what's loaded — totals come from meta) ────────────
  const activeMerchants = merchants.filter((m) => m.status === 'ACTIVE').length;
  const totalRevenue = payments
    .filter((p) => p.status === 'SUCCESS')
    .reduce((sum, p) => sum + (p.amount ?? 0), 0);

  // ── Merchant action flow ──────────────────────────────────────────────────
  const handleActionClick = (merchant, type) => {
    setSelectedMerchant(merchant);
    setActionType(type);
    setConfirmOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedMerchant) return;
    setActionLoading(true);
    try {
      const id = selectedMerchant.merchantId;
      let endpoint = '';
      let toastMsg = '';

      if (actionType === 'ACTIVATE') {
        endpoint = `/api/merchants/${id}/activate`;
        toastMsg = `"${selectedMerchant.businessName}" is now ACTIVE.`;
      } else if (actionType === 'REJECT') {
        endpoint = `/api/merchants/${id}/reject`;
        toastMsg = `"${selectedMerchant.businessName}" has been REJECTED.`;
      } else if (actionType === 'SUSPEND') {
        endpoint = `/api/merchants/${id}/suspend`;
        toastMsg = `"${selectedMerchant.businessName}" has been SUSPENDED.`;
      }

      const res = await api.patch(endpoint);
      const updated = res.data;

      setMerchants((prev) =>
        prev.map((m) => (m.merchantId === id ? { ...m, ...updated } : m))
      );

      toast.success(toastMsg);
      setConfirmOpen(false);
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Action failed.');
    } finally {
      setActionLoading(false);
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="p-4 bg-danger/10 text-danger rounded-full">
          <AlertCircle size={32} />
        </div>
        <p className="text-sm font-semibold text-danger">{error}</p>
        <Button
          variant="secondary"
          onClick={() => {
            setError(null);
            fetchMerchants(0);
            fetchPayments(0);
          }}
        >
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── STATS CARDS ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 select-none">
        <Card className="p-6 flex items-center justify-between group shadow-sm border-border/80">
          <div className="space-y-1">
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Total Merchants</span>
            <div className="text-2xl font-black text-text-primary">
              {merchantsLoading ? '—' : merchantsMeta.totalElements}
            </div>
            <p className="text-[10px] text-text-secondary font-medium">Registered business accounts</p>
          </div>
          <div className="p-3.5 rounded-xl bg-primary/10 text-primary group-hover:scale-105 transition-transform">
            <Users size={20} />
          </div>
        </Card>

        <Card className="p-6 flex items-center justify-between group shadow-sm border-border/80">
          <div className="space-y-1">
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Active Merchants</span>
            <div className="text-2xl font-black text-text-primary">
              {merchantsLoading ? '—' : activeMerchants}
            </div>
            <p className="text-[10px] text-text-secondary font-medium">Approved & live merchants</p>
          </div>
          <div className="p-3.5 rounded-xl bg-accent/10 text-accent group-hover:scale-105 transition-transform">
            <CheckCircle size={20} />
          </div>
        </Card>

        <Card className="p-6 flex items-center justify-between group shadow-sm border-border/80">
          <div className="space-y-1">
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Total Orders</span>
            <div className="text-2xl font-black text-text-primary">
              {paymentsLoading ? '—' : paymentsMeta.totalElements}
            </div>
            <p className="text-[10px] text-text-secondary font-medium">Across all platforms</p>
          </div>
          <div className="p-3.5 rounded-xl bg-blue-500/10 text-blue-500 group-hover:scale-105 transition-transform">
            <CreditCard size={20} />
          </div>
        </Card>

        <Card className="p-6 flex items-center justify-between group shadow-sm border-border/80">
          <div className="space-y-1">
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Page Revenue</span>
            <div className="text-2xl font-black text-text-primary">
              {paymentsLoading ? '—' : formatCurrency(totalRevenue)}
            </div>
            <p className="text-[10px] text-text-secondary font-medium">Successful payments loaded</p>
          </div>
          <div className="p-3.5 rounded-xl bg-purple-500/10 text-purple-500 group-hover:scale-105 transition-transform">
            <TrendingUp size={20} />
          </div>
        </Card>
      </div>

      {/* ── MERCHANTS TABLE ── */}
      <Card className="p-6 border-border/80 shadow-sm flex flex-col gap-5 overflow-hidden">
        <div className="flex items-center justify-between select-none">
          <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">
            Merchant Administration
          </h3>
          <span className="text-[10px] font-bold text-text-secondary bg-bg-input px-2 py-0.5 rounded-full border border-border">
            {merchantsMeta.totalElements} total
          </span>
        </div>

        {merchantsLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 bg-bg-input/60 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : merchants.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-text-secondary text-xs">
            No merchants registered yet.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto scrollbar-none">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                    <th className="pb-3.5">Business Name</th>
                    <th className="pb-3.5">Email</th>
                    <th className="pb-3.5 text-center">Status</th>
                    <th className="pb-3.5 text-center">KYC</th>
                    <th className="pb-3.5">Joined</th>
                    <th className="pb-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50 text-text-primary">
                  {merchants.map((m) => (
                    <tr key={m.merchantId} className="hover:bg-bg-input/20 transition-colors">
                      <td className="py-3.5 font-bold text-text-primary">{m.businessName}</td>
                      <td className="py-3.5 text-text-secondary">{m.businessEmail}</td>
                      <td className="py-3.5 text-center">
                        <Badge
                          variant={
                            m.status === 'ACTIVE' ? 'success' :
                            m.status === 'PENDING' ? 'pending' : 'failed'
                          }
                        >
                          {m.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 text-center">
                        <Badge variant={m.kycVerified ? 'success' : 'pending'}>
                          {m.kycVerified ? 'Verified' : 'Not Verified'}
                        </Badge>
                      </td>
                      <td className="py-3.5 text-text-secondary">{formatDate(m.createdAt)}</td>
                      <td className="py-3.5 text-right select-none">
                        <div className="flex gap-2 justify-end items-center">
                          {m.status === 'PENDING' && (
                            <>
                              <Button variant="secondary" size="sm"
                                onClick={() => handleActionClick(m, 'ACTIVATE')}
                                className="bg-accent/10 border-accent/20 text-accent hover:bg-accent hover:text-white px-2.5 py-1 text-[10px]">
                                Activate
                              </Button>
                              <Button variant="secondary" size="sm"
                                onClick={() => handleActionClick(m, 'REJECT')}
                                className="bg-danger/10 border-danger/20 text-danger hover:bg-danger hover:text-white px-2.5 py-1 text-[10px]">
                                Reject
                              </Button>
                            </>
                          )}
                          {m.status === 'ACTIVE' && (
                            <Button variant="secondary" size="sm"
                              onClick={() => handleActionClick(m, 'SUSPEND')}
                              className="bg-warning/10 border-warning/20 text-warning hover:bg-warning hover:text-white px-2.5 py-1 text-[10px]">
                              Suspend
                            </Button>
                          )}
                          {(m.status === 'SUSPENDED' || m.status === 'REJECTED') && (
                            <Button variant="secondary" size="sm"
                              onClick={() => handleActionClick(m, 'ACTIVATE')}
                              className="bg-accent/10 border-accent/20 text-accent hover:bg-accent hover:text-white px-2.5 py-1 text-[10px]">
                              Activate
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Merchant Pagination */}
            {merchantsMeta.totalPages > 1 && (
              <div className="flex items-center justify-between pt-3 border-t border-border select-none">
                <span className="text-[10px] text-text-secondary font-medium">
                  Page {merchantsMeta.page + 1} of {merchantsMeta.totalPages}
                </span>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm"
                    disabled={merchantsMeta.page === 0}
                    onClick={() => fetchMerchants(merchantsMeta.page - 1)}
                    className="py-1 px-3 text-[10px]">
                    Prev
                  </Button>
                  <Button variant="secondary" size="sm"
                    disabled={merchantsMeta.page + 1 >= merchantsMeta.totalPages}
                    onClick={() => fetchMerchants(merchantsMeta.page + 1)}
                    className="py-1 px-3 text-[10px]">
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* ── RECENT PAYMENTS TABLE ── */}
      <Card className="p-6 border-border/80 shadow-sm flex flex-col gap-5 overflow-hidden">
        <div className="flex items-center justify-between select-none">
          <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">
            Recent Transactions
          </h3>
          <span className="text-[10px] font-bold text-text-secondary bg-bg-input px-2 py-0.5 rounded-full border border-border">
            {paymentsMeta.totalElements} total
          </span>
        </div>

        {paymentsLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 bg-bg-input/60 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : payments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-text-secondary text-xs">
            No payments recorded yet.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto scrollbar-none">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                    <th className="pb-3.5">Reference</th>
                    <th className="pb-3.5">Customer</th>
                    <th className="pb-3.5">MID</th>
                    <th className="pb-3.5 text-right">Amount</th>
                    <th className="pb-3.5 text-center">Status</th>
                    <th className="pb-3.5 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50 text-text-primary">
                  {payments.map((p) => (
                    <tr key={p.paymentId} className="hover:bg-bg-input/20 transition-colors">
                      <td className="py-3 font-mono text-text-secondary font-medium">{p.paymentReference}</td>
                      <td className="py-3">
                        <div className="flex flex-col">
                          <span className="font-semibold text-text-primary">{p.customerName}</span>
                          <span className="text-[10px] text-text-secondary">{p.customerEmail}</span>
                        </div>
                      </td>
                      <td className="py-3 font-mono text-text-secondary text-[10px] font-bold">
                        #MID_{p.merchantId}
                      </td>
                      <td className="py-3 text-right font-bold">{formatCurrency(p.amount)}</td>
                      <td className="py-3 text-center">
                        <Badge variant={p.status.toLowerCase()}>{p.status}</Badge>
                      </td>
                      <td className="py-3 text-right text-text-secondary">{formatDate(p.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Payments Pagination */}
            {paymentsMeta.totalPages > 1 && (
              <div className="flex items-center justify-between pt-3 border-t border-border select-none">
                <span className="text-[10px] text-text-secondary font-medium">
                  Page {paymentsMeta.page + 1} of {paymentsMeta.totalPages}
                </span>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm"
                    disabled={paymentsMeta.page === 0}
                    onClick={() => fetchPayments(paymentsMeta.page - 1)}
                    className="py-1 px-3 text-[10px]">
                    Prev
                  </Button>
                  <Button variant="secondary" size="sm"
                    disabled={paymentsMeta.page + 1 >= paymentsMeta.totalPages}
                    onClick={() => fetchPayments(paymentsMeta.page + 1)}
                    className="py-1 px-3 text-[10px]">
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* ── ACTION CONFIRMATION MODAL ── */}
      <Modal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Administrative Action"
        size="sm"
      >
        {selectedMerchant && (
          <div className="space-y-4 select-none">
            <div className="flex items-start gap-2.5 text-warning font-semibold text-xs leading-relaxed p-3.5 bg-warning/10 border border-warning/25 rounded-xl">
              <AlertTriangle className="shrink-0 mt-0.5" size={16} />
              <div>
                <p>System Administrator Warning</p>
                <p className="text-text-secondary font-medium mt-0.5">
                  This action updates the merchant's account state and triggers system notifications.
                </p>
              </div>
            </div>

            <p className="text-xs text-text-secondary leading-relaxed">
              Change <strong>{selectedMerchant.businessName}</strong> status to{' '}
              <span className="font-bold text-text-primary">
                {actionType === 'ACTIVATE' ? 'ACTIVE' : actionType === 'REJECT' ? 'REJECTED' : 'SUSPENDED'}
              </span>?
            </p>

            <div className="flex justify-end gap-3 pt-3 border-t border-border">
              <Button variant="secondary" onClick={() => setConfirmOpen(false)}
                disabled={actionLoading} className="py-1.5">
                Cancel
              </Button>
              <Button
                onClick={handleConfirmAction}
                loading={actionLoading}
                className={`border-0 shadow-sm py-1.5 ${
                  actionType === 'ACTIVATE'
                    ? 'bg-accent hover:bg-accent-dark text-white'
                    : 'bg-danger hover:bg-danger-dark text-white'
                }`}
              >
                Confirm
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}