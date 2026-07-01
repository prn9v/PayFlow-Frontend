'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Tabs from '@/components/ui/Tabs';
import EmptyState from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatDateTime } from '@/lib/mockData';
import api from '@/lib/axios';
import {
  Key,
  Copy,
  Code,
  AlertTriangle,
  Lock,
  Trash2,
  AlertCircle,
  RefreshCw,
  History,
  CheckCircle2,
} from 'lucide-react';

export default function ApiKeysPage() {
  const toast = useToast();

  const [allCredentials, setAllCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // New Secret Modal
  const [newSecretModalOpen, setNewSecretModalOpen] = useState(false);
  const [newSecretKey, setNewSecretKey] = useState('');

  // Confirmation Modals
  const [confirmRotateOpen, setConfirmRotateOpen] = useState(false);
  const [confirmDisableOpen, setConfirmDisableOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Snippet tab
  const [snippetTab, setSnippetTab] = useState('curl');

  // ── Derived state ──────────────────────────────────────────────────────────
  const activeCredential = allCredentials.find((c) => c.active === true) ?? null;
  const historicalCredentials = allCredentials.filter((c) => c.active !== true);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchCredentials = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/api/merchants/api-credentials');
      const data = Array.isArray(res.data) ? res.data : res.data ? [res.data] : [];
      // Sort: newest first
      data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setAllCredentials(data);
    } catch (err) {
      if (err?.response?.status === 404) {
        setAllCredentials([]);
      } else {
        setError(err?.response?.data?.message || 'Failed to load API credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCredentials();
  }, []);

  // ── Helpers ────────────────────────────────────────────────────────────────
  const handleCopy = (text, type = 'Key') => {
    navigator.clipboard.writeText(text);
    toast.success(`${type} copied to clipboard!`);
  };

  const showNewSecret = (data) => {
    const secret = data.secretKey;
    if (secret && !secret.startsWith('•')) {
      setNewSecretKey(secret);
      setNewSecretModalOpen(true);
    }
  };

  // ── Actions ────────────────────────────────────────────────────────────────
  const handleGenerateKeys = async () => {
    setActionLoading(true);
    try {
      const res = await api.post('/api/merchants/api-credentials');
      showNewSecret(res.data);
      await fetchCredentials();
      toast.success('API keys generated successfully.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to generate API keys.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRotateConfirm = async () => {
    setActionLoading(true);
    try {
      const res = await api.patch('/api/merchants/api-credentials/rotate');
      setConfirmRotateOpen(false);
      showNewSecret(res.data);
      await fetchCredentials();
      toast.success('API keys rotated successfully.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to rotate API keys.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDisableConfirm = async () => {
    setActionLoading(true);
    try {
      await api.patch('/api/merchants/api-credentials/disable');
      setConfirmDisableOpen(false);
      await fetchCredentials();
      toast.success('API credentials have been disabled.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to disable API credentials.');
    } finally {
      setActionLoading(false);
    }
  };

  // ── Snippet builder ────────────────────────────────────────────────────────
  const pKey = activeCredential?.publicKey ?? 'pk_live_xxxxxxxxxx';

  const snippets = {
    curl: `curl -X POST /api/payments \\
  -H "Content-Type: application/json" \\
  -d '{
    "publicKey": "${pKey}",
    "secretKey": "sk_your_secret_key",
    "merchantOrderId": "ORDER_001",
    "amount": 1000,
    "currency": "INR",
    "customerName": "John Doe",
    "customerEmail": "john@example.com",
    "customerPhone": "9876543210",
    "description": "Order #123",
    "paymentMethod": "UPI"
  }'`,
    js: `const response = await fetch('/api/payments', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    publicKey: '${pKey}',
    secretKey: 'sk_your_secret_key',
    merchantOrderId: 'ORDER_001',
    amount: 1000,
    currency: 'INR',
    customerName: 'John Doe',
    customerEmail: 'john@example.com',
    customerPhone: '9876543210',
    description: 'Order #123',
    paymentMethod: 'UPI'
  })
});
const data = await response.json();`,
    python: `import requests

response = requests.post(
    '/api/payments',
    json={
        'publicKey': '${pKey}',
        'secretKey': 'sk_your_secret_key',
        'merchantOrderId': 'ORDER_001',
        'amount': 1000,
        'currency': 'INR',
        'customerName': 'John Doe',
        'customerEmail': 'john@example.com',
        'customerPhone': '9876543210',
        'description': 'Order #123',
        'paymentMethod': 'UPI'
    }
)
data = response.json()`,
  };

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 bg-bg-card rounded-xl border border-border" />
        <div className="h-64 bg-bg-card rounded-xl border border-border" />
        <div className="h-40 bg-bg-card rounded-xl border border-border" />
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
        <Button variant="secondary" onClick={fetchCredentials}>Try Again</Button>
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── PAGE HEADER ── */}
      <div className="select-none">
        <h2 className="text-xl font-bold text-text-primary">API Credentials</h2>
        <p className="text-xs text-text-secondary mt-0.5 font-medium">
          Integrate the payment gateway with your server using public and secret authorization tokens.
        </p>
      </div>

      {/* ── INFO BANNER ── */}
      <div className="flex items-start gap-3.5 p-4 bg-primary/10 border border-primary/25 rounded-2xl">
        <Code className="text-primary shrink-0 mt-0.5" size={20} />
        <div className="text-left text-xs font-semibold text-text-primary leading-relaxed">
          <p>Important security information</p>
          <p className="text-text-secondary font-medium mt-0.5">
            Use these keys to integrate PayFlow into your application. Keep your secret key secure
            and never expose it in client-side code or public repositories. API calls must run
            strictly on your server backend.
          </p>
        </div>
      </div>

      {/* ── ACTIVE CREDENTIAL or EMPTY ── */}
      {!activeCredential ? (
        <EmptyState
          icon={Key}
          title="No active API keys"
          description={
            allCredentials.length > 0
              ? 'Your previous credentials were disabled. Generate new keys to resume accepting payments.'
              : "You haven't generated any integration keys yet. Create API credentials to start accepting online orders."
          }
          action="Generate API Keys"
          onAction={handleGenerateKeys}
          loading={actionLoading}
        />
      ) : (
        <Card className="p-6 border-border/80 shadow-sm space-y-6">
          {/* Card header */}
          <div className="flex justify-between items-center select-none">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-accent" />
              <span className="text-sm font-bold text-text-primary">Active Credentials</span>
            </div>
            <Badge variant="success">ACTIVE</Badge>
          </div>

          {/* Key fields */}
          <div className="space-y-4">
            {/* Public Key */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-bg-input/40 border border-border/50 rounded-xl">
              <div className="space-y-1 min-w-0">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                  Public Key
                </span>
                <span className="font-mono text-xs text-text-primary font-semibold select-all break-all">
                  {activeCredential.publicKey}
                </span>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleCopy(activeCredential.publicKey, 'Public key')}
                className="py-1.5 px-3 flex items-center justify-center gap-1.5 shrink-0 self-start sm:self-center"
              >
                <Copy size={12} />
                <span>Copy</span>
              </Button>
            </div>

            {/* Secret Key — always masked */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-bg-input/40 border border-border/50 rounded-xl">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                    Secret Key
                  </span>
                  <Lock size={10} className="text-text-secondary" />
                </div>
                <span className="font-mono text-xs text-text-secondary font-semibold select-none">
                  ••••••••••••••••••••••••••••••••
                </span>
              </div>
              <Button
                variant="secondary"
                size="sm"
                disabled
                className="py-1.5 px-3 flex items-center justify-center gap-1.5 opacity-40 shrink-0 self-start sm:self-center cursor-not-allowed"
                title="Secret key is hidden for security. Rotate keys to reveal a new one."
              >
                <Copy size={12} />
                <span>Hidden</span>
              </Button>
            </div>
          </div>

          {/* Metadata */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs select-none">
            <div>
              <span className="font-bold text-text-secondary uppercase tracking-wider text-[10px] block">
                Credential ID
              </span>
              <span className="text-text-primary font-semibold font-mono">#{activeCredential.id}</span>
            </div>
            <div>
              <span className="font-bold text-text-secondary uppercase tracking-wider text-[10px] block">
                Created On
              </span>
              <span className="text-text-primary font-semibold">
                {formatDate(activeCredential.createdAt)}
              </span>
            </div>
            <div>
              <span className="font-bold text-text-secondary uppercase tracking-wider text-[10px] block">
                Last Rotated
              </span>
              <span className="text-text-primary font-semibold">
                {activeCredential.lastRotatedAt
                  ? formatDate(activeCredential.lastRotatedAt)
                  : 'Never'}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-border select-none">
            <Button
              variant="secondary"
              onClick={() => setConfirmRotateOpen(true)}
              className="py-2 flex items-center gap-1.5"
            >
              <RefreshCw size={14} />
              <span>Rotate Keys</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => setConfirmDisableOpen(true)}
              className="border-danger/30 hover:border-danger hover:bg-danger/10 text-danger py-2 flex items-center gap-1.5"
            >
              <Trash2 size={14} />
              <span>Disable Keys</span>
            </Button>
          </div>
        </Card>
      )}

      {/* ── HISTORY SECTION ── */}
      {historicalCredentials.length > 0 && (
        <Card className="p-6 border-border/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2 select-none">
            <History size={15} className="text-text-secondary" />
            <h3 className="text-sm font-bold text-text-primary">Credential History</h3>
            <span className="ml-auto text-[10px] font-bold text-text-secondary bg-bg-input px-2 py-0.5 rounded-full border border-border">
              {historicalCredentials.length} inactive
            </span>
          </div>

          <div className="divide-y divide-border/50">
            {historicalCredentials.map((cred) => (
              <div
                key={cred.id}
                className="py-4 grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 sm:gap-6 items-center"
              >
                {/* Public key (truncated) */}
                <div className="space-y-1 min-w-0">
                  <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                    Public Key
                  </span>
                  <span className="font-mono text-xs text-text-secondary font-medium select-all truncate block">
                    {cred.publicKey}
                  </span>
                </div>

                {/* Dates */}
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-6">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                      Created
                    </span>
                    <span className="text-xs text-text-secondary font-medium">
                      {formatDate(cred.createdAt)}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                      Last Rotated
                    </span>
                    <span className="text-xs text-text-secondary font-medium">
                      {cred.lastRotatedAt ? formatDate(cred.lastRotatedAt) : 'Never'}
                    </span>
                  </div>
                </div>

                {/* Badge */}
                <div className="self-start sm:self-center">
                  <Badge variant="failed">INACTIVE</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ── CODE SNIPPETS ── */}
      {activeCredential && (
        <Card className="p-6 border-border/80 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider select-none">
            API Integration Examples
          </h3>
          <Tabs
            tabs={[
              { key: 'curl', label: 'cURL' },
              { key: 'js', label: 'JavaScript' },
              { key: 'python', label: 'Python' },
            ]}
            activeTab={snippetTab}
            onTabChange={setSnippetTab}
          >
            <div className="w-full relative rounded-xl overflow-hidden bg-[#1e1e2e] text-[#cdd6f4] border border-[#2d2d42] font-mono text-xs select-all p-5 shadow-inner mt-2">
              <button
                onClick={() => handleCopy(snippets[snippetTab], `${snippetTab.toUpperCase()} snippet`)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-[#2e2e3f] text-[#cdd6f4] hover:bg-[#3d3d52] hover:text-white transition-colors focus:outline-none select-none"
                title="Copy Snippet"
              >
                <Copy size={14} />
              </button>
              <pre className="overflow-x-auto whitespace-pre pr-8">
                <code>{snippets[snippetTab]}</code>
              </pre>
            </div>
          </Tabs>
        </Card>
      )}

      {/* ── SECRET REVEAL MODAL ── */}
      <Modal
        isOpen={newSecretModalOpen}
        onClose={() => setNewSecretModalOpen(false)}
        title="Your New Secret Key"
        size="md"
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3 p-4 bg-warning/10 border border-warning/20 rounded-xl text-warning text-xs leading-relaxed font-semibold">
            <AlertTriangle className="shrink-0 mt-0.5" size={16} />
            <div>
              <p>Critical: Store your secret key now!</p>
              <p className="text-text-secondary font-medium mt-0.5">
                This secret key will never be displayed again for security reasons. Copy it
                immediately and store it in a secure environment variable manager.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 p-4 bg-[#1e1e2e] text-[#cdd6f4] border border-[#2d2d42] rounded-xl font-mono text-xs">
            <span className="truncate select-all mr-4 break-all">{newSecretKey}</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleCopy(newSecretKey, 'Secret key')}
              className="py-1 px-2.5 bg-[#2e2e3f] text-[#cdd6f4] border-[#3d3d52] hover:bg-[#3d3d52] hover:text-white shrink-0 flex items-center gap-1.5"
            >
              <Copy size={12} />
              <span>Copy</span>
            </Button>
          </div>

          <Button
            variant="primary"
            onClick={() => setNewSecretModalOpen(false)}
            className="w-full py-2.5 shadow-sm"
          >
            I have saved my key securely
          </Button>
        </div>
      </Modal>

      {/* ── ROTATE CONFIRM MODAL ── */}
      <Modal
        isOpen={confirmRotateOpen}
        onClose={() => setConfirmRotateOpen(false)}
        title="Confirm Key Rotation"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-text-secondary leading-relaxed">
            Are you sure you want to rotate your API keys? A new secret key will be generated and
            your current secret will be invalidated immediately. Update your server environment
            variables right after rotation.
          </p>
          <div className="flex justify-end gap-3 select-none pt-2 border-t border-border">
            <Button
              variant="secondary"
              onClick={() => setConfirmRotateOpen(false)}
              disabled={actionLoading}
              className="py-1.5"
            >
              Cancel
            </Button>
            <Button
              onClick={handleRotateConfirm}
              loading={actionLoading}
              className="bg-primary hover:bg-primary-dark text-white border-0 shadow-sm py-1.5"
            >
              Rotate Keys
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── DISABLE CONFIRM MODAL ── */}
      <Modal
        isOpen={confirmDisableOpen}
        onClose={() => setConfirmDisableOpen(false)}
        title="Disable API Credentials"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2 text-danger">
            <AlertTriangle className="shrink-0 mt-0.5" size={16} />
            <p className="text-xs font-bold leading-normal">
              Warning: This will immediately block all API payments.
            </p>
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">
            Any checkout integration using your current keys will throw authentication errors
            immediately after disabling. You can generate new keys at any time.
          </p>
          <div className="flex justify-end gap-3 select-none pt-2 border-t border-border">
            <Button
              variant="secondary"
              onClick={() => setConfirmDisableOpen(false)}
              disabled={actionLoading}
              className="py-1.5"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDisableConfirm}
              loading={actionLoading}
              className="bg-danger hover:bg-danger-dark text-white border-0 shadow-sm py-1.5"
            >
              Disable Access
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}