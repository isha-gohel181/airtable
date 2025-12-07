import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';
import { ChevronDown } from 'lucide-react';

export const Dropdown = ({ trigger, children, align = 'left', className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <div onClick={() => setIsOpen(!isOpen)}>
        {trigger}
      </div>
      {isOpen && (
        <div
          className={cn(
            'absolute top-full mt-2 min-w-[200px] bg-white rounded-lg border border-slate-200 shadow-lg py-1 z-50',
            align === 'right' ? 'right-0' : 'left-0',
            className
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
};

export const DropdownItem = ({ children, onClick, className, disabled = false }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={cn(
      'w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
      className
    )}
  >
    {children}
  </button>
);

export const DropdownDivider = () => <div className="h-px bg-slate-200 my-1" />;

export const Tooltip = ({ content, children, side = 'top' }) => {
  const [isVisible, setIsVisible] = useState(false);

  const positionClass = {
    top: 'bottom-full mb-2',
    bottom: 'top-full mt-2',
    left: 'right-full mr-2',
    right: 'left-full ml-2',
  }[side];

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
      >
        {children}
      </div>
      {isVisible && (
        <div className={cn('absolute', positionClass, 'bg-slate-900 text-white px-3 py-2 rounded-lg text-xs whitespace-nowrap z-50')}>
          {content}
        </div>
      )}
    </div>
  );
};
