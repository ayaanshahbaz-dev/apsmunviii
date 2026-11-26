import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, RotateCcw, Home } from 'lucide-react';
import { useApp } from '../context/AppContext';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number | string;
  badgeVariant?: 'crimson' | 'gold' | 'olive';
}

interface AppShellProps {
  panelTitle: string;
  pageTitle?: string;
  accentColor?: 'olive' | 'crimson' | 'gold';
  navItems: NavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  readOnly?: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  panelTitle,
  pageTitle,
  accentColor = 'olive',
  navItems,
  activeTab,
  onTabChange,
  readOnly = false,
  children,
}) => {
  const { currentUser, logout, resetDemoData } = useApp();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleReset = () => {
    if (window.confirm('Reset all demo data back to initial sample records?')) {
      resetDemoData();
    }
  };

  const activeNavStyle =
    accentColor === 'crimson'
      ? 'bg-white/12 text-white border-l-2 border-[#D9666A]'
      : 'bg-white/12 text-white border-l-2 border-[#C9A457]';

  const currentNavLabel =
    pageTitle || navItems.find((n) => n.id === activeTab)?.label || panelTitle;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#222B15] text-[#F4EFE2]">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center gap-3">
        <img
          src="/apsmun-logo.png"
          alt="APSMUN VIII"
          className="w-9 h-9 rounded-lg object-cover ring-1 ring-[#C9A457]/45 shrink-0"
        />
        <div className="min-w-0">
          <div className="font-serif text-base font-semibold text-white leading-tight">
            APS MUN <span className="text-[#DEC07A]">VIII</span>
          </div>
          <div className="text-xs text-[#AEB6A2] truncate">{panelTitle}</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer ${
                isActive
                  ? activeNavStyle
                  : 'text-[#C8CEBE] hover:bg-white/6 hover:text-white border-l-2 border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <span className={isActive ? 'text-[#DEC07A]' : 'text-[#8F9981]'}>{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && Number(item.badge) > 0 && (
                <span
                  className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-md font-semibold ${
                    item.badgeVariant === 'crimson'
                      ? 'bg-[#8C2327] text-white'
                      : 'bg-[#C9A457]/20 text-[#DEC07A]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/10 space-y-2.5">
        {currentUser && (
          <div className="px-1 text-xs text-[#C7CEBC] truncate">{currentUser.name}</div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Link
            to="/"
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#E8E4D8] bg-white/8 hover:bg-white/14 transition-colors duration-150"
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#F5C5C7] bg-[#8C2327]/40 hover:bg-[#8C2327]/75 transition-colors duration-150 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F3EB]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 max-w-[82vw] h-full shadow-2xl">{sidebarContent}</div>
          <div className="flex-1 bg-black/40" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-[#E2DAC9] px-5 sm:px-8 py-4 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg border border-[#E2DAC9] text-[#1C2118] cursor-pointer"
              aria-label="Menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <h1 className="font-serif text-xl font-semibold text-[#1C2118] truncate">
              {currentNavLabel}
            </h1>
            {readOnly && (
              <span className="px-2 py-0.5 rounded-md bg-[#F4F1E8] text-[#6F7568] text-xs font-medium">
                Read-only
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-block font-mono text-xs text-[#6F7568]">Demo</span>
            <button
              onClick={handleReset}
              title="Reset demo data"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2DAC9] bg-white hover:bg-[#FAF8F3] text-xs font-medium text-[#5E6458] cursor-pointer transition-colors duration-150"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
