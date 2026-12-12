import { LogOut } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCurrentUser, useLogout } from '../../features/auth/hooks/use-auth';

export function AppHeader() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const logout = useLogout();

  if (pathname === '/login' || pathname === '/register') {
    return null;
  }

  function handleLogout() {
    logout.mutate(undefined, {
      onSuccess: () => navigate('/login', { replace: true }),
    });
  }

  return (
    <header className="sticky top-0 z-40 h-18 border-b border-white/10 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6">
        <Link to="/dashboard" className="text-lg font-semibold tracking-tight">
          KnowFlow<span className="text-indigo-400"> AI</span>
        </Link>

        <div className="flex min-w-0 items-center gap-4">
          <span className="hidden max-w-48 truncate text-sm text-slate-400 sm:block">
            {user?.displayName ?? user?.email ?? 'Workspace'}
          </span>

          <button
            type="button"
            onClick={handleLogout}
            disabled={logout.isPending}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut size={16} aria-hidden="true" />
            <span>{logout.isPending ? 'Signing out…' : 'Sign out'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}