'use client';

import { useState, useEffect, useCallback } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { SkeletonTable } from '@/components/ui/Skeleton';
import { formatCurrency, formatDateTime, formatDate } from '@/lib/mockData';
import api from '@/lib/axios';
import { Search, Eye, AlertCircle, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';

const PAGE_SIZE = 10;

export default function AdminPaymentsPage() {
  // ── List state ─────────────────────────────────────────────────────────────
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [currentPage, setCurrentPage] = useState(0); // 0-indexed (Spring)

  // ── Server-side filters ────────────────────────────────────────────────────
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // ── Detail modal ───────────────────────────────────────────────────────────
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  // ── Fetch list (server-side pagination + filters) ──────────────────────────
  const fetchPayments = useCallback(async (page = 0) => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        size: PAGE_SIZE,
        sortBy: 'createdAt',
        sortDir: 'desc',
      };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/api/payments/admin/all', { params });
      const d = res.data;
      setPayments(d.content ?? []);
      setTotalPages(d.totalPages ?? 1);
      setTotalElements(d.totalElements ?? 0);
      setCurrentPage(d.number ?? 0);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load payments.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchPayments(0);
  }, [fetchPayments]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // ── Open detail (fetch fresh from /api/payments/{paymentId}) ──────────────
  const handleOpenDetails = async (row) => {
    setSelectedPayment(null);
    setModalOpen(true);
    setDetailLoading(true);
    try {
      const res = await api.get(`/api/payments/${row.paymentId}`);
      setSelectedPayment(res.data);
    } catch (err) {
      // Fallback to row data if fetch fails
      setSelectedPayment(row);
    } finally {
      setDetailLoading(false);
    }
  };

  // ── Pagination helpers ─────────────────────────────────────────────────────
  const handlePageChange = (page) => {
    if (page < 0 || page >= totalPages) return;
    fetchPayments(page);
  };

  const pageNumbers = () => {
    const pages = [];
    const start = Math.max(0, currentPage - 2);
    const end = Math.min(totalPages - 1, currentPage + 2);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  // ── Error state ────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="p-4 bg-danger/10 text-danger rounded-full">
          <AlertCircle size={32} />
        </div>
        <p className="text-sm font-semibold text-danger">{error}</p>
        <Button variant="secondary" onClick={() => fetchPayments(0)}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── PAGE HEADER ── */}
      <div className="select-none">
        <h2 className="text-xl font-bold text-text-primary">Global Payments</h2>
        <p className="text-xs text-text-secondary mt-0.5 font-medium">
          Monitor transactions processed across all registered merchants on the PayFlow network.
        </p>
      </div>

      {/* ── FILTERS ── */}
      <Card className="p-5 border-border/80 shadow-sm flex flex-col sm:flex-row flex-wrap gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search reference, customer email, MID..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-border bg-bg-input text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all duration-150"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 text-xs font-semibold rounded-xl border border-border bg-bg-card text-text-primary focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary cursor-pointer transition-all duration-150 w-full sm:w-auto"
          >
            <option value="">All Statuses</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="PENDING">PENDING</option>
            <option value="FAILED">FAILED</option>
            <option value="CANCELLED">CANCELLED</option>
            <option value="REFUNDED">REFUNDED</option>
          </select>

          <span className="text-[10px] font-bold text-text-secondary whitespace-nowrap">
            {loading ? '…' : totalElements} payments
          </span>
        </div>
      </Card>

      {/* ── TABLE ── */}
      {loading ? (
        <SkeletonTable rows={10} cols={8} />
      ) : payments.length === 0 ? (
        <Card className="p-12 border-border/80 shadow-sm flex flex-col items-center justify-center text-text-secondary text-xs gap-2">
          <p className="font-semibold">No payments match the current filters.</p>
        </Card>
      ) : (
        <Card className="border-border/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto scrollbar-none">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-[10px] font-bold uppercase tracking-wider text-text-secondary bg-bg-input/30">
                  <th className="px-5 py-3.5">Reference</th>
                  <th className="px-5 py-3.5">Merchant ID</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5 text-right">Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50 text-text-primary">
                {payments.map((p) => (
                  <tr key={p.paymentId} className="hover:bg-bg-input/20 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-text-secondary font-medium select-all">
                      {p.paymentReference}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-text-secondary text-[10px] font-bold">
                      #MID_{p.merchantId}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-col">
                        <span className="font-semibold text-text-primary">{p.customerName}</span>
                        <span className="text-[10px] text-text-secondary">{p.customerEmail}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold">{formatCurrency(p.amount)}</td>
                    <td className="px-5 py-3.5 text-center">
                      <Badge variant={p.status.toLowerCase()}>{p.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      {p.paymentMethod || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right text-text-secondary">
                      {formatDate(p.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleOpenDetails(p)}
                        className="p-1.5 rounded-lg border border-border bg-bg-card hover:bg-bg-input text-text-secondary hover:text-text-primary transition-all duration-150 focus:outline-none cursor-pointer"
                        title="View Details"
                      >
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ── PAGINATION ── */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-border select-none">
              <span className="text-[10px] text-text-secondary font-medium">
                Page {currentPage + 1} of {totalPages} · {totalElements} payments
              </span>
              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage === 0}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="p-1.5 rounded-lg border border-border bg-bg-card hover:bg-bg-input text-text-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft size={14} />
                </button>

                {pageNumbers().map((pg) => (
                  <button
                    key={pg}
                    onClick={() => handlePageChange(pg)}
                    className={`w-7 h-7 rounded-lg text-[10px] font-bold border transition-all ${
                      pg === currentPage
                        ? 'bg-primary text-white border-primary'
                        : 'bg-bg-card border-border text-text-secondary hover:bg-bg-input'
                    }`}
                  >
                    {pg + 1}
                  </button>
                ))}

                <button
                  disabled={currentPage + 1 >= totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="p-1.5 rounded-lg border border-border bg-bg-card hover:bg-bg-input text-text-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* ── DETAIL MODAL ── */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Transaction Details (Admin)"
        size="lg"
      >
        {detailLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-text-secondary">
            <Loader2 size={28} className="animate-spin text-primary" />
            <p className="text-xs font-semibold">Loading transaction details…</p>
          </div>
        ) : selectedPayment ? (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-bg-input/40 border border-border/50 rounded-xl">
              <div className="space-y-1 text-left">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                  Amount
                </span>
                <div className="text-2xl font-black text-text-primary">
                  {formatCurrency(selectedPayment.amount)}
                </div>
                <span className="text-[10px] text-text-secondary font-medium">
                  {selectedPayment.currency || 'INR'}
                </span>
              </div>
              <Badge variant={selectedPayment.status.toLowerCase()}>{selectedPayment.status}</Badge>
            </div>

            {/* Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Reference ID</span>
                <span className="font-mono text-text-primary font-medium select-all">{selectedPayment.paymentReference}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Merchant ID</span>
                <span className="font-mono text-text-primary font-bold">#MID_{selectedPayment.merchantId}</span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Order ID</span>
                <span className="font-mono text-text-primary font-medium select-all">{selectedPayment.merchantOrderId || '—'}</span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Payment Method</span>
                <span className="text-text-primary font-bold uppercase">{selectedPayment.paymentMethod || '—'}</span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Customer Name</span>
                <span className="text-text-primary font-semibold">{selectedPayment.customerName}</span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Customer Email</span>
                <span className="text-text-primary font-semibold select-all">{selectedPayment.customerEmail}</span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Customer Phone</span>
                <span className="text-text-primary font-semibold">{selectedPayment.customerPhone || '—'}</span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Created</span>
                <span className="text-text-secondary font-medium">{formatDateTime(selectedPayment.createdAt)}</span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Last Updated</span>
                <span className="text-text-secondary font-medium">{formatDateTime(selectedPayment.updatedAt)}</span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3 col-span-1 sm:col-span-2">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Description</span>
                <span className="text-text-primary font-medium">
                  {selectedPayment.description || 'No description provided.'}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-border select-none">
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Close Detail
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}