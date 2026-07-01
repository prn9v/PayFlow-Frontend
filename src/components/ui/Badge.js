'use client';

const variantClasses = {
  success: 'bg-accent/10 text-accent border border-accent/25',
  active: 'bg-accent/10 text-accent border border-accent/25',
  pending: 'bg-warning/10 text-warning border border-warning/25',
  failed: 'bg-danger/10 text-danger border border-danger/25',
  cancelled: 'bg-text-secondary/10 text-text-secondary border border-text-secondary/25',
  processing: 'bg-blue-500/10 text-blue-500 border border-blue-500/25',
  refunded: 'bg-purple-500/10 text-purple-500 border border-purple-500/25',
  info: 'bg-primary/10 text-primary border border-primary/25',
};

export default function Badge({
  variant = 'info',
  className = '',
  children,
  ...props
}) {
  const normVariant = variant?.toLowerCase();
  const selectedClass = variantClasses[normVariant] || variantClasses.info;

  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide
        ${selectedClass}
        ${className}
      `}
      {...props}
    >
      {children}
    </span>
  );
}
