export function Tabs({ tabs = [], activeTab, onChange, rightSlot }) {
  return (
    <div className="flex items-center justify-between border-b border-[#E2E5E9] px-5">
      <div className="flex items-center gap-6" role="tablist">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={`relative py-3 text-[13px] transition-colors cursor-pointer ${
                isActive
                  ? 'font-semibold text-[#236186]'
                  : 'font-medium text-[#64748B] hover:text-[#17212B]'
              }`}
            >
              {tab.label}
              {isActive && (
                <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-t bg-[#468AB5]" />
              )}
            </button>
          );
        })}
      </div>
      {rightSlot && <div className="py-2">{rightSlot}</div>}
    </div>
  );
}
