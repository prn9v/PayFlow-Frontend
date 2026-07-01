'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Table from '@/components/ui/Table';
import { SkeletonTable, SkeletonCard } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/mockData';
import api from '@/lib/axios';
import {
  Landmark,
  ArrowUpRight,
  ArrowDownRight,
  Wallet as WalletIcon,
  HelpCircle,
  AlertCircle,
  RefreshCw,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';

export default function WalletPage() {
  const toast = useToast();

  // ── State ──────────────────────────────────────────────────────────────────
  const [wallet,           setWallet]           = useState(null);
  const [walletUnavailable, setWalletUnavailable] = useState(false);
  const [transactions,     setTransactions]     = useState([]);
  const [loading,          setLoading]          = useState(true);
  const [error,            setError]            = useState(null);

  // Settlement modal
  const [modalOpen,         setModalOpen]         = useState(false);
  const [settlementAmount,  setSettlementAmount]  = useState('');
  const [submitting,        setSubmitting]        = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchWalletData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch wallet — 404 means no wallet yet (not an error)
      let walletData = null;
      try {
        const walletRes = await api.get('/api/wallets/me');
        walletData = walletRes.data;
        setWalletUnavailable(false);
      } catch (walletErr) {
        if (walletErr?.response?.status === 404) {
          setWallet(null);
          setTransactions([]);
          setWalletUnavailable(true);
          setLoading(false);
          return;
        }
        throw walletErr;
      }

      // Fetch transactions only if wallet exists
      let txData = [];
      try {
        const txRes = await api.get('/api/wallets/transactions');
        txData = Array.isArray(txRes.data) ? txRes.data : [];
      } catch {
        // Non-fatal — show wallet without transactions
      }

      setWallet(walletData);
      setTransactions(txData);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load wallet data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWalletData(); }, []);

  // ── Derived stats ──────────────────────────────────────────────────────────
  const totalCredits = transactions
    .filter((t) => t.transactionType === 'CREDIT')
    .reduce((sum, t) => sum + (t.amount ?? 0), 0);

  const totalDebits = transactions
    .filter((t) => t.transactionType === 'DEBIT')
    .reduce((sum, t) => sum + (t.amount ?? 0), 0);

  // ── Settlement handler ─────────────────────────────────────────────────────
  const handleOpenModal = () => {
    setSettlementAmount(wallet?.availableBalance?.toString() ?? '');
    setModalOpen(true);
  };

  const handleSettlementSubmit = async (e) => {
    e.preventDefault();
    const amt = parseFloat(settlementAmount);
    if (isNaN(amt) || amt <= 0) {
      toast.error('Please enter a valid settlement amount.');
      return;
    }
    if (amt > (wallet?.availableBalance ?? 0)) {
      toast.error('Settlement amount cannot exceed your available balance.');
      return;
    }

    setSubmitting(true);
    try {
      // POST /api/wallets/settlements  body: { amount }
      await api.post('/api/wallets/settlements', { amount: amt });
      toast.success('Settlement requested successfully. Processing in 5–7 business days.');
      setModalOpen(false);
      fetchWalletData(); // refresh balance
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to request settlement.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Pagination ─────────────────────────────────────────────────────────────
  const totalPages = Math.max(Math.ceil(transactions.length / itemsPerPage), 1);
  const paginatedTx = transactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // ── Table columns ──────────────────────────────────────────────────────────
  const tableColumns = [
    {
      key: 'createdAt',
      label: 'Date',
      render: (row) => (
        <span className="text-xs text-text-secondary select-none">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (row) => (
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-text-primary">
            {row.description || '—'}
          </span>
          {row.referenceId && (
            <span className="text-[10px] font-mono text-text-secondary select-all">
              {row.referenceId}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'referenceType',
      label: 'Ref Type',
      render: (row) => (
        <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary bg-bg-input px-2 py-0.5 rounded-full border border-border">
          {row.referenceType || '—'}
        </span>
      ),
    },
    {
      key: 'transactionType',
      label: 'Type',
      render: (row) => {
        const isCredit = row.transactionType === 'CREDIT';
        return (
          <span className={`inline-flex items-center gap-1 text-xs font-bold ${isCredit ? 'text-accent' : 'text-danger'}`}>
            {isCredit
              ? <ArrowUpRight   size={14} className="shrink-0" />
              : <ArrowDownRight size={14} className="shrink-0" />
            }
            <span>{isCredit ? 'Credit' : 'Debit'}</span>
          </span>
        );
      },
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (row) => {
        const isCredit = row.transactionType === 'CREDIT';
        return (
          <span className={`text-xs font-black ${isCredit ? 'text-accent' : 'text-danger'}`}>
            {isCredit ? '+' : '−'}{formatCurrency(row.amount)}
          </span>
        );
      },
    },
    {
      key: 'balanceAfter',
      label: 'Balance After',
      render: (row) => (
        <span className="text-xs font-bold text-text-secondary font-mono">
          {formatCurrency(row.balanceAfter)}
        </span>
      ),
    },
  ];

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <SkeletonTable rows={8} cols={6} />
      </div>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="p-4 bg-danger/10 text-danger rounded-full">
          <AlertCircle size={32} />
        </div>
        <p className="text-sm font-semibold text-danger">{error}</p>
        <Button variant="secondary" onClick={fetchWalletData}>Try Again</Button>
      </div>
    );
  }

  // ── Wallet unavailable ─────────────────────────────────────────────────────
  if (walletUnavailable) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Card className="p-12 border-border/80 shadow-sm flex flex-col items-center justify-center text-center gap-4">
          <div className="p-4 bg-primary/10 text-primary rounded-full">
            <WalletIcon size={32} />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-text-primary">Wallet Not Available</h2>
            <p className="text-xs text-text-secondary font-medium leading-relaxed max-w-xs">
              Your merchant wallet will be created automatically once your first payment
              is successfully processed.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  // ── Main render ────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── BALANCE CARDS ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 select-none">

        {/* Available Balance */}
        <Card className="p-6 relative overflow-hidden border-border/80 shadow-sm flex flex-col justify-between min-h-[140px]">
          <div className="absolute top-0 left-0 right-0 h-1 bg-accent" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                Available Balance
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/25">
                {wallet.currency || 'INR'}
              </span>
            </div>
            <div className="text-3xl font-black text-text-primary">
              {formatCurrency(wallet.availableBalance)}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-text-secondary font-medium">
              {wallet.active ? 'Ready to settle' : 'Wallet inactive'}
            </p>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${
              wallet.active
                ? 'bg-accent/10 text-accent border-accent/20'
                : 'bg-danger/10 text-danger border-danger/20'
            }`}>
              {wallet.active ? 'ACTIVE' : 'INACTIVE'}
            </span>
          </div>
        </Card>

        {/* Pending Balance */}
        <Card className="p-6 relative overflow-hidden border-border/80 shadow-sm flex flex-col justify-between min-h-[140px]">
          <div className="absolute top-0 left-0 right-0 h-1 bg-warning" />
          <div className="space-y-1">
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider block">
              Pending Balance
            </span>
            <div className="text-3xl font-black text-text-primary">
              {formatCurrency(wallet.pendingBalance)}
            </div>
          </div>
          <p className="text-[10px] text-text-secondary font-medium">
            Escrow funds clearing soon.
          </p>
        </Card>

        {/* Request Settlement */}
        <Card className="p-6 relative overflow-hidden border-border/80 bg-primary/5 hover:bg-primary/10 border-primary/20 hover:border-primary/35 shadow-sm flex flex-col justify-between min-h-[140px] transition-all group">
          <div className="space-y-1 text-left">
            <span className="text-xs font-bold text-primary uppercase tracking-wider block">
              Bank Transfer
            </span>
            <h3 className="text-sm font-black text-text-primary leading-snug">
              Payout funds to your registered bank account.
            </h3>
          </div>
          <Button
            variant="primary"
            onClick={handleOpenModal}
            disabled={!wallet.active || (wallet.availableBalance ?? 0) <= 0}
            className="w-full shadow-md py-2.5 flex items-center justify-center gap-2 group-hover:scale-[1.02] transition-transform"
          >
            <Landmark size={16} />
            <span>Request Settlement</span>
          </Button>
        </Card>
      </div>

      {/* ── MINI STATS ── */}
      {transactions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 select-none">
          <Card className="p-4 border-border/80 shadow-sm flex items-center gap-3">
            <div className="p-2.5 bg-accent/10 text-accent rounded-xl">
              <TrendingUp size={16} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                Total Credits
              </span>
              <span className="text-sm font-black text-accent">
                +{formatCurrency(totalCredits)}
              </span>
            </div>
          </Card>
          <Card className="p-4 border-border/80 shadow-sm flex items-center gap-3">
            <div className="p-2.5 bg-danger/10 text-danger rounded-xl">
              <TrendingDown size={16} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                Total Debits
              </span>
              <span className="text-sm font-black text-danger">
                −{formatCurrency(totalDebits)}
              </span>
            </div>
          </Card>
          <Card className="p-4 border-border/80 shadow-sm flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
              <RefreshCw size={16} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                Transactions
              </span>
              <span className="text-sm font-black text-text-primary">
                {transactions.length} records
              </span>
            </div>
          </Card>
        </div>
      )}

      {/* ── TRANSACTIONS TABLE ── */}
      <Card className="border-border/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-border/50 flex items-center justify-between select-none">
          <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">
            Transaction Records
          </h3>
          {transactions.length > 0 && (
            <span className="text-[10px] font-bold text-text-secondary bg-bg-input px-2 py-0.5 rounded-full border border-border">
              {transactions.length} total
            </span>
          )}
        </div>

        <div className="p-5">
          <Table
            columns={tableColumns}
            data={paginatedTx}
            loading={false}
            emptyMessage="No transactions found yet. Complete a payment to see records here."
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </Card>

      {/* ── SETTLEMENT MODAL ── */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Request Wallet Settlement"
        size="md"
      >
        <form onSubmit={handleSettlementSubmit} className="space-y-5">
          <div className="flex items-start gap-3 p-4 bg-primary/10 border border-primary/20 rounded-xl text-primary text-xs leading-relaxed font-semibold">
            <HelpCircle className="shrink-0 mt-0.5" size={16} />
            <div>
              <p>Settlement Request Terms</p>
              <p className="text-text-secondary font-medium mt-0.5">
                Funds will be debited from your PayFlow balance and credited to your
                registered bank account. Processing takes 5–7 business days.
              </p>
            </div>
          </div>

          {/* Balance info */}
          <div className="p-4 bg-bg-input/40 border border-border/50 rounded-xl text-xs space-y-1 select-none">
            <span className="font-semibold text-text-secondary block">
              Available for settlement:
            </span>
            <div className="text-xl font-black text-text-primary">
              {formatCurrency(wallet?.availableBalance ?? 0)}
            </div>
          </div>

          <Input
            label="Settlement Amount (INR)"
            type="number"
            required
            min="1"
            max={(wallet?.availableBalance ?? 0).toString()}
            step="0.01"
            placeholder="Enter settlement amount"
            value={settlementAmount}
            onChange={(e) => setSettlementAmount(e.target.value)}
          />

          <div className="flex justify-end gap-3 pt-3 border-t border-border select-none">
            <Button
              variant="secondary"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
              className="py-2"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              className="py-2"
            >
              Request Payout
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}