'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import api from '@/lib/axios';
import {
  Store,
  CreditCard,
  Key,
  Check,
  Copy,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';

export default function OnboardingPage() {
  const router = useRouter();
  const toast = useToast();

  const [step, setStep] = useState(1);

  // Step 1: Business details
  const [businessName, setBusinessName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [businessPhone, setBusinessPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [errors1, setErrors1] = useState({});
  const [step1Loading, setStep1Loading] = useState(false);

  // Merchant data saved from step 1 API response
  const [merchantId, setMerchantId] = useState(null);

  // Step 2: Bank details
  const [bankName, setBankName] = useState('');
  const [accHolderName, setAccHolderName] = useState('');
  const [accNumber, setAccNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [setAsPrimary, setSetAsPrimary] = useState(true);
  const [errors2, setErrors2] = useState({});
  const [step2Loading, setStep2Loading] = useState(false);

  // Step 3: Key Generation
  const [keysGenerated, setKeysGenerated] = useState(false);
  const [publicKey, setPublicKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [step3Loading, setStep3Loading] = useState(false);

  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  // Step 1 — Register Merchant
  const handleStep1Submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!businessName.trim()) errs.businessName = 'Business name is required';
    if (!businessEmail.trim()) {
      errs.businessEmail = 'Business email is required';
    } else if (!/\S+@\S+\.\S+/.test(businessEmail)) {
      errs.businessEmail = 'Email is invalid';
    }
    if (!businessPhone.trim()) {
      errs.businessPhone = 'Business phone is required';
    } else if (!/^\+?[0-9]{10,15}$/.test(businessPhone)) {
      errs.businessPhone = 'Phone must be between 10 and 15 digits';
    }
    if (!panNumber.trim()) {
      errs.panNumber = 'PAN number is required';
    } else if (panNumber.trim().length !== 10) {
      errs.panNumber = 'PAN must be exactly 10 characters';
    }

    setErrors1(errs);
    if (Object.keys(errs).length > 0) {
      toast.error('Please fix form errors before continuing.');
      return;
    }

    setStep1Loading(true);
    try {
      const res = await api.post('/api/merchants/register', {
        businessName: businessName.trim(),
        businessEmail: businessEmail.trim(),
        businessPhone: businessPhone.trim(),
        website: website.trim(),
        businessAddress: businessAddress.trim(),
        panNumber: panNumber.trim(),
      });

      // Save merchantId for subsequent steps
      if (res.data?.merchantId) {
        setMerchantId(res.data.merchantId);
      }

      toast.success('Business profile created successfully!');
      setStep(2);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to register business. Please try again.');
    } finally {
      setStep1Loading(false);
    }
  };

  // Step 2 — Add Bank Account
  const handleStep2Submit = async (e) => {
    e?.preventDefault();
    const errs = {};
    if (!bankName.trim()) errs.bankName = 'Bank name is required';
    if (!accHolderName.trim()) errs.accHolderName = 'Account holder name is required';
    if (!accNumber.trim()) {
      errs.accNumber = 'Account number is required';
    } else if (!/^\d{9,18}$/.test(accNumber)) {
      errs.accNumber = 'Account number must be 9-18 digits';
    }
    if (!ifscCode.trim()) {
      errs.ifscCode = 'IFSC code is required';
    } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode)) {
      errs.ifscCode = 'Format: ABCD0123456';
    }

    setErrors2(errs);
    if (Object.keys(errs).length > 0) {
      toast.error('Please fix form errors or click Skip.');
      return;
    }

    setStep2Loading(true);
    try {
      await api.post(`/api/merchants/${merchantId}/bank-accounts`, {
        bankName: bankName.trim(),
        accountHolderName: accHolderName.trim(),
        accountNumber: accNumber.trim(),
        ifscCode: ifscCode.trim(),
        primaryAccount: setAsPrimary,
      });

      toast.success('Bank account linked successfully!');
      setStep(3);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add bank account. You can add one later from Profile.');
    } finally {
      setStep2Loading(false);
    }
  };

  const handleSkipStep2 = () => {
    setErrors2({});
    setStep(3);
  };

  // Step 3 — Generate API Keys
  const handleGenerateKeys = async () => {
    if (!merchantId) {
      toast.error('Merchant ID not found. Please contact support.');
      return;
    }

    setStep3Loading(true);
    try {
      const res = await api.post(`/api/merchants/${merchantId}/api-credentials`);
      const data = res.data;

      const pub = data.publicKey || '';
      const sec = data.secretKey || data.rawSecretKey || '';

      setPublicKey(pub);
      setSecretKey(sec);
      setKeysGenerated(true);
      toast.success('API keys generated! Save your secret key now — it won\'t be shown again.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to generate API keys.');
    } finally {
      setStep3Loading(false);
    }
  };

  const handleCompleteOnboarding = () => {
    toast.success('Onboarding complete! Welcome to PayFlow.');
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col text-text-primary">
      {/* Standalone Header */}
      <header className="h-16 bg-bg-card border-b border-border px-6 flex items-center justify-between sticky top-0 z-30 select-none shadow-sm shrink-0">
        <div className="flex items-center gap-2.5 font-black text-xl tracking-tight bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
          <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-extrabold text-base">
            PF
          </span>
          <span>PayFlow</span>
        </div>
        <div className="text-xs font-semibold text-text-secondary select-none">
          Merchant Onboarding Wizard
        </div>
      </header>

      {/* Main Wizard Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-8">
        {/* Progress Tracker Banner */}
        <div className="flex items-center justify-center w-full max-w-lg mb-8 select-none">
          {/* Step 1 */}
          <div className="flex items-center relative">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all duration-300 z-10
                ${step > 1
                  ? 'bg-accent border-accent text-white'
                  : step === 1
                  ? 'bg-primary border-primary text-white shadow-md ring-4 ring-primary/20'
                  : 'bg-bg border-border text-text-secondary'
                }`}
            >
              {step > 1 ? <Check size={16} /> : <span>1</span>}
            </div>
            <span className="absolute top-11 -left-4 text-[10px] font-bold text-text-secondary whitespace-nowrap">
              Business Info
            </span>
          </div>

          <div className={`flex-1 h-0.5 transition-all duration-300 mx-2 ${step > 1 ? 'bg-accent' : 'bg-border'}`} />

          {/* Step 2 */}
          <div className="flex items-center relative">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all duration-300 z-10
                ${step > 2
                  ? 'bg-accent border-accent text-white'
                  : step === 2
                  ? 'bg-primary border-primary text-white shadow-md ring-4 ring-primary/20'
                  : 'bg-bg border-border text-text-secondary'
                }`}
            >
              {step > 2 ? <Check size={16} /> : <span>2</span>}
            </div>
            <span className="absolute top-11 -left-4 text-[10px] font-bold text-text-secondary whitespace-nowrap">
              Bank Details
            </span>
          </div>

          <div className={`flex-1 h-0.5 transition-all duration-300 mx-2 ${step > 2 ? 'bg-accent' : 'bg-border'}`} />

          {/* Step 3 */}
          <div className="flex items-center relative">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all duration-300 z-10
                ${step === 3
                  ? 'bg-primary border-primary text-white shadow-md ring-4 ring-primary/20'
                  : 'bg-bg border-border text-text-secondary'
                }`}
            >
              <span>3</span>
            </div>
            <span className="absolute top-11 -left-4 text-[10px] font-bold text-text-secondary whitespace-nowrap">
              API Keys
            </span>
          </div>
        </div>

        {/* Form Container Card */}
        <Card className="w-full max-w-lg p-8 border-border/80 shadow-lg relative overflow-hidden mt-2">

          {/* ── STEP 1: BUSINESS DETAILS ── */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 select-none">
                <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                  <Store size={22} />
                </div>
                <div>
                  <h3 className="text-base font-black text-text-primary">Business Profile</h3>
                  <p className="text-[10px] text-text-secondary font-medium">Tell us details about your business entity.</p>
                </div>
              </div>

              <form onSubmit={handleStep1Submit} className="space-y-4">
                <Input
                  label="Registered Business Name"
                  required
                  placeholder="e.g. Acme Corporation"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  error={errors1.businessName}
                />

                <Input
                  label="PAN Card Number"
                  required
                  placeholder="ABCDE1234F"
                  value={panNumber}
                  onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                  error={errors1.panNumber}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Business Email"
                    type="email"
                    required
                    placeholder="merchant@acme.com"
                    value={businessEmail}
                    onChange={(e) => setBusinessEmail(e.target.value)}
                    error={errors1.businessEmail}
                  />
                  <Input
                    label="Business Phone"
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={businessPhone}
                    onChange={(e) => setBusinessPhone(e.target.value)}
                    error={errors1.businessPhone}
                  />
                </div>

                <Input
                  label="Website URL (Optional)"
                  type="url"
                  placeholder="https://acme.com"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />

                <Input
                  label="Corporate Address"
                  type="textarea"
                  placeholder="Enter full corporate address..."
                  value={businessAddress}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                />

                <Button
                  type="submit"
                  variant="primary"
                  loading={step1Loading}
                  className="w-full shadow-md py-3 flex items-center justify-center gap-1.5"
                >
                  <span>Continue</span>
                  <ArrowRight size={16} />
                </Button>
              </form>
            </div>
          )}

          {/* ── STEP 2: BANK DETAILS ── */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 select-none">
                <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                  <CreditCard size={22} />
                </div>
                <div>
                  <h3 className="text-base font-black text-text-primary">Settlement Payout Account</h3>
                  <p className="text-[10px] text-text-secondary font-medium">Link the bank destination for payouts.</p>
                </div>
              </div>

              <form onSubmit={handleStep2Submit} className="space-y-4">
                <Input
                  label="Bank Name"
                  required
                  placeholder="e.g. HDFC Bank"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  error={errors2.bankName}
                />

                <Input
                  label="Account Holder Name"
                  required
                  placeholder="e.g. Acme Corporation"
                  value={accHolderName}
                  onChange={(e) => setAccHolderName(e.target.value)}
                  error={errors2.accHolderName}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Account Number"
                    type="text"
                    required
                    placeholder="e.g. 501002345678"
                    value={accNumber}
                    onChange={(e) => setAccNumber(e.target.value)}
                    error={errors2.accNumber}
                  />
                  <Input
                    label="IFSC Code"
                    type="text"
                    required
                    placeholder="e.g. HDFC0001234"
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                    error={errors2.ifscCode}
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary select-none cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={setAsPrimary}
                    onChange={(e) => setSetAsPrimary(e.target.checked)}
                    className="w-4 h-4 rounded text-primary border-border focus:ring-primary"
                  />
                  <span>Set as primary settlement bank account</span>
                </label>

                <div className="flex gap-4 items-center select-none pt-2">
                  <button
                    type="button"
                    onClick={handleSkipStep2}
                    className="flex-1 py-3 text-sm font-semibold border border-border rounded-lg text-text-secondary hover:bg-bg-input hover:text-text-primary text-center transition-colors cursor-pointer"
                  >
                    Skip for Now
                  </button>
                  <Button
                    type="submit"
                    variant="primary"
                    loading={step2Loading}
                    className="flex-1 py-3 shadow-md"
                  >
                    Continue
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* ── STEP 3: API KEYS ── */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 select-none">
                <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                  <Key size={22} />
                </div>
                <div>
                  <h3 className="text-base font-black text-text-primary">Generate Integration Keys</h3>
                  <p className="text-[10px] text-text-secondary font-medium">Create credentials to initialize checkout.</p>
                </div>
              </div>

              {!keysGenerated ? (
                <div className="space-y-5 text-center">
                  <p className="text-xs text-text-secondary leading-relaxed max-w-sm mx-auto">
                    You are almost ready to start accepting payments. Click below to generate your test and production API credentials.
                  </p>
                  <Button
                    onClick={handleGenerateKeys}
                    loading={step3Loading}
                    variant="primary"
                    className="w-full py-3 shadow-md flex items-center justify-center gap-2 select-none"
                  >
                    <Key size={16} />
                    <span>Generate API Keys</span>
                  </Button>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-start gap-2.5 p-3.5 bg-warning/10 border border-warning/20 rounded-xl text-warning text-xs leading-relaxed font-semibold">
                    <AlertTriangle className="shrink-0 mt-0.5" size={16} />
                    <div>
                      <p>Save your secret key now!</p>
                      <p className="text-text-secondary font-medium mt-0.5">
                        It will never be shown again for safety reasons. Copy it now and save it in your server variables.
                      </p>
                    </div>
                  </div>

                  {/* Public Key */}
                  <div className="flex items-center justify-between p-3.5 bg-bg-input/50 border border-border/50 rounded-xl">
                    <div className="space-y-0.5 text-left text-xs">
                      <span className="text-[9px] font-bold text-text-secondary uppercase">Public Key</span>
                      <span className="font-mono text-text-primary font-bold block truncate max-w-[240px]">{publicKey}</span>
                    </div>
                    <button
                      onClick={() => handleCopy(publicKey, 'Public key')}
                      className="p-1.5 rounded-lg border border-border bg-bg-card hover:bg-bg-input text-text-secondary hover:text-text-primary transition-colors focus:outline-none"
                      title="Copy Public Key"
                    >
                      <Copy size={12} />
                    </button>
                  </div>

                  {/* Secret Key */}
                  {secretKey && (
                    <div className="flex items-center justify-between p-3.5 bg-[#1e1e2e] text-[#cdd6f4] border border-[#2d2d42] rounded-xl font-mono text-xs">
                      <div className="space-y-0.5 text-left">
                        <span className="text-[9px] font-bold text-[#9ca3af] uppercase">Secret Key</span>
                        <span className="font-bold block truncate max-w-[240px]">{secretKey}</span>
                      </div>
                      <button
                        onClick={() => handleCopy(secretKey, 'Secret key')}
                        className="p-1.5 rounded-lg bg-[#2e2e3f] text-[#cdd6f4] border-[#3d3d52] hover:bg-[#3d3d52] hover:text-white transition-colors focus:outline-none"
                        title="Copy Secret Key"
                      >
                        <Copy size={12} />
                      </button>
                    </div>
                  )}

                  <Button
                    onClick={handleCompleteOnboarding}
                    variant="primary"
                    className="w-full py-3 shadow-md bg-accent hover:bg-accent-dark border-0 select-none"
                  >
                    Go to Dashboard
                  </Button>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
