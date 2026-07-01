'use client';

import Button from './Button';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 border border-dashed border-border rounded-2xl bg-bg-card shadow-sm max-w-lg mx-auto my-6 animate-fade-in">
      {Icon && (
        <div className="p-4 rounded-full bg-primary/10 text-primary mb-5 shadow-inner">
          <Icon className="w-10 h-10" />
        </div>
      )}
      {title && (
        <h3 className="text-lg font-bold text-text-primary mb-2">{title}</h3>
      )}
      {description && (
        <p className="text-sm text-text-secondary max-w-sm mb-6 leading-relaxed">
          {description}
        </p>
      )}
      {action && onAction && (
        <Button variant="primary" onClick={onAction} className="shadow-md">
          {action}
        </Button>
      )}
    </div>
  );
}
