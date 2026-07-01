'use client';

import { Skeleton } from './Skeleton';
import EmptyState from './EmptyState';
import Button from './Button';
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react';

export default function Table({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No data available',
  emptyIcon = Inbox,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
}) {
  const showPagination = totalPages > 1;

  if (loading) {
    return (
      <div className="w-full overflow-hidden border border-border rounded-xl bg-bg-card">
        <div className="flex gap-4 p-4 border-b border-border bg-bg-sidebar">
          {columns.map((col, idx) => (
            <div key={`h-sk-${idx}`} className="flex-1">
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
        <div className="flex flex-col">
          {Array.from({ length: 5 }).map((_, rIdx) => (
            <div
              key={`r-sk-${rIdx}`}
              className="flex gap-4 p-4 border-b border-border last:border-0 items-center"
            >
              {columns.map((_, cIdx) => (
                <div key={`c-sk-${rIdx}-${cIdx}`} className="flex-1">
                  <Skeleton className="h-5 w-[85%]" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title="Empty List"
        description={emptyMessage}
      />
    );
  }

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Table Container */}
      <div className="w-full overflow-x-auto border border-border rounded-xl bg-bg-card shadow-sm">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-bg-sidebar border-b border-border text-xs font-semibold uppercase tracking-wider text-text-secondary select-none">
              {columns.map((col) => (
                <th key={col.key} className="px-6 py-4 font-semibold">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-text-primary">
            {data.map((row, rIdx) => (
              <tr
                key={row.id || row.paymentId || row.refundId || `r-${rIdx}`}
                className="hover:bg-bg-input/30 transition-colors"
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-6 py-4 font-medium whitespace-nowrap">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {showPagination && onPageChange && (
        <div className="flex items-center justify-between px-2 py-1 select-none">
          <div className="text-xs font-medium text-text-secondary">
            Page <span className="font-semibold text-text-primary">{currentPage}</span> of{' '}
            <span className="font-semibold text-text-primary">{totalPages}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="py-1.5 px-3"
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </Button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                // Simple display check for too many pages
                if (
                  pageNum === 1 ||
                  pageNum === totalPages ||
                  Math.abs(pageNum - currentPage) <= 1
                ) {
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? 'primary' : 'ghost'}
                      size="sm"
                      onClick={() => onPageChange(pageNum)}
                      className={`w-8 h-8 p-0 rounded-lg text-xs ${
                        currentPage === pageNum ? 'shadow-sm' : ''
                      }`}
                    >
                      {pageNum}
                    </Button>
                  );
                } else if (
                  pageNum === 2 ||
                  pageNum === totalPages - 1
                ) {
                  return (
                    <span key={`dots-${pageNum}`} className="text-text-secondary px-1 text-xs">
                      ...
                    </span>
                  );
                }
                return null;
              })}
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="py-1.5 px-3"
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
