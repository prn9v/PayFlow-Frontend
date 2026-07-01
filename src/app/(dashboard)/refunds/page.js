"use client";

import { useState, useEffect } from "react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Table from "@/components/ui/Table";
import { SkeletonTable } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { formatCurrency, formatDate } from "@/lib/mockData";
import api from "@/lib/axios";
import { RefreshCcw, Plus, AlertCircle, AlertTriangle } from "lucide-react";

export default function RefundsPage() {
  const toast = useToast();

  const [refunds, setRefunds] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // New Refund Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState("");
  const [refundAmount, setRefundAmount] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [refundsRes, paymentsRes] = await Promise.all([
        api.get("/api/refunds/merchant"),
        api.get("/api/payments/merchant"),
      ]);
      setRefunds(Array.isArray(refundsRes.data) ? refundsRes.data : []);
      setPayments(Array.isArray(paymentsRes.data) ? paymentsRes.data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load refunds data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter payments eligible for refund (SUCCESS state and not already refunded)
  const eligiblePayments = payments.filter(
    (p) =>
      p.status === "SUCCESS" &&
      !refunds.some((r) => r.paymentId === p.paymentId),
  );

  const selectedPayment = payments.find(
    (p) => p.paymentId === selectedPaymentId,
  );

  // Sync refund amount when selected payment changes
  useEffect(() => {
    if (selectedPayment) {
      setRefundAmount(selectedPayment.amount.toString());
    } else {
      setRefundAmount("");
    }
  }, [selectedPaymentId, selectedPayment]);

  const handleOpenModal = () => {
    setSelectedPaymentId("");
    setRefundReason("");
    setModalOpen(true);
  };

  const handleCreateRefund = async (e) => {
    e.preventDefault();

    if (!selectedPaymentId) {
      toast.error("Please select a payment to refund.");
      return;
    }
    if (!refundAmount || isNaN(refundAmount) || parseFloat(refundAmount) <= 0) {
      toast.error("Please enter a valid refund amount.");
      return;
    }
    if (parseFloat(refundAmount) > selectedPayment.amount) {
      toast.error("Refund amount cannot exceed original payment amount.");
      return;
    }
    if (!refundReason.trim()) {
      toast.error("Please enter a reason for refund.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/api/payments/${selectedPaymentId}/refund`, {
        amount: parseFloat(refundAmount),
        reason: refundReason.trim(),
      });

      const newRefund = res.data;

      // Add to local state
      setRefunds((prev) => [newRefund, ...prev]);

      // Mark payment as REFUNDED
      setPayments((prev) =>
        prev.map((p) =>
          p.paymentId === selectedPaymentId ? { ...p, status: "REFUNDED" } : p,
        ),
      );

      toast.success(
        `Refund ${newRefund.refundReference || "created"} successfully.`,
      );
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create refund.");
    } finally {
      setSubmitting(false);
    }
  };

  // Define Table Columns
  const tableColumns = [
    {
      key: "refundReference",
      label: "Refund Ref",
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-text-secondary select-all">
          {row.refundReference}
        </span>
      ),
    },
    {
      key: "paymentReference",
      label: "Payment Ref",
      render: (row) => {
        const pRecord = payments.find((p) => p.paymentId === row.paymentId);
        return (
          <span className="font-mono text-xs text-text-secondary">
            {pRecord ? pRecord.paymentReference : row.paymentId || "Unknown"}
          </span>
        );
      },
    },
    {
      key: "amount",
      label: "Amount",
      render: (row) => (
        <span className="font-bold text-xs text-text-primary">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: "reason",
      label: "Reason",
      render: (row) => (
        <span
          className="text-xs text-text-secondary truncate max-w-[180px] block"
          title={row.reason}
        >
          {row.reason}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <Badge variant={row.status?.toLowerCase()}>{row.status}</Badge>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      render: (row) => (
        <span className="text-xs text-text-secondary">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
  ];

  // Pagination
  const totalPages = Math.max(Math.ceil(refunds.length / itemsPerPage), 1);
  const paginatedRefunds = refunds.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="p-4 bg-danger/10 text-danger rounded-full">
          <AlertCircle size={32} />
        </div>
        <p className="text-sm font-semibold text-danger">{error}</p>
        <Button variant="secondary" onClick={fetchData}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── HEADER ACTIONS ── */}
      <div className="flex items-center justify-between select-none">
        <div>
          <h2 className="text-xl font-bold text-text-primary">Refunds</h2>
          <p className="text-xs text-text-secondary mt-0.5 font-medium">
            View and manage credit returns to your customer bank accounts.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={handleOpenModal}
          className="shadow-md flex items-center gap-1.5 py-2.5"
        >
          <Plus size={16} />
          <span>New Refund</span>
        </Button>
      </div>

      {/* ── REFUNDS LIST ── */}
      {loading ? (
        <SkeletonTable rows={5} cols={6} />
      ) : refunds.length === 0 ? (
        <Card className="p-12 border-border/80 shadow-sm flex justify-center">
          <div className="flex flex-col items-center max-w-sm text-center">
            <div className="p-4 bg-primary/10 text-primary rounded-full mb-4">
              <RefreshCcw size={32} />
            </div>
            <h3 className="text-lg font-bold text-text-primary mb-2">
              No refunds yet
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed font-medium mb-6">
              You haven't issued any refunds yet. Click the button above to
              refund a successful payment.
            </p>
          </div>
        </Card>
      ) : (
        <Table
          columns={tableColumns}
          data={paginatedRefunds}
          loading={loading}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}

      {/* ── NEW REFUND MODAL ── */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create New Refund"
        size="md"
      >
        <form onSubmit={handleCreateRefund} className="space-y-5">
          {/* Select Payment Dropdown */}
          <div className="flex flex-col gap-1.5 w-full">
            <label className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Select Successful Payment
            </label>
            {eligiblePayments.length > 0 ? (
              <select
                value={selectedPaymentId}
                onChange={(e) => setSelectedPaymentId(e.target.value)}
                required
                className="w-full px-4 py-2.5 text-sm rounded-lg border bg-bg-input text-text-primary border-border focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors cursor-pointer"
              >
                <option value="">-- Choose a transaction --</option>
                {eligiblePayments.map((p) => (
                  <option key={p.paymentId} value={p.paymentId}>
                    {p.paymentReference} ({formatCurrency(p.amount)} -{" "}
                    {p.customerName})
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex items-center gap-2 p-3 bg-warning/10 border border-warning/20 text-warning rounded-lg text-xs font-semibold leading-relaxed">
                <AlertTriangle size={16} className="shrink-0" />
                <span>No eligible successful payments found to refund.</span>
              </div>
            )}
          </div>

          {selectedPayment && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-2 gap-4 text-xs p-4.5 bg-bg-input/30 rounded-xl border border-border/50">
                <div className="space-y-1">
                  <span className="font-bold text-text-secondary uppercase tracking-wider block text-[10px]">
                    Customer Email
                  </span>
                  <span className="text-text-primary font-bold">
                    {selectedPayment.customerEmail}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="font-bold text-text-secondary uppercase tracking-wider block text-[10px]">
                    Max Amount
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
                placeholder="Enter refund amount"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
              />

              <Input
                label="Reason for Refund"
                type="textarea"
                required
                placeholder="Describe why you are issuing this refund..."
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
              />
            </div>
          )}

          {/* Footer Actions */}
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
              disabled={!selectedPaymentId}
              className="py-2"
            >
              Issue Refund
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
