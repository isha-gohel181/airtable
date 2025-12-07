import React, { useState, useCallback } from 'react';
import { cn } from '../../lib/utils';
import { X } from 'lucide-react';

export const Dialog = ({ open, onOpenChange, children }) => {
  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={() => onOpenChange(false)}
      />
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        {children}
      </div>
    </>
  );
};

export const DialogContent = React.forwardRef(({ className, children, onClose }, ref) => (
  <div
    ref={ref}
    className={cn(
      'bg-white rounded-xl shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto',
      className
    )}
  >
    <button
      onClick={onClose}
      className="absolute top-4 right-4 p-1 hover:bg-slate-100 rounded-lg transition-colors"
    >
      <X size={20} className="text-slate-600" />
    </button>
    {children}
  </div>
));
DialogContent.displayName = 'DialogContent';

export const DialogHeader = ({ className, ...props }) => (
  <div className={cn('flex flex-col space-y-1.5 p-6 border-b border-slate-200', className)} {...props} />
);

export const DialogTitle = ({ className, ...props }) => (
  <h2 className={cn('text-lg font-semibold text-slate-900', className)} {...props} />
);

export const DialogDescription = ({ className, ...props }) => (
  <p className={cn('text-sm text-slate-600', className)} {...props} />
);

export const DialogFooter = ({ className, ...props }) => (
  <div className={cn('flex justify-end gap-2 p-6 border-t border-slate-200 bg-slate-50', className)} {...props} />
);
