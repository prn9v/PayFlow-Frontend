'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Table from '@/components/ui/Table';
import DateRangePicker from '@/components/ui/DateRangePicker';
import { SkeletonTable } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency, formatDateTime, formatDate } from '@/lib/mockData';
import api from '@/lib/axios';
import {
  Eye,
  Search,
  AlertCircle,
  RefreshCw,
  XCircle,
  Ban,
  Plus,
  Loader2,
} from 'lucide-react';

// ── Helpers ───────────────────────────────────────────────────────────────────

function generateMerchantOrderId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const random = Array.from({ length: 8 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
  return `ORD-${Date.now()}-${random}`;
}

const PAYMENT_METHODS = ['CARD', 'UPI', 'NET_BANKING', 'WALLET'];

const EMPTY_CREATE_FORM = {
  publicKey: '',
  secretKey: '',
  merchantOrderId: '',
  amount: '',
  currency: 'INR',
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  description: '',
  paymentMethod: 'CARD',
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function PaymentsPage() {
  const toast = useToast();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Detail modal (fetched from API)
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);

  // Refund modal
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [refundSubmitting, setRefundSubmitting] = useState(false);

  // Create Payment modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE_FORM);
  const [createSubmitting, setCreateSubmitting] = useState(false);

  // ── Data Fetching ─────────────────────────────────────────────────────────

  const fetchPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/api/payments/merchant');
      setPayments(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load payments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  // ── Open Detail Modal (fetches fresh from API) ────────────────────────────

  const handleOpenDetails = async (row) => {
    setSelectedPayment(null);
    setDetailModalOpen(true);
    setDetailLoading(true);
    try {
      const res = await api.get(`/api/payments/${row.paymentId}`);
      setSelectedPayment(res.data);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load payment details.');
      setDetailModalOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  // ── Cancel Payment ────────────────────────────────────────────────────────

  const handleCancelPayment = async (paymentId) => {
    try {
      const res = await api.patch(`/api/payments/${paymentId}/cancel`);
      const updatedPayment = res.data;
      setPayments((prev) =>
        prev.map((p) =>
          p.paymentId === paymentId
            ? { ...p, status: 'CANCELLED', ...updatedPayment }
            : p
        )
      );
      if (selectedPayment?.paymentId === paymentId) {
        setSelectedPayment((prev) => ({ ...prev, status: 'CANCELLED' }));
      }
      toast.success('Payment order cancelled successfully.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to cancel payment.');
    }
  };

  // ── Refund ────────────────────────────────────────────────────────────────

  const handleOpenRefund = (payment) => {
    setSelectedPayment(payment);
    setRefundAmount(payment.amount.toString());
    setRefundReason('');
    setRefundModalOpen(true);
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    if (!refundAmount || isNaN(refundAmount) || parseFloat(refundAmount) <= 0) {
      toast.error('Please enter a valid refund amount.');
      return;
    }
    if (parseFloat(refundAmount) > selectedPayment.amount) {
      toast.error('Refund amount cannot exceed original payment amount.');
      return;
    }
    if (!refundReason.trim()) {
      toast.error('Please enter a refund reason.');
      return;
    }

    setRefundSubmitting(true);
    try {
      await api.post(`/api/payments/${selectedPayment.paymentId}/refund`, {
        amount: parseFloat(refundAmount),
        reason: refundReason.trim(),
      });
      setPayments((prev) =>
        prev.map((p) =>
          p.paymentId === selectedPayment.paymentId
            ? { ...p, status: 'REFUNDED' }
            : p
        )
      );
      if (selectedPayment) {
        setSelectedPayment((prev) => ({ ...prev, status: 'REFUNDED' }));
      }
      toast.success(
        `Refund of ${formatCurrency(parseFloat(refundAmount))} initiated successfully.`
      );
      setRefundModalOpen(false);
      setDetailModalOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to process refund.');
    } finally {
      setRefundSubmitting(false);
    }
  };

  // ── Create Payment ────────────────────────────────────────────────────────

  const handleOpenCreate = () => {
    setCreateForm({
      ...EMPTY_CREATE_FORM,
      merchantOrderId: generateMerchantOrderId(),
    });
    setCreateModalOpen(true);
  };

  const handleCreateChange = (field) => (e) => {
    setCreateForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();

    if (!createForm.publicKey.trim() || !createForm.secretKey.trim()) {
      toast.error('Public Key and Secret Key are required.');
      return;
    }
    const amt = parseFloat(createForm.amount);
    if (!createForm.amount || isNaN(amt) || amt <= 0) {
      toast.error('Please enter a valid payment amount.');
      return;
    }
    if (!createForm.customerName.trim()) {
      toast.error('Customer name is required.');
      return;
    }
    if (!createForm.customerEmail.trim()) {
      toast.error('Customer email is required.');
      return;
    }
    if (!createForm.customerPhone.trim()) {
      toast.error('Customer phone is required.');
      return;
    }

    setCreateSubmitting(true);
    try {
      await api.post('/api/payments', {
        publicKey: createForm.publicKey.trim(),
        secretKey: createForm.secretKey.trim(),
        merchantOrderId: createForm.merchantOrderId,
        amount: amt,
        currency: createForm.currency || 'INR',
        customerName: createForm.customerName.trim(),
        customerEmail: createForm.customerEmail.trim(),
        customerPhone: createForm.customerPhone.trim(),
        description: createForm.description.trim(),
        paymentMethod: createForm.paymentMethod,
      });

      toast.success('Payment created successfully.');
      setCreateModalOpen(false);
      fetchPayments(); // refresh list
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create payment.');
    } finally {
      setCreateSubmitting(false);
    }
  };

  // ── Filtering & Pagination ────────────────────────────────────────────────

  const filteredPayments = payments.filter((p) => {
    const matchesSearch =
      p.paymentReference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.customerEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.customerName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;

    let matchesDate = true;
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      matchesDate = matchesDate && new Date(p.createdAt) >= start;
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      matchesDate = matchesDate && new Date(p.createdAt) <= end;
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const totalPages = Math.max(Math.ceil(filteredPayments.length / itemsPerPage), 1);
  const paginatedPayments = filteredPayments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, startDate, endDate]);

  // ── Table Columns ─────────────────────────────────────────────────────────

  const tableColumns = [
    {
      key: 'paymentReference',
      label: 'Reference',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-text-secondary select-all">
          {row.paymentReference}
        </span>
      ),
    },
    {
      key: 'customerName',
      label: 'Customer',
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-semibold text-text-primary text-xs">{row.customerName}</span>
          <span className="text-[10px] text-text-secondary">{row.customerEmail}</span>
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (row) => (
        <span className="font-bold text-xs text-text-primary">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status.toLowerCase()}>{row.status}</Badge>
      ),
    },
    {
      key: 'paymentMethod',
      label: 'Method',
      render: (row) => (
        <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          {row.paymentMethod || '—'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (row) => (
        <span className="text-xs text-text-secondary">{formatDate(row.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2 select-none">
          <button
            onClick={() => handleOpenDetails(row)}
            className="p-1.5 rounded-lg border border-border bg-bg-card hover:bg-bg-input text-text-secondary hover:text-text-primary transition-all duration-150 focus:outline-none"
            title="View Details"
          >
            <Eye size={14} />
          </button>
          {row.status === 'SUCCESS' && (
            <button
              onClick={() => handleOpenRefund(row)}
              className="text-xs font-bold text-primary hover:text-primary-dark hover:underline transition-colors px-2 py-1 cursor-pointer"
            >
              Refund
            </button>
          )}
          {row.status === 'PENDING' && (
            <button
              onClick={() => handleCancelPayment(row.paymentId)}
              className="text-xs font-bold text-danger hover:text-danger-dark hover:underline transition-colors px-2 py-1 cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      ),
    },
  ];

  // ── Error State ───────────────────────────────────────────────────────────

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="p-4 bg-danger/10 text-danger rounded-full">
          <AlertCircle size={32} />
        </div>
        <p className="text-sm font-semibold text-danger">{error}</p>
        <Button variant="secondary" onClick={fetchPayments}>
          Try Again
        </Button>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── FILTER + ACTION HEADER ── */}
      <Card className="p-5 border-border/80 shadow-sm flex flex-col md:flex-row flex-wrap gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search reference, customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-border bg-bg-input text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all duration-150"
          />
        </div>

        {/* Filters + Create */}
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-end">
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            className="w-full sm:w-auto"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 text-xs font-semibold rounded-xl border border-border bg-bg-card text-text-primary focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary cursor-pointer transition-all duration-150 w-full sm:w-auto"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="PENDING">PENDING</option>
            <option value="FAILED">FAILED</option>
            <option value="CANCELLED">CANCELLED</option>
            <option value="REFUNDED">REFUNDED</option>
          </select>

          <Button
            variant="primary"
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 py-2 px-4 shrink-0"
          >
            <Plus size={14} />
            <span className="text-xs font-bold">Create Payment</span>
          </Button>
        </div>
      </Card>

      {/* ── TABLE ── */}
      {loading ? (
        <SkeletonTable rows={10} cols={7} />
      ) : (
        <Table
          columns={tableColumns}
          data={paginatedPayments}
          loading={loading}
          emptyMessage="No matching payments found for current filter criteria."
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}

      {/* ── DETAIL MODAL (fetched per click) ── */}
      <Modal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title="Payment Details"
        size="lg"
      >
        {detailLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-text-secondary">
            <Loader2 size={28} className="animate-spin text-primary" />
            <p className="text-xs font-semibold">Loading payment details…</p>
          </div>
        ) : selectedPayment ? (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between p-4.5 bg-bg-input/40 rounded-xl border border-border/50">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                  Payment Amount
                </span>
                <div className="text-2xl font-black text-text-primary">
                  {formatCurrency(selectedPayment.amount)}
                </div>
              </div>
              <Badge variant={selectedPayment.status.toLowerCase()}>
                {selectedPayment.status}
              </Badge>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-xs">
              <div className="space-y-1">
                <span className="font-bold text-text-secondary uppercase tracking-wider block text-[10px]">
                  Reference ID
                </span>
                <span className="font-mono text-text-primary font-medium select-all">
                  {selectedPayment.paymentReference}
                </span>
              </div>
              <div className="space-y-1">
                <span className="font-bold text-text-secondary uppercase tracking-wider block text-[10px]">
                  Order ID
                </span>
                <span className="font-mono text-text-primary font-medium select-all">
                  {selectedPayment.merchantOrderId || '—'}
                </span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3 sm:border-t-0 sm:pt-0">
                <span className="font-bold text-text-secondary uppercase tracking-wider block text-[10px]">
                  Customer Name
                </span>
                <span className="text-text-primary font-semibold">
                  {selectedPayment.customerName}
                </span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3 sm:border-t-0 sm:pt-0">
                <span className="font-bold text-text-secondary uppercase tracking-wider block text-[10px]">
                  Customer Email
                </span>
                <span className="text-text-primary font-semibold select-all">
                  {selectedPayment.customerEmail}
                </span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="font-bold text-text-secondary uppercase tracking-wider block text-[10px]">
                  Customer Phone
                </span>
                <span className="text-text-primary font-semibold">
                  {selectedPayment.customerPhone || '—'}
                </span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="font-bold text-text-secondary uppercase tracking-wider block text-[10px]">
                  Payment Method
                </span>
                <span className="text-text-primary font-bold uppercase">
                  {selectedPayment.paymentMethod || '—'}
                </span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="font-bold text-text-secondary uppercase tracking-wider block text-[10px]">
                  Currency
                </span>
                <span className="text-text-primary font-semibold">
                  {selectedPayment.currency || '—'}
                </span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="font-bold text-text-secondary uppercase tracking-wider block text-[10px]">
                  Merchant ID
                </span>
                <span className="font-mono text-text-primary font-medium">
                  {selectedPayment.merchantId}
                </span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="font-bold text-text-secondary uppercase tracking-wider block text-[10px]">
                  Description
                </span>
                <span className="text-text-primary font-medium">
                  {selectedPayment.description || 'No description provided.'}
                </span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="font-bold text-text-secondary uppercase tracking-wider block text-[10px]">
                  Created
                </span>
                <span className="text-text-secondary font-medium">
                  {formatDateTime(selectedPayment.createdAt)}
                </span>
              </div>
              <div className="space-y-1 border-t border-border/50 pt-3 sm:col-span-2">
                <span className="font-bold text-text-secondary uppercase tracking-wider block text-[10px]">
                  Last Updated
                </span>
                <span className="text-text-secondary font-medium">
                  {formatDateTime(selectedPayment.updatedAt)}
                </span>
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-border select-none">
              <Button
                variant="secondary"
                onClick={() => setDetailModalOpen(false)}
                className="py-2"
              >
                Close
              </Button>
              {selectedPayment.status === 'SUCCESS' && (
                <Button
                  variant="primary"
                  onClick={() => handleOpenRefund(selectedPayment)}
                  className="py-2 flex items-center gap-1.5"
                >
                  <RefreshCw size={14} />
                  <span>Initiate Refund</span>
                </Button>
              )}
              {selectedPayment.status === 'PENDING' && (
                <Button
                  variant="danger"
                  onClick={() => handleCancelPayment(selectedPayment.paymentId)}
                  className="py-2 flex items-center gap-1.5"
                >
                  <Ban size={14} />
                  <span>Cancel Order</span>
                </Button>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* ── REFUND MODAL ── */}
      <Modal
        isOpen={refundModalOpen}
        onClose={() => setRefundModalOpen(false)}
        title="Initiate Payment Refund"
        size="md"
      >
        {selectedPayment && (
          <form onSubmit={handleRefundSubmit} className="space-y-5">
            <div className="flex items-start gap-3 p-4 bg-danger/10 border border-danger/20 rounded-xl text-danger text-xs leading-relaxed font-semibold">
              <AlertCircle className="shrink-0 mt-0.5" size={16} />
              <div>
                <p>Warning: This refund cannot be undone.</p>
                <p className="text-text-secondary font-medium mt-0.5">
                  Refunds are sent back to the customer's original payment method
                  and take 5–7 business days to process.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                  Reference
                </span>
                <span className="font-mono text-text-primary font-bold">
                  {selectedPayment.paymentReference}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                  Max Refundable
                </span>
                <span className="text-text-primary font-bold">
                  {formatCurrency(selectedPayment.amount)}
                </span>
              </div>
            </div>

            <Input
              label="Refund Amount (INR)"
              type="number"
              required
              min="0.01"
              max={selectedPayment.amount.toString()}
              step="0.01"
              placeholder="Enter amount to refund"
              value={refundAmount}
              onChange={(e) => setRefundAmount(e.target.value)}
            />

            <Input
              label="Reason for Refund"
              type="textarea"
              required
              placeholder="e.g. Customer cancelled order, duplicate payment, etc."
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
            />

            <div className="flex justify-end gap-3 pt-3 border-t border-border select-none">
              <Button
                variant="secondary"
                onClick={() => setRefundModalOpen(false)}
                disabled={refundSubmitting}
                className="py-2"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={refundSubmitting}
                className="bg-danger hover:bg-danger-dark shadow-md py-2 flex items-center gap-1.5 border-0"
              >
                <XCircle size={14} />
                <span>Confirm Refund</span>
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* ── CREATE PAYMENT MODAL ── */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Payment"
        size="lg"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-5">

          {/* Credentials section */}
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">
              Merchant Credentials
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Public Key"
                type="text"
                required
                placeholder="pk_live_..."
                value={createForm.publicKey}
                onChange={handleCreateChange('publicKey')}
              />
              <Input
                label="Secret Key"
                type="password"
                required
                placeholder="sk_live_..."
                value={createForm.secretKey}
                onChange={handleCreateChange('secretKey')}
              />
            </div>
          </div>

          {/* Order section */}
          <div className="space-y-1.5 pt-1 border-t border-border/50">
            <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider pt-2">
              Order Details
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Merchant Order ID — auto-generated, shown as read-only + regenerate */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                  Merchant Order ID
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={createForm.merchantOrderId}
                    className="flex-1 px-3 py-2 text-xs font-mono rounded-xl border border-border bg-bg-input/50 text-text-secondary focus:outline-none cursor-default select-all"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setCreateForm((prev) => ({
                        ...prev,
                        merchantOrderId: generateMerchantOrderId(),
                      }))
                    }
                    className="p-2 rounded-xl border border-border bg-bg-card hover:bg-bg-input text-text-secondary hover:text-text-primary transition-all"
                    title="Regenerate Order ID"
                  >
                    <RefreshCw size={13} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Amount"
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  placeholder="500"
                  value={createForm.amount}
                  onChange={handleCreateChange('amount')}
                />
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                    Currency
                  </label>
                  <select
                    value={createForm.currency}
                    onChange={handleCreateChange('currency')}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-border bg-bg-card text-text-primary focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary cursor-pointer transition-all"
                  >
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                  Payment Method
                </label>
                <select
                  value={createForm.paymentMethod}
                  onChange={handleCreateChange('paymentMethod')}
                  className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-border bg-bg-card text-text-primary focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary cursor-pointer transition-all"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Description"
                type="text"
                placeholder="Order description (optional)"
                value={createForm.description}
                onChange={handleCreateChange('description')}
              />
            </div>
          </div>

          {/* Customer section */}
          <div className="space-y-1.5 pt-1 border-t border-border/50">
            <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider pt-2">
              Customer Information
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Customer Name"
                type="text"
                required
                placeholder="John Doe"
                value={createForm.customerName}
                onChange={handleCreateChange('customerName')}
              />
              <Input
                label="Customer Email"
                type="email"
                required
                placeholder="john@example.com"
                value={createForm.customerEmail}
                onChange={handleCreateChange('customerEmail')}
              />
              <Input
                label="Customer Phone"
                type="tel"
                required
                placeholder="9876543210"
                value={createForm.customerPhone}
                onChange={handleCreateChange('customerPhone')}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border select-none">
            <Button
              variant="secondary"
              onClick={() => setCreateModalOpen(false)}
              disabled={createSubmitting}
              className="py-2"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={createSubmitting}
              className="py-2 flex items-center gap-1.5 shadow-md"
            >
              <Plus size={14} />
              <span>Create Payment</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}