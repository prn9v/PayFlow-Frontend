'use client';

export default function Card({
  className = '',
  children,
  hover = false,
  ...props
}) {
  return (
    <div
      className={`
        bg-bg-card border border-border rounded-xl shadow-sm
        transition-all duration-200
        ${hover ? 'hover:shadow-md hover:-translate-y-0.5' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}
