'use client';

import { useState, useEffect, useCallback } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { SkeletonTable } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/mockData';
import api from '@/lib/axios';
import {
  Search,
  AlertTriangle,
  Store,
  AlertCircle,
  Eye,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Loader2,
} from 'lucide-react';

const PAGE_SIZE = 10;

const EMPTY_EDIT = {
  businessName: '',
  businessEmail: '',
  businessPhone: '',
  website: '',
  businessAddress: '',
  panNumber: '',
};

export default function AdminMerchantsPage() {
  const toast = useToast();

  // ── List state ─────────────────────────────────────────────────────────────
  const [merchants, setMerchants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [currentPage, setCurrentPage] = useState(0); // 0-indexed (Spring)

  // ── Filter state (server-side) ─────────────────────────────────────────────
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');           // debounced → sent to API
  const [statusFilter, setStatusFilter] = useState('');

  // ── Detail modal ───────────────────────────────────────────────────────────
  const [selectedMerchant, setSelectedMerchant] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // ── Merchant payments inside detail modal ──────────────────────────────────
  const [merchantPayments, setMerchantPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);

  // ── Edit modal ─────────────────────────────────────────────────────────────
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState(EMPTY_EDIT);
  const [editLoading, setEditLoading] = useState(false);

  // ── Delete modal ───────────────────────────────────────────────────────────
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // ── Action modal (activate / reject / suspend) ────────────────────────────
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // ── Fetch list ─────────────────────────────────────────────────────────────
  const fetchMerchants = useCallback(async (page = 0) => {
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

      const res = await api.get('/api/merchants', { params });
      const d = res.data;
      setMerchants(d.content ?? []);
      setTotalPages(d.totalPages ?? 1);
      setTotalElements(d.totalElements ?? 0);
      setCurrentPage(d.number ?? 0);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load merchants.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchMerchants(0);
  }, [fetchMerchants]);

  // Debounce search input → set search (triggers fetchMerchants)
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // ── Open detail (fetch fresh) ──────────────────────────────────────────────
  const handleOpenDetail = async (row) => {
    setSelectedMerchant(null);
    setMerchantPayments([]);
    setDetailModalOpen(true);
    setDetailLoading(true);
    setPaymentsLoading(true);
    try {
      const [detailRes, paymentsRes] = await Promise.all([
        api.get(`/api/merchants/${row.merchantId}`),
        api.get(`/api/payments/merchant/${row.merchantId}`).catch(() => ({ data: [] })),
      ]);
      setSelectedMerchant(detailRes.data);
      setMerchantPayments(Array.isArray(paymentsRes.data) ? paymentsRes.data : []);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load merchant details.');
      setDetailModalOpen(false);
    } finally {
      setDetailLoading(false);
      setPaymentsLoading(false);
    }
  };

  // ── Open edit ──────────────────────────────────────────────────────────────
  const handleOpenEdit = (merchant) => {
    setSelectedMerchant(merchant);
    setEditForm({
      businessName: merchant.businessName ?? '',
      businessEmail: merchant.businessEmail ?? '',
      businessPhone: merchant.businessPhone ?? '',
      website: merchant.website ?? '',
      businessAddress: merchant.businessAddress ?? '',
      panNumber: merchant.panNumber ?? '',
    });
    setEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      const res = await api.put(`/api/merchants/${selectedMerchant.merchantId}`, editForm);
      const updated = res.data;
      setMerchants((prev) =>
        prev.map((m) => (m.merchantId === selectedMerchant.merchantId ? { ...m, ...updated } : m))
      );
      if (detailModalOpen) setSelectedMerchant((prev) => ({ ...prev, ...updated }));
      toast.success('Merchant profile updated successfully.');
      setEditModalOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Update failed.');
    } finally {
      setEditLoading(false);
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleOpenDelete = (merchant) => {
    setSelectedMerchant(merchant);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    setDeleteLoading(true);
    try {
      await api.delete(`/api/merchants/${selectedMerchant.merchantId}`);
      setMerchants((prev) => prev.filter((m) => m.merchantId !== selectedMerchant.merchantId));
      setTotalElements((prev) => Math.max(prev - 1, 0));
      toast.success(`"${selectedMerchant.businessName}" has been deleted.`);
      setDeleteModalOpen(false);
      setDetailModalOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Delete failed.');
    } finally {
      setDeleteLoading(false);
    }
  };

  // ── Status actions ─────────────────────────────────────────────────────────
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
      const endpointMap = {
        ACTIVATE: `/api/merchants/${id}/activate`,
        REJECT: `/api/merchants/${id}/reject`,
        SUSPEND: `/api/merchants/${id}/suspend`,
      };
      const toastMap = {
        ACTIVATE: `"${selectedMerchant.businessName}" activated.`,
        REJECT: `"${selectedMerchant.businessName}" rejected.`,
        SUSPEND: `"${selectedMerchant.businessName}" suspended.`,
      };

      const res = await api.patch(endpointMap[actionType]);
      const updated = res.data;

      setMerchants((prev) =>
        prev.map((m) => (m.merchantId === id ? { ...m, ...updated } : m))
      );
      if (detailModalOpen) setSelectedMerchant((prev) => ({ ...prev, ...updated }));

      toast.success(toastMap[actionType]);
      setConfirmOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Action failed.');
    } finally {
      setActionLoading(false);
    }
  };

  // ── Pagination helpers ─────────────────────────────────────────────────────
  const handlePageChange = (page) => {
    if (page < 0 || page >= totalPages) return;
    fetchMerchants(page);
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
        <Button variant="secondary" onClick={() => fetchMerchants(0)}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── FILTERS ── */}
      <Card className="p-5 border-border/80 shadow-sm flex flex-col sm:flex-row flex-wrap gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search business name, email..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-border bg-bg-input text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all duration-150"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); }}
            className="px-4 py-2.5 text-xs font-semibold rounded-xl border border-border bg-bg-card text-text-primary focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary cursor-pointer transition-all duration-150 w-full sm:w-auto"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="PENDING">PENDING</option>
            <option value="SUSPENDED">SUSPENDED</option>
            <option value="REJECTED">REJECTED</option>
          </select>

          <span className="text-[10px] font-bold text-text-secondary whitespace-nowrap">
            {totalElements} merchants
          </span>
        </div>
      </Card>

      {/* ── TABLE ── */}
      {loading ? (
        <SkeletonTable rows={10} cols={6} />
      ) : merchants.length === 0 ? (
        <Card className="p-12 border-border/80 shadow-sm flex flex-col items-center justify-center text-text-secondary text-xs gap-2">
          <Store size={32} className="opacity-30" />
          <p className="font-semibold">No merchants match the current filters.</p>
        </Card>
      ) : (
        <Card className="border-border/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto scrollbar-none">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-[10px] font-bold uppercase tracking-wider text-text-secondary bg-bg-input/30">
                  <th className="px-5 py-3.5">Business Name</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5 text-center">KYC</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50 text-text-primary">
                {merchants.map((m) => (
                  <tr key={m.merchantId} className="hover:bg-bg-input/20 transition-colors">
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => handleOpenDetail(m)}
                        className="font-bold text-primary hover:underline hover:text-primary-dark transition-all focus:outline-none cursor-pointer text-left"
                      >
                        {m.businessName}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-text-secondary">{m.businessEmail}</td>
                    <td className="px-5 py-3.5 text-center">
                      <Badge variant={
                        m.status === 'ACTIVE' ? 'success' :
                        m.status === 'PENDING' ? 'pending' : 'failed'
                      }>
                        {m.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <Badge variant={m.kycVerified ? 'success' : 'pending'}>
                        {m.kycVerified ? 'Verified' : 'Not Verified'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-text-secondary">{formatDate(m.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right select-none">
                      <div className="flex gap-2 justify-end items-center">
                        <button
                          onClick={() => handleOpenDetail(m)}
                          className="p-1.5 rounded-lg border border-border bg-bg-card hover:bg-bg-input text-text-secondary hover:text-text-primary transition-all"
                          title="View Details"
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(m)}
                          className="p-1.5 rounded-lg border border-border bg-bg-card hover:bg-bg-input text-text-secondary hover:text-primary transition-all"
                          title="Edit Merchant"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleOpenDelete(m)}
                          className="p-1.5 rounded-lg border border-danger/20 bg-danger/5 hover:bg-danger/10 text-danger transition-all"
                          title="Delete Merchant"
                        >
                          <Trash2 size={13} />
                        </button>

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

          {/* ── PAGINATION ── */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-border select-none">
              <span className="text-[10px] text-text-secondary font-medium">
                Page {currentPage + 1} of {totalPages} · {totalElements} merchants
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
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title="Merchant Record Details"
        size="lg"
      >
        {detailLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-text-secondary">
            <Loader2 size={28} className="animate-spin text-primary" />
            <p className="text-xs font-semibold">Loading merchant details…</p>
          </div>
        ) : selectedMerchant ? (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-bg-input/40 border border-border/50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 text-primary rounded-lg">
                  <Store size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-text-primary text-sm">{selectedMerchant.businessName}</h4>
                  <span className="text-[10px] text-text-secondary select-all">
                    ID: #MID_{selectedMerchant.merchantId} · User ID: {selectedMerchant.userId}
                  </span>
                </div>
              </div>
              <Badge variant={
                selectedMerchant.status === 'ACTIVE' ? 'success' :
                selectedMerchant.status === 'PENDING' ? 'pending' : 'failed'
              }>
                {selectedMerchant.status}
              </Badge>
            </div>

            {/* Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">PAN Number</span>
                <span className="text-text-primary font-bold select-all">{selectedMerchant.panNumber || '—'}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">KYC Verification</span>
                <Badge variant={selectedMerchant.kycVerified ? 'success' : 'pending'}>
                  {selectedMerchant.kycVerified ? 'Verified' : 'Pending'}
                </Badge>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Business Email</span>
                <span className="text-text-primary font-semibold select-all">{selectedMerchant.businessEmail}</span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Business Phone</span>
                <span className="text-text-primary font-semibold">{selectedMerchant.businessPhone || '—'}</span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3 col-span-1 sm:col-span-2">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Website</span>
                {selectedMerchant.website ? (
                  <a href={selectedMerchant.website} target="_blank" rel="noreferrer"
                    className="text-primary hover:underline font-medium break-all">
                    {selectedMerchant.website}
                  </a>
                ) : <span className="text-text-secondary">—</span>}
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3 col-span-1 sm:col-span-2">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Physical Address</span>
                <span className="text-text-secondary font-medium leading-relaxed">{selectedMerchant.businessAddress || '—'}</span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Registered On</span>
                <span className="text-text-secondary font-medium">{formatDateTime(selectedMerchant.createdAt)}</span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Last Updated</span>
                <span className="text-text-secondary font-medium">{formatDateTime(selectedMerchant.updatedAt)}</span>
              </div>
            </div>

            {/* Merchant Payments Mini-Table */}
            <div className="space-y-3 border-t border-border/50 pt-4">
              <div className="flex items-center gap-2">
                <CreditCard size={14} className="text-text-secondary" />
                <span className="text-xs font-bold text-text-primary uppercase tracking-wider">
                  Payment History
                </span>
                <span className="text-[10px] font-bold text-text-secondary bg-bg-input px-1.5 py-0.5 rounded-full border border-border ml-auto">
                  {merchantPayments.length} orders
                </span>
              </div>
              {paymentsLoading ? (
                <div className="flex items-center gap-2 py-4 text-text-secondary text-xs">
                  <Loader2 size={14} className="animate-spin" />
                  <span>Loading payments…</span>
                </div>
              ) : merchantPayments.length === 0 ? (
                <p className="text-xs text-text-secondary py-2">No payment records found for this merchant.</p>
              ) : (
                <div className="overflow-x-auto scrollbar-none max-h-48 overflow-y-auto rounded-xl border border-border/50">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="sticky top-0 bg-bg-input/60 backdrop-blur-sm">
                      <tr className="border-b border-border text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                        <th className="px-3 py-2">Reference</th>
                        <th className="px-3 py-2 text-right">Amount</th>
                        <th className="px-3 py-2 text-center">Status</th>
                        <th className="px-3 py-2 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {merchantPayments.map((p) => (
                        <tr key={p.paymentId} className="hover:bg-bg-input/20 transition-colors">
                          <td className="px-3 py-2 font-mono text-text-secondary font-medium">{p.paymentReference}</td>
                          <td className="px-3 py-2 text-right font-bold">{formatCurrency(p.amount)}</td>
                          <td className="px-3 py-2 text-center">
                            <Badge variant={p.status.toLowerCase()}>{p.status}</Badge>
                          </td>
                          <td className="px-3 py-2 text-right text-text-secondary">{formatDate(p.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer actions */}
            <div className="flex flex-wrap justify-between gap-3 pt-4 border-t border-border select-none">
              <div className="flex gap-2">
                <Button variant="secondary" size="sm"
                  onClick={() => { setDetailModalOpen(false); handleOpenEdit(selectedMerchant); }}
                  className="flex items-center gap-1.5 py-1.5">
                  <Edit2 size={13} />
                  <span>Edit</span>
                </Button>
                <Button size="sm"
                  onClick={() => { setDetailModalOpen(false); handleOpenDelete(selectedMerchant); }}
                  className="flex items-center gap-1.5 py-1.5 bg-danger/10 border-danger/20 text-danger hover:bg-danger hover:text-white border">
                  <Trash2 size={13} />
                  <span>Delete</span>
                </Button>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setDetailModalOpen(false)} className="py-1.5">
                  Close
                </Button>
                {selectedMerchant.status === 'PENDING' && (
                  <>
                    <Button onClick={() => handleActionClick(selectedMerchant, 'ACTIVATE')}
                      className="bg-accent hover:bg-accent-dark text-white border-0 shadow-sm py-1.5">
                      Activate
                    </Button>
                    <Button onClick={() => handleActionClick(selectedMerchant, 'REJECT')}
                      className="bg-danger hover:bg-danger-dark text-white border-0 shadow-sm py-1.5">
                      Reject
                    </Button>
                  </>
                )}
                {selectedMerchant.status === 'ACTIVE' && (
                  <Button onClick={() => handleActionClick(selectedMerchant, 'SUSPEND')}
                    className="bg-warning hover:bg-warning-dark text-white border-0 shadow-sm py-1.5">
                    Suspend
                  </Button>
                )}
                {(selectedMerchant.status === 'SUSPENDED' || selectedMerchant.status === 'REJECTED') && (
                  <Button onClick={() => handleActionClick(selectedMerchant, 'ACTIVATE')}
                    className="bg-accent hover:bg-accent-dark text-white border-0 shadow-sm py-1.5">
                    Activate
                  </Button>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* ── EDIT MODAL ── */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Merchant Profile"
        size="lg"
      >
        {selectedMerchant && (
          <form onSubmit={handleEditSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Business Name" type="text" required
                value={editForm.businessName}
                onChange={(e) => setEditForm((p) => ({ ...p, businessName: e.target.value }))} />
              <Input label="Business Email" type="email" required
                value={editForm.businessEmail}
                onChange={(e) => setEditForm((p) => ({ ...p, businessEmail: e.target.value }))} />
              <Input label="Business Phone" type="tel" required
                value={editForm.businessPhone}
                onChange={(e) => setEditForm((p) => ({ ...p, businessPhone: e.target.value }))} />
              <Input label="PAN Number" type="text" required
                value={editForm.panNumber}
                onChange={(e) => setEditForm((p) => ({ ...p, panNumber: e.target.value }))} />
              <Input label="Website" type="url"
                value={editForm.website}
                onChange={(e) => setEditForm((p) => ({ ...p, website: e.target.value }))} />
              <Input label="Business Address" type="text"
                value={editForm.businessAddress}
                onChange={(e) => setEditForm((p) => ({ ...p, businessAddress: e.target.value }))} />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border select-none">
              <Button variant="secondary" onClick={() => setEditModalOpen(false)}
                disabled={editLoading} className="py-2">
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={editLoading} className="py-2">
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* ── DELETE CONFIRM MODAL ── */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Merchant"
        size="sm"
      >
        {selectedMerchant && (
          <div className="space-y-4 select-none">
            <div className="flex items-start gap-2.5 p-3.5 bg-danger/10 border border-danger/25 rounded-xl text-danger font-semibold text-xs">
              <AlertTriangle className="shrink-0 mt-0.5" size={16} />
              <div>
                <p>This action is permanent and cannot be undone.</p>
                <p className="text-text-secondary font-medium mt-0.5">
                  All associated data including payments, wallets, and API credentials will be removed.
                </p>
              </div>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Delete <strong className="text-text-primary">{selectedMerchant.businessName}</strong>?
            </p>
            <div className="flex justify-end gap-3 pt-3 border-t border-border">
              <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}
                disabled={deleteLoading} className="py-1.5">
                Cancel
              </Button>
              <Button onClick={handleDeleteConfirm} loading={deleteLoading}
                className="bg-danger hover:bg-danger-dark text-white border-0 shadow-sm py-1.5">
                Delete Permanently
              </Button>
            </div>
          </div>
        )}
      </Modal>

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
                  This action updates merchant account state and triggers system notifications.
                </p>
              </div>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Change <strong className="text-text-primary">{selectedMerchant.businessName}</strong> to{' '}
              <span className="font-bold text-text-primary">
                {actionType === 'ACTIVATE' ? 'ACTIVE' :
                 actionType === 'REJECT' ? 'REJECTED' : 'SUSPENDED'}
              </span>?
            </p>
            <div className="flex justify-end gap-3 pt-3 border-t border-border">
              <Button variant="secondary" onClick={() => setConfirmOpen(false)}
                disabled={actionLoading} className="py-1.5">
                Cancel
              </Button>
              <Button onClick={handleConfirmAction} loading={actionLoading}
                className={`border-0 shadow-sm py-1.5 ${
                  actionType === 'ACTIVATE'
                    ? 'bg-accent hover:bg-accent-dark text-white'
                    : 'bg-danger hover:bg-danger-dark text-white'
                }`}>
                Confirm
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}