// ═══════════════════════════════════════════════════
// PayFlow — Pure Utility Functions (no mock data)
// All data is fetched from the real backend API.
// ═══════════════════════════════════════════════════

// Helper to get payment status counts
export function getPaymentStatusCounts(payments) {
  return payments.reduce(
    (acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    },
    { SUCCESS: 0, PENDING: 0, FAILED: 0, CANCELLED: 0, REFUNDED: 0 }
  );
}

// Helper to get total payment amount
export function getTotalPaymentAmount(payments) {
  return payments
  .filter((payment) => payment.status === "SUCCESS")
  .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
}

// Format currency
export function formatCurrency(amount, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

// Format date
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

// Format date with time
export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
