'use client';

import { Loader2 } from 'lucide-react';

const variantClasses = {
  primary:
    'bg-primary text-white hover:bg-primary-dark shadow-sm hover:shadow-md',
  secondary:
    'bg-bg-card text-text-primary border border-border hover:bg-bg-input',
  outline:
    'border-2 border-primary text-primary bg-transparent hover:bg-primary hover:text-white',
  danger: 'bg-danger text-white hover:opacity-90 shadow-sm hover:shadow-md',
  ghost: 'bg-transparent text-text-primary hover:bg-bg-input',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-lg gap-2',
  lg: 'px-7 py-3 text-base rounded-xl gap-2.5',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  children,
  onClick,
  type = 'button',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={`
        inline-flex items-center justify-center font-semibold
        transition-all duration-200 cursor-pointer
        focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-bg
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variantClasses[variant] || variantClasses.primary}
        ${sizeClasses[size] || sizeClasses.md}
        ${className}
      `}
      {...props}
    >
      {loading && (
        <Loader2
          className="animate-spin shrink-0"
          size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16}
        />
      )}
      {children}
    </button>
  );
}
