import React, { forwardRef } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';

const AccordionSection = forwardRef(({
  title,
  sectionNumber,
  status, // 'pending' | 'active' | 'completed'
  summary,
  children,
  onHeaderClick
}, ref) => {
  const isPending = status === 'pending';
  const isActive = status === 'active';
  const isCompleted = status === 'completed';

  return (
    <div 
      ref={ref}
      className={clsx(
        "rounded-2xl border transition-all duration-300 overflow-hidden bg-white scroll-mt-24",
        isActive ? "border-[#F5A623] shadow-md" : "border-gray-200",
        isPending ? "opacity-50" : "opacity-100"
      )}
    >
      <div 
        className={clsx(
          "flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50"
        )}
        onClick={() => {
          if (onHeaderClick) {
            onHeaderClick();
          }
        }}
      >
        <div className="flex items-center gap-3">
          <div className={clsx(
            "flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm shrink-0",
            isCompleted ? "bg-[#F5A623] text-white" : 
            isActive ? "bg-[#FFF4E0] text-[#F5A623]" : "bg-gray-100 text-gray-500"
          )}>
            {isCompleted ? <Check className="w-5 h-5" /> : sectionNumber}
          </div>
          <div>
            <h3 className={clsx(
              "text-lg font-bold",
              (isActive || isCompleted) ? "text-gray-900" : "text-gray-500"
            )}>
              {title}
            </h3>
            {isCompleted && !isActive && summary && (
              <p className="text-sm text-gray-500 mt-1">{summary}</p>
            )}
          </div>
        </div>
        <ChevronDown className={clsx(
          "w-5 h-5 text-gray-400 transition-transform duration-300 shrink-0",
          isActive && "rotate-180"
        )} />
      </div>

      <div 
        className={clsx(
          "grid transition-all duration-300 ease-in-out",
          isActive ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="p-5 pt-0 border-t border-gray-100 mt-2">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
});

export default AccordionSection;
