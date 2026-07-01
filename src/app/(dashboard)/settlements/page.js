'use client';

import { useEffect, useMemo, useState } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Table from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import { SkeletonTable } from '@/components/ui/Skeleton';
import api from '@/lib/axios';
import { formatCurrency, formatDate } from '@/lib/mockData';
import { AlertCircle, Landmark } from 'lucide-react';

export default function SettlementsPage() {
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState('');

  const [amount, setAmount] = useState('');

  const [statusFilter, setStatusFilter] = useState('ALL');

  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  const fetchSettlements = async () => {
    try {
      setLoading(true);
      setError('');

      const { data } = await api.get('/api/wallets/settlements');

      setSettlements(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'Unable to load settlement history.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettlements();
  }, []);

  const requestSettlement = async () => {
    if (!amount || Number(amount) <= 0) {
      alert('Please enter a valid settlement amount.');
      return;
    }

    try {
      setRequesting(true);

      await api.post('/api/wallets/settlements', {
        amount: Number(amount),
      });

      setAmount('');

      await fetchSettlements();

      alert('Settlement request submitted successfully.');
    } catch (err) {
      alert(
        err?.response?.data?.message ||
          'Failed to request settlement.'
      );
    } finally {
      setRequesting(false);
    }
  };

  const filteredSettlements = useMemo(() => {
    if (statusFilter === 'ALL') return settlements;

    return settlements.filter(
      (item) => item.status === statusFilter
    );
  }, [settlements, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSettlements.length / itemsPerPage)
  );

  const paginatedSettlements = filteredSettlements.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter]);

  const totalCompleted = settlements
    .filter((s) => s.status === 'COMPLETED')
    .reduce((sum, s) => sum + s.amount, 0);

  const totalPending = settlements
    .filter((s) => s.status === 'PENDING')
    .reduce((sum, s) => sum + s.amount, 0);

  const columns = [
    {
      key: 'settlementId',
      label: 'Settlement ID',
      render: (row) => (
        <span className="font-mono text-xs font-semibold">
          #{row.settlementId}
        </span>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (row) => (
        <span className="font-bold">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const variants = {
          COMPLETED: 'success',
          FAILED: 'failed',
          PENDING: 'pending',
        };

        return (
          <Badge variant={variants[row.status] || 'pending'}>
            {row.status}
          </Badge>
        );
      },
    },
    {
      key: 'bankReference',
      label: 'Bank Reference',
      render: (row) => (
        <span className="font-mono text-xs">
          {row.bankReference || '—'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Requested On',
      render: (row) => (
        <span>{formatDate(row.createdAt)}</span>
      ),
    },
  ];

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="p-4 rounded-full bg-danger/10 text-danger">
          <AlertCircle size={32} />
        </div>

        <p className="text-sm font-semibold">{error}</p>

        <Button onClick={fetchSettlements}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Summary */}

      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <Card className="p-5">
            <p className="text-xs font-bold uppercase text-text-secondary mb-2">
              Completed Settlements
            </p>

            <h2 className="text-2xl font-black">
              {formatCurrency(totalCompleted)}
            </h2>
          </Card>

          <Card className="p-5">
            <p className="text-xs font-bold uppercase text-text-secondary mb-2">
              Pending Settlements
            </p>

            <h2 className="text-2xl font-black text-warning">
              {formatCurrency(totalPending)}
            </h2>
          </Card>

          <Card className="p-5">
            <p className="text-xs font-bold uppercase text-text-secondary mb-2">
              Total Requests
            </p>

            <h2 className="text-2xl font-black">
              {settlements.length}
            </h2>
          </Card>

        </div>
      )}

      {/* Settlement Request */}

      <Card className="p-5">

        <h3 className="text-sm font-bold mb-4">
          Request Settlement
        </h3>

        <div className="flex flex-col md:flex-row gap-4">

          <input
            type="number"
            min="1"
            placeholder="Enter Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="flex-1 px-4 py-2 rounded-xl border border-border bg-bg-card focus:outline-none"
          />

          <Button
            onClick={requestSettlement}
            disabled={requesting}
          >
            {requesting
              ? 'Requesting...'
              : 'Request Settlement'}
          </Button>

        </div>

      </Card>

      {/* Filter */}

      <Card className="p-5 flex items-center gap-4">

        <span className="text-xs font-bold uppercase text-text-secondary">
          Status
        </span>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value)
          }
          className="px-4 py-2 rounded-xl border border-border bg-bg-card"
        >
          <option value="ALL">All</option>
          <option value="PENDING">Pending</option>
          <option value="COMPLETED">Completed</option>
          <option value="FAILED">Failed</option>
        </select>

      </Card>

      {/* Table */}

      {loading ? (
        <SkeletonTable rows={5} cols={5} />
      ) : settlements.length === 0 ? (
        <Card className="p-12 flex justify-center">

          <div className="flex flex-col items-center">

            <div className="p-4 rounded-full bg-primary/10 text-primary mb-4">
              <Landmark size={32} />
            </div>

            <h3 className="font-bold text-lg">
              No settlements found
            </h3>

            <p className="text-xs text-text-secondary mt-2 text-center">
              Create your first settlement request to
              transfer wallet funds to your bank account.
            </p>

          </div>

        </Card>
      ) : (
        <Table
          columns={columns}
          data={paginatedSettlements}
          loading={loading}
          emptyMessage="No settlements available."
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}

    </div>
  );
}