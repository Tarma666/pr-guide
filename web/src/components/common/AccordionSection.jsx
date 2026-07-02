import React, { forwardRef } from 'react';
import { Check } from 'lucide-react';
import { clsx } from 'clsx';

const AccordionSection = forwardRef(({
  title,
  sectionNumber,
  status, // 'pending' | 'active' | 'completed'
  isValid,
  children,
  onHeaderClick
}, ref) => {
  const isPending = status === 'pending';
  const isActive = status === 'active';
  const isCompleted = isValid || status === 'completed';

  const handleInteract = () => {
    if (!isActive && onHeaderClick) {
      onHeaderClick();
    }
  };

  return (
    <div 
      ref={ref}
      onClickCapture={handleInteract}
      onFocusCapture={handleInteract}
      className={clsx(
        "rounded-2xl border transition-all duration-300 overflow-hidden bg-white scroll-mt-24",
        isActive ? "border-[#F5A623] shadow-md" : "border-gray-200"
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
          </div>
        </div>
      </div>

      <div className="p-5 border-t border-gray-100">
        {children}
      </div>
    </div>
  );
});

export default AccordionSection;
