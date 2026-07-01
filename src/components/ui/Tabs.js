'use client';

export default function Tabs({
  tabs = [],
  activeTab,
  onTabChange,
  children,
  className = '',
}) {
  return (
    <div className={`w-full flex flex-col gap-4 ${className}`}>
      {/* Tab bar header */}
      <div className="flex border-b border-border overflow-x-auto scrollbar-none select-none">
        {tabs.map((tab) => {
          const isActive = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onTabChange(tab.key)}
              className={`
                px-5 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition-all duration-200 cursor-pointer
                ${
                  isActive
                    ? 'border-primary text-primary font-bold'
                    : 'border-transparent text-text-secondary hover:text-text-primary hover:border-border'
                }
              `}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {/* Content panel */}
      {children && <div className="w-full">{children}</div>}
    </div>
  );
}
