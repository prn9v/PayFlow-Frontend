'use client';

export default function DateRangePicker({
  startDate = '',
  endDate = '',
  onStartDateChange,
  onEndDateChange,
  className = '',
}) {
  return (
    <div className={`flex flex-wrap items-center gap-3 bg-bg-card p-2 border border-border rounded-xl shadow-sm ${className}`}>
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary select-none px-1">
          From
        </span>
        <input
          type="date"
          value={startDate}
          onChange={(e) => onStartDateChange?.(e.target.value)}
          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-border bg-bg-input text-text-primary focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all duration-150"
        />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary select-none px-1">
          To
        </span>
        <input
          type="date"
          value={endDate}
          onChange={(e) => onEndDateChange?.(e.target.value)}
          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-border bg-bg-input text-text-primary focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all duration-150"
        />
      </div>
    </div>
  );
}
