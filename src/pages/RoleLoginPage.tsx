import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getHomeRouteForRole } from '../components/ProtectedRoute';

const PORTAL_LABELS: Record<string, string> = {
  command: 'Executive Command',
  dgi: 'Executive Command',
  hr: 'HR & Outreach',
  finance: 'Finance & Registrations',
  dept: 'Department Director',
};

interface LocationState {
  from?: string;
  deptName?: string;
}

export const RoleLoginPage: React.FC = () => {
  const { role: portalParam } = useParams<{ role?: string }>();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;
  const { currentUser, login } = useApp();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const portalTitle =
    state?.deptName || (portalParam && PORTAL_LABELS[portalParam]) || 'Internal Portal';

  useEffect(() => {
    if (currentUser) {
      navigate(getHomeRouteForRole(currentUser.role, currentUser.department), { replace: true });
    }
  }, [currentUser, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const result = await login(username, password);
    setSubmitting(false);

    if (result.ok && result.user) {
      if (state?.from && result.user.role === 'dgi') {
        navigate(state.from, { replace: true });
      } else {
        navigate(getHomeRouteForRole(result.user.role, result.user.department), { replace: true });
      }
    } else {
      setError(result.error || 'Invalid username or password.');
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F6F3EB]">
      {/* Left Brand Column */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#222B15] text-[#F4EFE2] flex-col justify-between p-12 border-r border-[#B89242]/35">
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
            className="w-14 h-14 rounded-lg object-cover ring-1 ring-[#C9A457]/50 mb-5"
          />
          <div className="font-serif text-2xl font-semibold text-white">
            APS MUN <span className="text-[#DEC07A]">VIII</span>
          </div>
          <div className="w-10 h-0.5 bg-[#B89242] my-3.5" />
          <div className="text-sm text-[#C7CEBC]">{portalTitle}</div>
        </div>

        <div className="text-xs font-mono text-[#9BA38E]">APS NMC · Internal Operations</div>
      </aside>

      {/* Right Login Form */}
      <main className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm space-y-5">
          <Link
            to="/"
            className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium text-[#5E6458] hover:text-[#1C2118]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </Link>

          <h1 className="font-serif text-2xl font-semibold text-[#1C2118]">
            Sign in — {portalTitle}
          </h1>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-md border border-[#E2DAC9] p-6 space-y-4"
          >
            {error && (
              <div className="flex items-start gap-2 p-2.5 rounded border border-[#8C2327]/30 bg-[#FBF0F0] text-xs text-[#8C2327]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#3C4233] mb-1.5">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. dgi.admin, dir.media, dir.admin"
                autoComplete="username"
                className="w-full px-3 py-2 rounded border border-[#D8CEB6] bg-white text-sm font-mono focus:outline-none focus:border-[#364620]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3C4233] mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full px-3 py-2 rounded border border-[#D8CEB6] bg-white text-sm focus:outline-none focus:border-[#364620]"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded bg-[#222B15] hover:bg-[#364620] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};
