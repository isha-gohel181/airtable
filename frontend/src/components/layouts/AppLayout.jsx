import React, { memo, useState } from 'react';
import { Menu, LogOut, Settings, Home, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/button';
import { Dropdown, DropdownItem, DropdownDivider } from '../ui/Dropdown';

const Sidebar = memo(({ isOpen, onToggle }) => {
  const menuItems = [
    { icon: Home, label: 'Dashboard', href: '/dashboard' },
    { icon: FileText, label: 'Forms', href: '/forms' },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 lg:hidden z-30"
          onClick={onToggle}
        />
      )}
      
      <aside className={`
        fixed lg:relative lg:translate-x-0 transition-transform duration-300 z-40
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
        w-64 h-screen bg-white border-r border-slate-200 flex flex-col
      `}>
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-900 to-slate-700 flex items-center justify-center">
              <span className="text-white font-bold text-sm">✓</span>
            </div>
            <span className="font-semibold text-slate-900">FormFlow</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map(({ icon: Icon, label, href }) => (
            <a
              key={href}
              href={href}
              className="flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Icon size={20} />
              <span>{label}</span>
            </a>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <Button variant="outline" size="sm" className="w-full">
            <LogOut size={16} />
            Logout
          </Button>
        </div>
      </aside>
    </>
  );
});

Sidebar.displayName = 'Sidebar';

const TopBar = memo(({ onSidebarToggle }) => {
  const { logout } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-20">
      <button
        onClick={onSidebarToggle}
        className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
      >
        <Menu size={20} />
      </button>

      <div className="flex-1 lg:flex-none" />

      <div className="flex items-center gap-4">
        <Dropdown
          trigger={
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <Settings size={20} />
            </button>
          }
          align="right"
        >
          <DropdownItem onClick={() => window.location.href = '/settings'}>
            Settings
          </DropdownItem>
          <DropdownDivider />
          <DropdownItem onClick={logout}>
            Logout
          </DropdownItem>
        </Dropdown>
      </div>
    </header>
  );
});

TopBar.displayName = 'TopBar';

const AppLayout = memo(({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex-1 flex flex-col">
        <TopBar onSidebarToggle={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
});

AppLayout.displayName = 'AppLayout';

export default AppLayout;
