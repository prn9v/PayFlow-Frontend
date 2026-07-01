"use client";

import { useState, useEffect } from "react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Tabs from "@/components/ui/Tabs";
import EmptyState from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { formatCurrency, formatDate } from "@/lib/mockData";
import api from "@/lib/axios";
import {
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  ShoppingBag,
} from "lucide-react";

const tabsConfig = [
  { key: "ALL", label: "All Payments" },
  { key: "PENDING", label: "Pending" },
  { key: "SUCCESS", label: "Success" },
  { key: "FAILED", label: "Failed" },
  { key: "CANCELLED", label: "Cancelled" },
];

// ── Load Razorpay script once ──────────────────────────────────────────────────
const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function CustomerPaymentsPage() {
  const toast = useToast();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("ALL");
  const [processingId, setProcessingId] = useState(null);

  // ── Fetch customer payments ─────────────────────────────────────────────────
  const fetchPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/api/payments/customer");
      setPayments(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load your payments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  // ── Tab filter ──────────────────────────────────────────────────────────────
  const filteredPayments = payments.filter((p) =>
    activeTab === "ALL" ? true : p.status === activeTab,
  );

  // ── Razorpay checkout ───────────────────────────────────────────────────────
  const handlePayNow = async (payment) => {
    setProcessingId(payment.paymentId);

    try {
      // 1. Get Razorpay order details from backend
      // Backend: POST /api/payments/initiate/{paymentId}
      // Response fields: razorpayKeyId, razorpayOrderId, amountInPaise,
      //                  amount, currency, paymentId, paymentReference, status
      const { data: orderData } = await api.post(
        `/api/payments/initiate/${payment.paymentId}`,
      );

      console.log("Razorpay initiate response:", orderData); // ← remove after debugging

      if (!orderData.razorpayKeyId) {
        toast.error("Payment gateway not configured. Contact support.");
        setProcessingId(null);
        return;
      }

      if (!orderData.razorpayOrderId) {
        toast.error("Failed to create payment order. Please try again.");
        setProcessingId(null);
        return;
      }

      // 2. Load Razorpay checkout.js
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error("Payment gateway failed to load. Please try again.");
        setProcessingId(null);
        return;
      }

      // 3. Build options using exact backend field names
      const options = {
        key: orderData.razorpayKeyId, // rzp_test_xxx
        amount: orderData.amountInPaise.toString(), // already in paise (BigDecimal × 100)
        currency: orderData.currency || "INR",
        order_id: orderData.razorpayOrderId, // Razorpay order_xxx
        name: "PayFlow",
        description:
          payment.description || `Order: ${payment.paymentReference}`,
        prefill: {
          name: payment.customerName || "",
          email: payment.customerEmail || "",
          contact: payment.customerPhone || "",
        },
        notes: {
          payment_reference: orderData.paymentReference,
          payment_id: orderData.paymentId,
        },
        theme: {
          color: "#6C63FF",
        },

        // 4. Success handler — webhook handles backend update,
        //    but we optimistically update the UI immediately
        handler: function (response) {
          // response.razorpay_payment_id
          // response.razorpay_order_id
          // response.razorpay_signature
          // Webhook (payment.captured) will update the DB — no need to call verify
          setPayments((prev) =>
            prev.map((p) =>
              p.paymentId === payment.paymentId
                ? { ...p, status: "SUCCESS" }
                : p,
            ),
          );
          setProcessingId(null);
          toast.success("Payment successful! Your order has been confirmed.");
        },

        modal: {
          // User closed the checkout without paying
          ondismiss: function () {
            setProcessingId(null);
            toast.error("Payment was cancelled. You can try again anytime.");
          },
          // Don't close modal on backdrop click — prevents accidental dismissal
          escape: false,
          backdropclose: false,
        },
      };

      // 5. Open Razorpay checkout
      // Note: rzp.open() is non-blocking — setProcessingId(null) must NOT
      // go in finally here; it's handled in handler + ondismiss above
      const rzp = new window.Razorpay(options);

      // Handle payment failure inside the modal (card declined etc.)
      rzp.on("payment.failed", function (response) {
        setProcessingId(null);
        toast.error(
          response?.error?.description ||
            "Payment failed. Please try a different payment method.",
        );
        // Optimistically mark as FAILED — webhook will confirm
        setPayments((prev) =>
          prev.map((p) =>
            p.paymentId === payment.paymentId ? { ...p, status: "FAILED" } : p,
          ),
        );
      });

      rzp.open();
    } catch (err) {
      // Only reached if the /initiate API call itself fails
      setProcessingId(null);
      toast.error(
        err?.response?.data?.message ||
          "Payment initiation failed. Please try again.",
      );
    }
    // ⚠️  No finally block here — processingId is cleared inside handler/ondismiss/catch
  };

  // ── Status icon helper ──────────────────────────────────────────────────────
  const getStatusIcon = (status) => {
    switch (status) {
      case "SUCCESS":
        return <CheckCircle2 size={16} className="text-accent shrink-0" />;
      case "PENDING":
        return <Clock size={16} className="text-warning shrink-0" />;
      case "FAILED":
        return <XCircle size={16} className="text-danger shrink-0" />;
      case "CANCELLED":
        return (
          <AlertCircle size={16} className="text-text-secondary shrink-0" />
        );
      default:
        return null;
    }
  };

  // ── Error state ─────────────────────────────────────────────────────────────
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

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── HEADER ── */}
      <div className="select-none text-left">
        <h2 className="text-xl font-bold text-text-primary">My Payments</h2>
        <p className="text-xs text-text-secondary mt-0.5 font-medium">
          View all invoice orders and process pending payments.
        </p>
      </div>

      {/* ── TABS ── */}
      <Tabs
        tabs={tabsConfig}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* ── CONTENT GRID ── */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : filteredPayments.length === 0 ? (
        <Card className="p-12 border-border/80 shadow-sm">
          <EmptyState
            icon={ShoppingBag}
            title="No Payments Found"
            description="You don't have any matching payment requests right now."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPayments.map((p) => (
            <Card
              key={p.paymentId}
              hover
              className="p-6 border-border/80 shadow-sm flex flex-col justify-between min-h-[260px] animate-scale-in"
            >
              {/* Card Header */}
              <div className="flex justify-between items-start gap-4 select-none">
                <div className="space-y-0.5 text-left">
                  <span className="text-[9px] font-bold text-text-secondary uppercase">
                    Reference ID
                  </span>
                  <span className="font-mono text-xs text-text-secondary font-bold block select-all">
                    {p.paymentReference}
                  </span>
                </div>
                <Badge variant={p.status.toLowerCase()}>{p.status}</Badge>
              </div>

              {/* Card Body */}
              <div className="my-5 space-y-2 text-left">
                <div className="flex items-baseline gap-1 select-none">
                  <span className="text-xs text-text-secondary font-semibold">
                    Total:
                  </span>
                  <span className="text-3xl font-black text-text-primary">
                    {formatCurrency(p.amount)}
                  </span>
                </div>
                {p.description && (
                  <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>
                )}
                <div className="flex items-center gap-1.5 pt-1.5 text-[10px] text-text-secondary font-semibold select-none border-t border-border/50">
                  <span>Recipient:</span>
                  <span className="text-text-primary">{p.customerName}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-text-secondary font-semibold select-none">
                  <span>Created:</span>
                  <span className="text-text-primary">
                    {formatDate(p.createdAt)}
                  </span>
                </div>
                {p.paymentMethod && (
                  <div className="flex items-center gap-1.5 text-[10px] text-text-secondary font-semibold select-none">
                    <span>Method:</span>
                    <span className="text-text-primary uppercase">
                      {p.paymentMethod}
                    </span>
                  </div>
                )}
              </div>

              {/* Card Footer */}
              <div className="select-none shrink-0 pt-3 border-t border-border/40">
                {p.status === "PENDING" ? (
                  <Button
                    variant="primary"
                    onClick={() => handlePayNow(p)}
                    loading={processingId === p.paymentId}
                    disabled={
                      processingId !== null && processingId !== p.paymentId
                    }
                    className="w-full shadow-md py-2.5 flex items-center justify-center gap-1.5 font-bold"
                  >
                    <CreditCard size={14} />
                    <span>
                      {processingId === p.paymentId
                        ? "Opening checkout…"
                        : "Pay Now"}
                    </span>
                  </Button>
                ) : (
                  <div className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-text-secondary bg-bg-input/40 border border-border/40 rounded-xl">
                    {getStatusIcon(p.status)}
                    <span className="capitalize">{p.status.toLowerCase()}</span>
                    {p.paymentMethod && (
                      <span className="uppercase text-[10px] font-bold text-text-secondary">
                        ({p.paymentMethod})
                      </span>
                    )}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
