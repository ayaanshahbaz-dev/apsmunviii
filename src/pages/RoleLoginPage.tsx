import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { DEMO_CREDENTIALS, useApp } from '../context/AppContext';
import type { UserRole } from '../types';

interface RoleLoginPageProps {
  role: UserRole;
}

const ROLE_CONFIG: Record<
  UserRole,
  { title: string; targetPath: string; buttonBg: string }
> = {
  dgi: {
    title: 'DGI Admin',
    targetPath: '/dgi',
    buttonBg: 'bg-[#222B15] hover:bg-[#364620]',
  },
  hr: {
    title: 'HR & Outreach',
    targetPath: '/hr',
    buttonBg: 'bg-[#364620] hover:bg-[#222B15]',
  },
  finance: {
    title: 'Finance & Registrations',
    targetPath: '/finance',
    buttonBg: 'bg-[#8C2327] hover:bg-[#6D181C]',
  },
};

export const RoleLoginPage: React.FC<RoleLoginPageProps> = ({ role }) => {
  const { login } = useApp();
  const navigate = useNavigate();
  const config = ROLE_CONFIG[role];
  const demoCred = DEMO_CREDENTIALS[role];

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = login(role, username, password);
    if (result.ok) {
      navigate(config.targetPath);
    } else {
      setError('Invalid username or password');
    }
  };

  const handleQuickFill = () => {
    setUsername(demoCred.username);
    setPassword(demoCred.password);
    setError('');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F6F3EB]">
      {/* Left Brand Column */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#222B15] text-[#F4EFE2] flex-col justify-between p-14 border-r border-[#B89242]/35">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#C5CCB8] hover:text-white transition-colors w-fit"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to portals
        </Link>

        <div className="max-w-xs">
          <img
            src="/apsmun-logo.png"
            alt="APS MUN VIII"
            className="w-16 h-16 rounded-2xl object-cover ring-1 ring-[#C9A457]/50 mb-5"
          />
          <div className="font-serif text-3xl font-semibold text-white">
            APS MUN <span className="text-[#DEC07A]">VIII</span>
          </div>
          <div className="w-10 h-0.5 bg-[#B89242] my-4" />
          <p className="text-sm text-[#C7CEBC]">{config.title}</p>
        </div>

        <div className="text-xs text-[#9BA38E]">Role-based access · Demo prototype</div>
      </aside>

      {/* Right Login Form */}
      <main className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm space-y-6">
          <Link
            to="/"
            className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium text-[#5E6458] hover:text-[#1C2118]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </Link>

          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-semibold text-[#1C2118]">
              Sign in to {config.title}
            </h1>
            <p className="text-xs text-[#5E6458]">Authorized personnel only</p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-[#E2DAC9] p-6 space-y-4 shadow-xs"
          >
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-[#FBF0F0] text-xs text-[#8C2327]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#3C4233] mb-1.5">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={demoCred.username}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD4C2] bg-[#FAF8F3] text-sm focus:outline-none focus:ring-2 focus:ring-[#364620]/20 focus:border-[#364620]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3C4233] mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD4C2] bg-[#FAF8F3] text-sm focus:outline-none focus:ring-2 focus:ring-[#364620]/20 focus:border-[#364620]"
              />
            </div>

            <button
              type="submit"
              className={`w-full py-2.5 rounded-lg text-white text-sm font-medium transition-colors duration-150 cursor-pointer ${config.buttonBg}`}
            >
              Sign in
            </button>

            <div className="pt-2 border-t border-[#EDE7DA] flex items-center justify-between text-xs">
              <span className="font-mono text-[#6F7568]">{demoCred.username}</span>
              <button
                type="button"
                onClick={handleQuickFill}
                className="font-medium text-[#364620] hover:underline cursor-pointer"
              >
                Fill demo login
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
