'use client';

import { useState, useEffect, useCallback } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { SkeletonTable } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatDateTime } from '@/lib/mockData';
import api from '@/lib/axios';
import {
  Send,
  History,
  Search,
  MailOpen,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Filter,
} from 'lucide-react';

const PAGE_SIZE = 10;

const STATUS_VARIANT = {
  SENT: 'success',
  PENDING: 'pending',
  FAILED: 'failed',
};

export default function AdminNotificationsPage() {
  const toast = useToast();

  // ── Send Email form ────────────────────────────────────────────────────────
  const [sendForm, setSendForm] = useState({
    recipientEmail: '',
    subject: '',
    message: '',
  });
  const [sending, setSending] = useState(false);

  // ── Notifications list (paginated) ─────────────────────────────────────────
  const [notifications, setNotifications] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);

  // ── Filters ────────────────────────────────────────────────────────────────
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // ── Detail modal ───────────────────────────────────────────────────────────
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // ── Resend state ───────────────────────────────────────────────────────────
  const [resendingId, setResendingId] = useState(null);

  // ── Fetch paginated list ───────────────────────────────────────────────────
  const fetchNotifications = useCallback(async (page = 0) => {
    setListLoading(true);
    setListError(null);
    try {
      const params = {
        page,
        size: PAGE_SIZE,
        sortBy: 'createdAt',
        sortDir: 'desc',
      };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/api/notifications/admin/all', { params });
      const d = res.data;
      setNotifications(d.content ?? []);
      setTotalPages(d.totalPages ?? 1);
      setTotalElements(d.totalElements ?? 0);
      setCurrentPage(d.number ?? 0);
    } catch (err) {
      setListError(err?.response?.data?.message || 'Failed to load notifications.');
    } finally {
      setListLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchNotifications(0);
  }, [fetchNotifications]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // ── Open detail modal ──────────────────────────────────────────────────────
  const handleOpenDetail = async (row) => {
    setSelectedNotification(null);
    setDetailModalOpen(true);
    setDetailLoading(true);
    try {
      const res = await api.get(`/api/notifications/${row.id}`);
      setSelectedNotification(res.data);
    } catch {
      // Fallback to row data if individual fetch fails
      setSelectedNotification(row);
    } finally {
      setDetailLoading(false);
    }
  };

  // ── Resend failed notification ─────────────────────────────────────────────
  const handleResend = async (id) => {
    setResendingId(id);
    try {
      const res = await api.post(`/api/notifications/${id}/resend`);
      const updated = res.data;
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, ...updated } : n))
      );
      if (selectedNotification?.id === id) {
        setSelectedNotification((prev) => ({ ...prev, ...updated }));
      }
      toast.success('Notification resent successfully.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to resend notification.');
    } finally {
      setResendingId(null);
    }
  };

  // ── Send manual email ──────────────────────────────────────────────────────
  const handleSendEmail = async (e) => {
    e.preventDefault();
    const { recipientEmail, subject, message } = sendForm;

    if (!recipientEmail.trim() || !subject.trim() || !message.trim()) {
      toast.error('Please fill in all form fields.');
      return;
    }
    if (message.trim().length < 10) {
      toast.error('Message content must be at least 10 characters.');
      return;
    }

    setSending(true);
    try {
      await api.post('/api/notifications/send', {
        recipientEmail: recipientEmail.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });

      toast.success(`Email sent successfully to ${recipientEmail.trim()}`);
      setSendForm({ recipientEmail: '', subject: '', message: '' });

      // Refresh list so the new record appears
      fetchNotifications(0);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send notification email.');
    } finally {
      setSending(false);
    }
  };

  // ── Pagination helpers ─────────────────────────────────────────────────────
  const handlePageChange = (page) => {
    if (page < 0 || page >= totalPages) return;
    fetchNotifications(page);
  };

  const pageNumbers = () => {
    const pages = [];
    const start = Math.max(0, currentPage - 2);
    const end = Math.min(totalPages - 1, currentPage + 2);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── PAGE HEADER ── */}
      <div className="select-none">
        <h2 className="text-xl font-bold text-text-primary">Customer Notifications</h2>
        <p className="text-xs text-text-secondary mt-0.5 font-medium">
          Send direct notification emails to customer accounts and audit all dispatch records.
        </p>
      </div>

      {/* ── TOP ROW: Send form + Stats ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* Send Email Form */}
        <Card className="lg:col-span-1 p-6 border-border/80 shadow-sm space-y-5">
          <div className="flex items-center gap-2 select-none">
            <div className="p-2 bg-primary/10 text-primary rounded-lg">
              <Send size={16} />
            </div>
            <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">
              Send Email
            </h3>
          </div>

          <form onSubmit={handleSendEmail} className="space-y-4">
            <Input
              label="Recipient Email"
              type="email"
              required
              placeholder="customer@email.com"
              value={sendForm.recipientEmail}
              onChange={(e) => setSendForm((p) => ({ ...p, recipientEmail: e.target.value }))}
            />
            <Input
              label="Subject"
              type="text"
              required
              placeholder="e.g. Receipt for Order #123"
              value={sendForm.subject}
              onChange={(e) => setSendForm((p) => ({ ...p, subject: e.target.value }))}
            />
            <Input
              label="Message Body"
              type="textarea"
              required
              placeholder="Type message content here..."
              value={sendForm.message}
              onChange={(e) => setSendForm((p) => ({ ...p, message: e.target.value }))}
            />

            <Button
              type="submit"
              variant="primary"
              loading={sending}
              className="w-full shadow-md py-2.5 flex items-center justify-center gap-1.5 select-none"
            >
              <Send size={14} />
              <span>Send Email</span>
            </Button>
          </form>
        </Card>

        {/* Stats Cards */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-1 gap-4">
          <Card className="p-5 border-border/80 shadow-sm flex flex-col gap-1 select-none">
            <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Total Sent</span>
            <span className="text-2xl font-black text-text-primary">
              {listLoading ? '—' : totalElements}
            </span>
            <span className="text-[10px] text-text-secondary font-medium">All-time notifications</span>
          </Card>
          <Card className="p-5 border-border/80 shadow-sm flex flex-col gap-1 select-none">
            <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">This Page</span>
            <span className="text-2xl font-black text-accent">
              {listLoading ? '—' : notifications.filter((n) => n.status === 'SENT').length}
            </span>
            <span className="text-[10px] text-text-secondary font-medium">Successfully delivered</span>
          </Card>
          <Card className="p-5 border-border/80 shadow-sm flex flex-col gap-1 select-none">
            <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Failed</span>
            <span className="text-2xl font-black text-danger">
              {listLoading ? '—' : notifications.filter((n) => n.status === 'FAILED').length}
            </span>
            <span className="text-[10px] text-text-secondary font-medium">On current page</span>
          </Card>
        </div>
      </div>

      {/* ── HISTORY TABLE ── */}
      <Card className="border-border/80 shadow-sm overflow-hidden">

        {/* Table header + filters */}
        <div className="p-5 border-b border-border/50 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-2 select-none">
            <div className="p-2 bg-primary/10 text-primary rounded-lg">
              <History size={15} />
            </div>
            <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">
              Notification History
            </h3>
            {!listLoading && (
              <span className="text-[10px] font-bold text-text-secondary bg-bg-input px-2 py-0.5 rounded-full border border-border ml-1">
                {totalElements} total
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
            {/* Search */}
            <div className="relative w-full sm:max-w-xs">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary">
                <Search size={14} />
              </span>
              <input
                type="text"
                placeholder="Search email, subject, reference..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-border bg-bg-input text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all duration-150"
              />
            </div>

            {/* Status filter */}
            <div className="flex items-center gap-1.5">
              <Filter size={13} className="text-text-secondary shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs font-semibold rounded-xl border border-border bg-bg-card text-text-primary focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary cursor-pointer transition-all duration-150"
              >
                <option value="">All Statuses</option>
                <option value="SENT">SENT</option>
                <option value="PENDING">PENDING</option>
                <option value="FAILED">FAILED</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table body */}
        {listLoading ? (
          <div className="p-6">
            <SkeletonTable rows={8} cols={6} />
          </div>
        ) : listError ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-danger">
            <AlertCircle size={28} />
            <p className="text-xs font-semibold">{listError}</p>
            <Button variant="secondary" onClick={() => fetchNotifications(0)}>
              Try Again
            </Button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center gap-4 select-none">
            <div className="p-4 bg-primary/5 text-text-secondary rounded-full">
              <MailOpen size={28} />
            </div>
            <p className="text-xs text-text-secondary font-semibold">
              {searchInput || statusFilter
                ? 'No notifications match the current filters.'
                : 'No notifications have been sent yet.'}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto scrollbar-none">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-[10px] font-bold uppercase tracking-wider text-text-secondary bg-bg-input/30">
                    <th className="px-5 py-3.5">Recipient</th>
                    <th className="px-5 py-3.5">Subject</th>
                    <th className="px-5 py-3.5 text-center">Status</th>
                    <th className="px-5 py-3.5">Reference</th>
                    <th className="px-5 py-3.5 text-right">Sent At</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50 text-text-primary">
                  {notifications.map((n) => (
                    <tr key={n.id} className="hover:bg-bg-input/20 transition-colors">
                      <td className="px-5 py-3.5 text-text-secondary select-all">{n.recipientEmail}</td>
                      <td className="px-5 py-3.5 max-w-[200px]">
                        <span className="font-semibold text-text-primary truncate block" title={n.subject}>
                          {n.subject}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <Badge variant={STATUS_VARIANT[n.status] ?? 'pending'}>
                          {n.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        {n.referenceId ? (
                          <div className="flex flex-col">
                            <span className="font-mono text-text-secondary font-medium text-[10px] select-all">
                              {n.referenceId}
                            </span>
                            {n.referenceType && (
                              <span className="text-[9px] text-text-secondary/60 uppercase tracking-wider font-bold">
                                {n.referenceType}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-text-secondary">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right text-text-secondary">
                        {n.sentAt ? formatDate(n.sentAt) : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center gap-2 justify-end">
                          <button
                            onClick={() => handleOpenDetail(n)}
                            className="p-1.5 rounded-lg border border-border bg-bg-card hover:bg-bg-input text-text-secondary hover:text-text-primary transition-all focus:outline-none"
                            title="View Details"
                          >
                            <Eye size={13} />
                          </button>
                          {n.status === 'FAILED' && (
                            <button
                              onClick={() => handleResend(n.id)}
                              disabled={resendingId === n.id}
                              className="p-1.5 rounded-lg border border-warning/30 bg-warning/5 hover:bg-warning/10 text-warning transition-all focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed"
                              title="Resend Notification"
                            >
                              {resendingId === n.id
                                ? <Loader2 size={13} className="animate-spin" />
                                : <RefreshCw size={13} />
                              }
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-border select-none">
                <span className="text-[10px] text-text-secondary font-medium">
                  Page {currentPage + 1} of {totalPages} · {totalElements} notifications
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
          </>
        )}
      </Card>

      {/* ── DETAIL MODAL ── */}
      <Modal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title="Notification Details"
        size="md"
      >
        {detailLoading ? (
          <div className="flex flex-col items-center justify-center py-14 gap-3 text-text-secondary">
            <Loader2 size={26} className="animate-spin text-primary" />
            <p className="text-xs font-semibold">Loading notification…</p>
          </div>
        ) : selectedNotification ? (
          <div className="space-y-5">
            {/* Status banner */}
            <div className="flex items-center justify-between p-4 bg-bg-input/40 border border-border/50 rounded-xl">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                  Notification ID
                </span>
                <span className="font-mono text-text-primary font-bold text-sm">
                  #{selectedNotification.id}
                </span>
              </div>
              <Badge variant={STATUS_VARIANT[selectedNotification.status] ?? 'pending'}>
                {selectedNotification.status}
              </Badge>
            </div>

            {/* Fields */}
            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                  Recipient Email
                </span>
                <span className="text-text-primary font-semibold select-all">
                  {selectedNotification.recipientEmail}
                </span>
              </div>

              <div className="space-y-1 border-t border-border/50 pt-3">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                  Subject
                </span>
                <span className="text-text-primary font-semibold">
                  {selectedNotification.subject}
                </span>
              </div>

              {selectedNotification.referenceId && (
                <div className="grid grid-cols-2 gap-4 border-t border-border/50 pt-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                      Reference ID
                    </span>
                    <span className="font-mono text-text-secondary font-medium select-all break-all">
                      {selectedNotification.referenceId}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                      Reference Type
                    </span>
                    <span className="text-text-primary font-bold uppercase">
                      {selectedNotification.referenceType || '—'}
                    </span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 border-t border-border/50 pt-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                    Sent At
                  </span>
                  <span className="text-text-secondary font-medium">
                    {selectedNotification.sentAt
                      ? formatDateTime(selectedNotification.sentAt)
                      : '—'}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                    Created At
                  </span>
                  <span className="text-text-secondary font-medium">
                    {formatDateTime(selectedNotification.createdAt)}
                  </span>
                </div>
              </div>

              {selectedNotification.status === 'FAILED' && selectedNotification.failureReason && (
                <div className="space-y-1.5 border-t border-border/50 pt-3">
                  <span className="text-[10px] font-bold text-danger uppercase tracking-wider block">
                    Failure Reason
                  </span>
                  <div className="p-3 bg-danger/10 border border-danger/20 rounded-xl text-danger text-xs font-semibold leading-relaxed">
                    {selectedNotification.failureReason}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 pt-4 border-t border-border select-none">
              <Button variant="secondary" onClick={() => setDetailModalOpen(false)} className="py-1.5">
                Close
              </Button>
              {selectedNotification.status === 'FAILED' && (
                <Button
                  onClick={() => handleResend(selectedNotification.id)}
                  loading={resendingId === selectedNotification.id}
                  className="bg-warning hover:bg-warning-dark text-white border-0 shadow-sm py-1.5 flex items-center gap-1.5"
                >
                  <RefreshCw size={13} />
                  <span>Resend</span>
                </Button>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}