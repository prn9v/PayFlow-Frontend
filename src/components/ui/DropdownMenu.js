'use client';

import { useState, useEffect, useRef } from 'react';

export default function DropdownMenu({ trigger, items = [], className = '' }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      window.addEventListener('click', handleClickOutside);
    }
    return () => window.removeEventListener('click', handleClickOutside);
  }, [isOpen]);

  return (
    <div ref={containerRef} className={`relative inline-block text-left ${className}`}>
      <div onClick={() => setIsOpen((prev) => !prev)} className="cursor-pointer">
        {trigger}
      </div>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-bg-card shadow-lg ring-1 ring-black/5 focus:outline-none z-50 animate-scale-in origin-top-right overflow-hidden">
          <div className="py-1">
            {items.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    item.onClick?.();
                    setIsOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left font-medium transition-colors cursor-pointer
                    ${
                      item.danger
                        ? 'text-danger hover:bg-danger/10'
                        : 'text-text-primary hover:bg-bg-input'
                    }
                  `}
                >
                  {Icon && (
                    <Icon
                      size={16}
                      className={item.danger ? 'text-danger' : 'text-text-secondary'}
                    />
                  )}
                  <span className="flex-1">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
