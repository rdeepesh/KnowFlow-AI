import { LogOut } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCurrentUser, useLogout } from "../../features/auth/hooks/use-auth";
import { Logo } from "../ui/logo";

export function AppHeader() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const logout = useLogout();

  if (pathname === "/login" || pathname === "/register") return null;

  function handleLogout() {
    logout.mutate(undefined, {
      onSuccess: () => navigate("/login", { replace: true }),
    });
  }

  return (
    <header className="sticky top-0 z-40 h-[72px] shrink-0 border-b border-line bg-ink/95 backdrop-blur">
      <div className="flex h-full items-center justify-between px-6 lg:px-20">
        <Link to="/dashboard" aria-label="KnowFlow AI dashboard">
          <Logo />
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          <span className="hidden max-w-48 truncate text-sm text-muted sm:block">
            {user?.displayName ?? user?.email ?? "Workspace"}
          </span>

          <button
            type="button"
            onClick={handleLogout}
            disabled={logout.isPending}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-edge px-4 text-sm font-medium text-text transition hover:border-brand hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut size={16} aria-hidden="true" />
            <span>{logout.isPending ? "Signing out…" : "Sign out"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
