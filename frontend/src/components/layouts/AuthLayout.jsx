import React, { memo } from 'react';
import { cn } from '../../lib/utils';

const AuthLayout = memo(({ children, title, description }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 mb-4">
            <span className="text-white font-bold text-lg">✓</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{title}</h1>
          <p className="text-slate-600">{description}</p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6">
          {children}
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-slate-600 mt-6">
          Built with care for form builders
        </p>
      </div>
    </div>
  );
});

AuthLayout.displayName = 'AuthLayout';

export default AuthLayout;
