import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import useScrollLock from '../../hooks/useScrollLock';

export default function BottomSheet({ isOpen, onClose, title, children }) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimating, setIsAnimating] = useState(false);
  
  useScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimating(true);
        });
      });
    } else {
      setIsAnimating(false);
    }
  }, [isOpen]);

  const handleTransitionEnd = (e) => {
    // 내부 요소의 transitionEnd 이벤트 버블링 방지
    if (e.target === e.currentTarget && !isOpen) {
      setShouldRender(false);
    }
  };

  if (!shouldRender) return null;

  return createPortal(
    <div 
      className={`fixed inset-0 z-[100] flex flex-col justify-end transition-colors duration-300 pointer-events-auto
        ${isAnimating ? 'bg-black/50' : 'bg-transparent'}
      `}
      onClick={onClose}
      onTransitionEnd={handleTransitionEnd}
    >
      <div 
        className={`w-full bg-white rounded-t-2xl shadow-xl flex flex-col transition-transform duration-300 ease-out max-h-[85vh]
          ${isAnimating ? 'translate-y-0' : 'translate-y-full'}
        `}
        onClick={(e) => e.stopPropagation()} // 클릭 이벤트가 백드롭으로 전파되는 것 방지
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100 shrink-0">
          <div className="flex-1 text-lg font-bold text-gray-900 truncate pr-4">
            {title}
          </div>
          <button 
            onClick={onClose} 
            className="p-2 -mr-2 rounded-full hover:bg-gray-100 transition-colors shrink-0"
          >
            <X className="w-6 h-6 text-gray-800" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
