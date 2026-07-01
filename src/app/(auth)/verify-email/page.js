'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import OtpInput from '@/components/ui/OtpInput';
import { useToast } from '@/components/ui/Toast';
import { Mail, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/axios';

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  const email = searchParams.get('email') || 'your email';

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(120); // 2 minutes in seconds
  const [canResend, setCanResend] = useState(false);

  // Countdown timer effect
  useEffect(() => {
    if (countdown <= 0) {
      setCanResend(true);
      return;
    }
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.length < 6) {
      setError('Please enter a 6-digit OTP code');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await api.post('/api/auth/verify-email', { email, otp });
      toast.success('Email verified successfully! You can now log in.');
      router.push('/login');
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid OTP code. Please check and try again.');
      toast.error('Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    setLoading(true);
    try {
      await api.post('/api/auth/resend-otp', { email });
      toast.success('OTP sent successfully!');
      setCountdown(120);
      setCanResend(false);
      setOtp('');
      setError('');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Format countdown seconds into MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <Card className="p-8 w-full max-w-md shadow-xl border-border/80 relative overflow-hidden animate-scale-in">
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary to-primary-light" />

      <div className="space-y-6 flex flex-col items-center text-center">
        {/* Mail Icon Circle */}
        <div className="p-4 rounded-full bg-primary/10 text-primary mt-2">
          <Mail className="w-8 h-8" />
        </div>

        {/* Headings */}
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-text-primary">Verify your email</h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            We sent a 6-digit OTP code to <br />
            <span className="font-semibold text-text-primary break-all">{email}</span>
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleVerify} className="w-full space-y-6">
          <OtpInput value={otp} onChange={setOtp} error={error} />

          <Button
            type="submit"
            variant="primary"
            loading={loading}
            className="w-full shadow-md py-3"
            disabled={otp.length < 6}
          >
            Verify Email
          </Button>
        </form>

        {/* Resend Actions */}
        <div className="text-sm select-none">
          {canResend ? (
            <button
              onClick={handleResend}
              type="button"
              className="font-bold text-primary hover:text-primary-dark transition-colors cursor-pointer"
            >
              Resend OTP
            </button>
          ) : (
            <span className="text-text-secondary font-medium">
              Resend code in <span className="text-text-primary font-bold">{formatTime(countdown)}</span>
            </span>
          )}
        </div>

        {/* Back Link */}
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors mt-2"
        >
          <ArrowLeft size={14} />
          <span>Back to Login</span>
        </Link>
      </div>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6">
      <Suspense
        fallback={
          <div className="p-8 w-full max-w-md bg-bg-card rounded-xl border border-border shadow-sm flex flex-col items-center gap-4 text-center">
            <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
            <span className="text-sm font-semibold text-text-secondary">Loading page...</span>
          </div>
        }
      >
        <VerifyEmailForm />
      </Suspense>
    </div>
  );
}
