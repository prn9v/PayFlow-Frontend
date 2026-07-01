"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthLayout from "@/components/layout/AuthLayout";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Email is invalid";
    }
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);

    try {
      // Step 1: Login
      await api.post(
        "/api/auth/login",
        {
          email,
          password,
        },
      );

      // Set client-side cookie so Next.js middleware knows we are authenticated
      document.cookie = "payflow_token=authenticated; path=/; max-age=86400; SameSite=Lax";

      // Step 2: Fetch current user and sync context
      const user = await refreshUser();
      console.log("meRes: ", user);

      // Step 3: Store user in localStorage
      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      toast.success("Logged in successfully!");

      // Step 4: Redirect based on role
      const role = user?.role;

      if (role === "ADMIN") {
        router.push("/admin/dashboard");
      } else if (role === "CUSTOMER") {
        router.push("/customer/payments");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    toast.warning("Please contact support to reset your password.");
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-text-primary">Welcome back</h2>
          <p className="text-sm text-text-secondary">
            Log in to manage your account and accept payments.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            id="login-email"
            placeholder="e.g. merchant@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            required
          />

          <Input
            label="Password"
            type="password"
            id="login-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            required
          />

          {/* Remember me + Forgot password */}
          <div className="flex items-center justify-between text-xs select-none">
            <label className="flex items-center gap-2 font-semibold text-text-secondary cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded text-primary border-border focus:ring-primary focus:ring-offset-bg"
              />
              <span>Remember me</span>
            </label>
            <a
              href="#"
              onClick={handleForgotPassword}
              className="font-semibold text-primary hover:text-primary-dark transition-colors"
            >
              Forgot password?
            </a>
          </div>

          <Button
            type="submit"
            variant="primary"
            loading={loading}
            className="w-full shadow-md py-3 mt-2"
          >
            Log In
          </Button>
        </form>

        {/* Footer Link */}
        <div className="text-center text-sm font-semibold text-text-secondary">
          Don't have an account?{" "}
          <Link
            href="/signup"
            className="text-primary hover:text-primary-dark transition-colors"
          >
            Sign up
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
