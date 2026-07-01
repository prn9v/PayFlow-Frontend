'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AuthLayout from '@/components/layout/AuthLayout';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';
import { Store, User } from 'lucide-react';
import api from '@/lib/axios';

export default function SignupPage() {
  const router = useRouter();
  const toast = useToast();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('MERCHANT'); // MERCHANT or CUSTOMER
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!firstName.trim()) newErrors.firstName = 'First name is required';
    if (!lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email format is invalid';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    if (!phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[0-9]{10,15}$/.test(phone)) {
      newErrors.phone = 'Phone must be between 10 and 15 digits';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await api.post('/api/auth/register', {
        firstName,
        lastName,
        email,
        password,
        phone,
        role,
      });
      toast.success('Registration successful! Please verify your email.');
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-text-primary">Create an account</h2>
          <p className="text-sm text-text-secondary">
            Get started with PayFlow today. Choose your role below.
          </p>
        </div>

        {/* Role Selector Cards */}
        <div className="grid grid-cols-2 gap-4 select-none">
          <div
            onClick={() => setRole('MERCHANT')}
            className={`cursor-pointer rounded-xl border p-4 flex flex-col gap-2 transition-all duration-200 ${
              role === 'MERCHANT'
                ? 'border-primary bg-primary/5 shadow-sm'
                : 'border-border bg-bg-card hover:bg-bg-input'
            }`}
          >
            <div className={`p-2 rounded-lg w-fit ${role === 'MERCHANT' ? 'bg-primary/20 text-primary' : 'bg-bg-input text-text-secondary'}`}>
              <Store size={20} />
            </div>
            <span className="text-sm font-bold text-text-primary">Merchant</span>
            <span className="text-[10px] text-text-secondary leading-tight">Accept payments for business</span>
          </div>

          <div
            onClick={() => setRole('CUSTOMER')}
            className={`cursor-pointer rounded-xl border p-4 flex flex-col gap-2 transition-all duration-200 ${
              role === 'CUSTOMER'
                ? 'border-primary bg-primary/5 shadow-sm'
                : 'border-border bg-bg-card hover:bg-bg-input'
            }`}
          >
            <div className={`p-2 rounded-lg w-fit ${role === 'CUSTOMER' ? 'bg-primary/20 text-primary' : 'bg-bg-input text-text-secondary'}`}>
              <User size={20} />
            </div>
            <span className="text-sm font-bold text-text-primary">Customer</span>
            <span className="text-[10px] text-text-secondary leading-tight">Pay bills and view transactions</span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              type="text"
              id="signup-firstname"
              placeholder="John"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              error={errors.firstName}
              required
            />
            <Input
              label="Last Name"
              type="text"
              id="signup-lastname"
              placeholder="Doe"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              error={errors.lastName}
              required
            />
          </div>

          <Input
            label="Email Address"
            type="email"
            id="signup-email"
            placeholder="e.g. john.doe@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            required
          />

          <Input
            label="Password"
            type="password"
            id="signup-password"
            placeholder="Min. 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            required
          />

          <Input
            label="Phone Number"
            type="tel"
            id="signup-phone"
            placeholder="e.g. 9876543210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            error={errors.phone}
            required
          />

          <Button
            type="submit"
            variant="primary"
            loading={loading}
            className="w-full shadow-md py-3 mt-2"
          >
            Sign Up
          </Button>
        </form>

        {/* Footer Link */}
        <div className="text-center text-sm font-semibold text-text-secondary">
          Already have an account?{' '}
          <Link
            href="/login"
            className="text-primary hover:text-primary-dark transition-colors"
          >
            Login
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
