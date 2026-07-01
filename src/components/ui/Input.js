'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Input({
  label,
  type = 'text',
  error,
  placeholder,
  value,
  onChange,
  required = false,
  disabled = false,
  className = '',
  id,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

  const isPassword = type === 'password';
  const renderType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const inputClasses = `
    w-full px-4 py-2.5 text-sm rounded-lg border bg-bg-input text-text-primary border-border
    placeholder-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary
    transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed
    ${error ? 'border-danger focus:ring-danger/50 focus:border-danger' : ''}
    ${isPassword ? 'pr-11' : ''}
  `;

  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold uppercase tracking-wider text-text-secondary"
        >
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </label>
      )}

      <div className="relative w-full">
        {type === 'textarea' ? (
          <textarea
            id={inputId}
            value={value}
            onChange={onChange}
            disabled={disabled}
            placeholder={placeholder}
            required={required}
            className={`${inputClasses} min-h-[100px] resize-y`}
            {...props}
          />
        ) : (
          <input
            id={inputId}
            type={renderType}
            value={value}
            onChange={onChange}
            disabled={disabled}
            placeholder={placeholder}
            required={required}
            className={inputClasses}
            {...props}
          />
        )}

        {isPassword && !disabled && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary transition-colors focus:outline-none"
            tabIndex={-1}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>

      {error && (
        <p className="text-xs font-medium text-danger animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
}
