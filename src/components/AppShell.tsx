import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, RefreshCw, Home, ArrowLeftRight } from 'lucide-react';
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
  headerActions?: React.ReactNode;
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
  headerActions,
  children,
}) => {
  const { currentUser, logout, refreshData, dataLoading } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const activeNavStyle =
    accentColor === 'crimson'
      ? 'bg-white/12 text-white border-l-2 border-[#D9666A]'
      : 'bg-white/12 text-white border-l-2 border-[#C9A457]';

  const currentNavLabel =
    pageTitle || navItems.find((n) => n.id === activeTab)?.label || panelTitle;

  const roleSwitcherLinks: Array<{ label: string; to: string }> = [];
  if (currentUser?.role === 'hr') {
    roleSwitcherLinks.push(
      { label: 'HR Control', to: '/hr' },
      { label: 'HR Dept Portal', to: '/dept/hr' }
    );
  } else if (currentUser?.role === 'finance') {
    roleSwitcherLinks.push(
      { label: 'Finance & Reg', to: '/finance' },
      { label: 'Finance Dept Portal', to: '/dept/finance' }
    );
  } else if (currentUser?.role === 'dgi') {
    roleSwitcherLinks.push(
      { label: 'Command', to: '/command' },
      { label: 'HR', to: '/hr' },
      { label: 'Finance', to: '/finance' }
    );
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#222B15] text-[#F4EFE2]">
      {/* Brand */}
      <div className="px-4 py-4 border-b border-white/10 flex items-center gap-3">
        <img
          src="/apsmun-logo.png"
          alt="APS MUN VIII"
          className="w-8 h-8 rounded object-cover ring-1 ring-[#C9A457]/45 shrink-0"
        />
        <div className="min-w-0">
          <div className="font-serif text-sm font-semibold text-white leading-tight">
            APS MUN <span className="text-[#DEC07A]">VIII</span>
          </div>
          <div className="text-[11px] text-[#AEB6A2] truncate">{panelTitle}</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded text-xs font-medium transition-colors duration-150 cursor-pointer ${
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
                  className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded font-semibold ${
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
      <div className="p-3 border-t border-white/10 space-y-2">
        {currentUser && (
          <div className="px-1">
            <div className="text-xs font-medium text-[#E8E4D8] truncate">
              {currentUser.displayName}
            </div>
            <div className="text-[10px] font-mono text-[#9BA38E] truncate">
              {currentUser.username} · {currentUser.role.toUpperCase()}
            </div>
          </div>
        )}
        <div className="grid grid-cols-2 gap-1.5">
          <Link
            to="/"
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded text-xs font-medium text-[#E8E4D8] bg-white/8 hover:bg-white/14 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Hub
          </Link>
          <button
            onClick={() => void handleLogout()}
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded text-xs font-medium text-[#E8E4D8] bg-white/8 hover:bg-[#8C2327] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F3EB] text-[#1C2118]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-56 shrink-0 sticky top-0 h-screen print:hidden">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex print:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative w-60 max-w-[80vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-[#F6F3EB]/95 backdrop-blur-xs border-b border-[#E2DAC9] print:hidden">
          <div className="px-4 sm:px-6 h-13 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-1.5 rounded border border-[#E2DAC9] bg-white text-[#1C2118] cursor-pointer"
                aria-label="Toggle navigation"
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
              <h1 className="font-serif text-base font-semibold text-[#1C2118] truncate">
                {currentNavLabel}
              </h1>
              {readOnly && (
                <span className="px-2 py-0.5 rounded border border-[#B89242]/50 bg-[#FBF6E8] text-[10px] font-mono uppercase tracking-wider font-semibold text-[#8F6E2A]">
                  Read Only
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {roleSwitcherLinks.length > 0 && (
                <div className="hidden sm:flex items-center gap-1 bg-white border border-[#E2DAC9] rounded p-0.5">
                  <ArrowLeftRight className="w-3 h-3 text-[#5E6458] ml-1.5 mr-0.5" />
                  {roleSwitcherLinks.map((link) => {
                    const active = location.pathname === link.to;
                    return (
                      <Link
                        key={link.to}
                        to={link.to}
                        className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                          active
                            ? 'bg-[#222B15] text-white'
                            : 'text-[#5E6458] hover:text-[#1C2118]'
                        }`}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                </div>
              )}

              {headerActions}

              <button
                onClick={() => void refreshData()}
                disabled={dataLoading}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium text-[#1C2118] bg-white border border-[#E2DAC9] hover:border-[#C5BA9F] transition-colors cursor-pointer disabled:opacity-50"
                title="Refresh data"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Sync</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto print:p-0 print:max-w-none">
          {children}
        </main>
      </div>
    </div>
  );
};
