"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { SkeletonCard, SkeletonTable } from "@/components/ui/Skeleton";
import api from "@/lib/axios";
import {
  formatCurrency,
  getPaymentStatusCounts,
  getTotalPaymentAmount,
  formatDate,
} from "@/lib/mockData";
import {
  Wallet as WalletIcon,
  CreditCard,
  Clock,
  XCircle,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

export default function MerchantDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [merchant, setMerchant] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [walletUnavailable, setWalletUnavailable] = useState(false);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch merchant and payments together — both are required
        const [merchantRes, paymentsRes] = await Promise.all([
          api.get("/api/merchants/me"),
          api.get("/api/payments/merchant"),
        ]);

        setMerchant(merchantRes.data);
        setPayments(Array.isArray(paymentsRes.data) ? paymentsRes.data : []);

        // Fetch wallet separately — 404 is acceptable (wallet not yet created)
        try {
          const walletRes = await api.get("/api/wallets/me");
          setWallet(walletRes.data);
          setWalletUnavailable(false);
        } catch (walletErr) {
          const status = walletErr?.response?.status;
          if (status === 404) {
            setWallet(null);
            setWalletUnavailable(true);
          } else {
            // Non-404 wallet error — still don't crash the dashboard
            setWallet(null);
            setWalletUnavailable(true);
          }
        }
      } catch (err) {
        setError(
          err?.response?.data?.message || "Failed to load dashboard data.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-bg-card rounded-xl border border-border" />
          <SkeletonTable rows={5} cols={5} />
        </div>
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
        <Button variant="secondary" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  // ── Stats ──────────────────────────────────────────────────────────────────
  const totalBalance = wallet?.availableBalance ?? null;
  const totalPaymentsCount = payments.length;
  const totalPaymentsSum = getTotalPaymentAmount(payments);
  const pendingPayments = payments.filter((p) => p.status === "PENDING");
  const failedPayments = payments.filter(
    (p) => p.status === "FAILED" || p.status === "CANCELLED",
  );

  // ── Chart data ─────────────────────────────────────────────────────────────
  const statusCounts = getPaymentStatusCounts(payments);
  const chartData = [
    { name: "Success",   value: statusCounts.SUCCESS   || 0, color: "#00D4AA" },
    { name: "Pending",   value: statusCounts.PENDING   || 0, color: "#FFA502" },
    { name: "Failed",    value: statusCounts.FAILED    || 0, color: "#FF4757" },
    { name: "Cancelled", value: statusCounts.CANCELLED || 0, color: "#6B7280" },
    { name: "Refunded",  value: statusCounts.REFUNDED  || 0, color: "#8B5CF6" },
  ].filter((item) => item.value > 0);

  // ── Recent 5 payments ──────────────────────────────────────────────────────
  const recentPayments = [...payments]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── KYC / STATUS BANNER ── */}
      {!merchant?.kycVerified ? (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-warning/10 border border-warning/25 rounded-2xl animate-pulse">
          <div className="flex items-center gap-3.5 text-warning">
            <AlertTriangle className="shrink-0" size={24} />
            <div className="text-left text-sm font-semibold text-text-primary">
              <p>KYC Account Verification Required</p>
              <p className="text-xs text-text-secondary font-medium mt-0.5 leading-relaxed">
                Your account is currently restricted. Complete your profile
                details to start accepting payments.
              </p>
            </div>
          </div>
          <Link href="/profile">
            <Button
              variant="danger"
              size="sm"
              className="bg-warning hover:bg-warning-dark border-0 shadow-md"
            >
              Complete KYC
            </Button>
          </Link>
        </div>
      ) : merchant?.status === "PENDING" ? (
        <div className="flex items-center gap-3.5 p-5 bg-warning/10 border border-warning/25 rounded-2xl">
          <Clock className="text-warning shrink-0" size={24} />
          <div className="text-left text-sm font-semibold text-text-primary">
            <p>Verification Under Review</p>
            <p className="text-xs text-text-secondary font-medium mt-0.5 leading-relaxed">
              We are currently reviewing your documents. Verification takes
              between 1–3 business days.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3.5 p-4.5 bg-accent/10 border border-accent/25 rounded-2xl">
          <CheckCircle2 className="text-accent shrink-0" size={20} />
          <div className="text-left text-xs font-semibold text-text-primary">
            <p>Your Account is Active & Verified</p>
            <p className="text-[10px] text-text-secondary font-medium mt-0.5 leading-relaxed">
              You are ready to accept API payments and request withdrawals.
            </p>
          </div>
        </div>
      )}

      {/* ── WALLET UNAVAILABLE NOTICE ── */}
      {walletUnavailable && (
        <div className="flex items-center gap-3.5 p-4 bg-danger/10 border border-danger/25 rounded-2xl">
          <AlertCircle className="text-danger shrink-0" size={18} />
          <p className="text-xs font-semibold text-text-primary">
            Wallet not set up yet. It will be created automatically once your
            account is activated.
          </p>
        </div>
      )}

      {/* ── STATS CARDS ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 select-none">

        {/* Card 1 — Balance */}
        <Card className="p-6 flex items-center justify-between group shadow-sm border-border/80">
          <div className="space-y-1">
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
              Available Balance
            </span>
            <div className="text-2xl font-black text-text-primary">
              {walletUnavailable
                ? <span className="text-base text-text-secondary font-semibold">Not available</span>
                : formatCurrency(totalBalance ?? 0)}
            </div>
            <p className="text-[10px] text-text-secondary font-medium">
              {walletUnavailable ? "Wallet not activated" : "Available to withdraw"}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-primary/10 text-primary group-hover:scale-105 transition-transform">
            <WalletIcon size={20} />
          </div>
        </Card>

        {/* Card 2 — Total Sales */}
        <Card className="p-6 flex items-center justify-between group shadow-sm border-border/80">
          <div className="space-y-1">
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
              Total Sales
            </span>
            <div className="text-2xl font-black text-text-primary">
              {formatCurrency(totalPaymentsSum)}
            </div>
            <p className="text-[10px] text-text-secondary font-medium">
              {totalPaymentsCount} total transactions
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-accent/10 text-accent group-hover:scale-105 transition-transform">
            <CreditCard size={20} />
          </div>
        </Card>

        {/* Card 3 — Pending */}
        <Card className="p-6 flex items-center justify-between group shadow-sm border-border/80">
          <div className="space-y-1">
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
              Pending Payments
            </span>
            <div className="text-2xl font-black text-text-primary">
              {pendingPayments.length}
            </div>
            <p className="text-[10px] text-text-secondary font-medium">
              Awaiting customer payment
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-warning/10 text-warning group-hover:scale-105 transition-transform">
            <Clock size={20} />
          </div>
        </Card>

        {/* Card 4 — Failed/Cancelled */}
        <Card className="p-6 flex items-center justify-between group shadow-sm border-border/80">
          <div className="space-y-1">
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
              Failed Orders
            </span>
            <div className="text-2xl font-black text-text-primary">
              {failedPayments.length}
            </div>
            <p className="text-[10px] text-text-secondary font-medium">
              Declined or cancelled payments
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-danger/10 text-danger group-hover:scale-105 transition-transform">
            <XCircle size={20} />
          </div>
        </Card>
      </div>

      {/* ── CHARTS + TABLES ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Pie Chart */}
        <Card className="p-6 flex flex-col min-h-[360px] border-border/80 shadow-sm">
          <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider mb-6">
            Payment Status Share
          </h3>
          <div className="flex-1 w-full min-h-[220px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-card)",
                      borderColor: "var(--border)",
                      borderRadius: "var(--radius)",
                      color: "var(--text-primary)",
                      fontSize: "11px",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconSize={10}
                    iconType="circle"
                    wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-text-secondary text-xs">
                No payment data to display.
              </div>
            )}
          </div>
        </Card>

        {/* Recent Payments Table */}
        <Card className="p-6 flex flex-col border-border/80 shadow-sm overflow-hidden">
          <div className="flex justify-between items-center mb-5 shrink-0">
            <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">
              Recent Transactions
            </h3>
            <Link
              href="/payments"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-dark transition-colors"
            >
              <span>View all</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="flex-1 overflow-x-auto scrollbar-none">
            {recentPayments.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-text-secondary text-xs py-8">
                No payments found.
              </div>
            ) : (
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                    <th className="pb-3.5">Reference</th>
                    <th className="pb-3.5">Customer</th>
                    <th className="pb-3.5 text-right">Amount</th>
                    <th className="pb-3.5 text-center">Status</th>
                    <th className="pb-3.5 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50 text-text-primary">
                  {recentPayments.map((p) => (
                    <tr
                      key={p.paymentId}
                      className="hover:bg-bg-input/20 transition-colors"
                    >
                      <td className="py-3 font-mono font-medium text-text-secondary">
                        {p.paymentReference}
                      </td>
                      <td className="py-3 max-w-[120px] truncate">
                        {p.customerName}
                      </td>
                      <td className="py-3 text-right font-bold">
                        {formatCurrency(p.amount)}
                      </td>
                      <td className="py-3 text-center">
                        <Badge variant={p.status.toLowerCase()}>
                          {p.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-right text-text-secondary">
                        {formatDate(p.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}