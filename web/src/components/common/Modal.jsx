import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import useScrollLock from '../../hooks/useScrollLock';

export default function Modal({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  bottomAction,
  mobileOnly = false, // 모바일에서만 노출할지 (Desktop에서는 렌더링 안 함)
  variant = 'default' // 'default' (full screen mobile) or 'dialog' (centered small popup)
}) {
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
      className={`fixed inset-0 z-[100] flex justify-center transition-colors duration-300 pointer-events-auto
        ${variant === 'dialog' ? 'items-center' : 'items-end lg:items-center'}
        ${isAnimating ? 'bg-black/40 lg:bg-black/40' : 'bg-transparent'}
        ${mobileOnly ? 'lg:hidden' : ''}
      `}
      onClick={onClose}
      onTransitionEnd={handleTransitionEnd}
    >
      {/* Modal Content Box */}
      <div 
        className={`relative flex flex-col shadow-xl transition-all duration-300 ease-out overflow-hidden
          ${variant === 'dialog'
            ? 'bg-white w-[90%] max-w-sm rounded-2xl h-auto'
            : 'bg-gray-50 lg:bg-white w-full h-full lg:h-auto lg:w-11/12 lg:max-w-2xl lg:rounded-2xl'
          }
          ${isAnimating 
            ? (variant === 'dialog' ? 'scale-100 opacity-100 translate-y-0' : 'translate-y-0 lg:scale-100 opacity-100') 
            : (variant === 'dialog' ? 'scale-95 opacity-0 translate-y-0' : 'translate-y-full lg:translate-y-0 lg:scale-95 lg:opacity-0')}
        `}
        onClick={(e) => e.stopPropagation()} // 클릭 이벤트가 백드롭으로 전파되는 것 방지
      >
        {/* Header */}
        {variant === 'dialog' ? (
          <div className="pt-6 px-6 pb-2 shrink-0">
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          </div>
        ) : (
          <div className="flex items-center p-4 bg-white border-b border-gray-100 shrink-0">
            <button 
              onClick={onClose} 
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-gray-800" />
            </button>
            <div className="flex-1 text-center font-bold text-sm lg:text-lg mr-9">
              {title}
            </div>
          </div>
        )}
        
        {/* Body */}
        <div className={
          variant === 'dialog' 
            ? 'overflow-y-auto px-6 pb-6' 
            : 'flex-1 lg:flex-none overflow-y-auto p-4 lg:p-6 pb-28 lg:pb-6 space-y-4 max-h-screen lg:max-h-[70vh]'
        }>
          {children}
        </div>

        {/* Bottom Fixed Action Bar */}
        {bottomAction && (
          <div className="fixed lg:relative bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white flex justify-between items-center z-[110] lg:z-auto">
            {bottomAction}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
