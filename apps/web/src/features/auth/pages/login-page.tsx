import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthShell } from "../../../components/auth/auth-shell";
import { PasswordField } from "../../../components/ui/password-field";
import { getApiErrorMessage } from "../../../lib/api/get-api-error-message";
import { useLogin } from "../hooks/use-auth";

export function LoginPage() {
  const navigate = useNavigate();
  const login = useLogin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    login.mutate(
      { email, password },
      {
        onSuccess: () => navigate("/dashboard", { replace: true }),
      },
    );
  }

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to continue to your knowledge workspace."
      footer={
        <>
          New to KnowFlow?{" "}
          <Link
            to="/register"
            className="font-semibold text-brand-soft transition hover:text-white"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="grid gap-5">
        <label
          htmlFor="email"
          className="grid gap-2 text-sm font-semibold text-text"
        >
          Email
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className="h-12 w-full rounded-xl border border-edge bg-ink px-4 text-sm font-normal text-text outline-none transition placeholder:text-dim/70 focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </label>

        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        {login.isError && (
          <p role="alert" className="text-sm text-amber">
            {getApiErrorMessage(login.error)}
          </p>
        )}

        <button
          type="submit"
          disabled={login.isPending}
          className="mt-2 h-13 cursor-pointer rounded-xl bg-brand-btn text-[15px] font-semibold text-white shadow-[0_10px_30px_rgba(116,103,255,0.35)] transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-brand-soft focus:ring-offset-2 focus:ring-offset-panel disabled:cursor-not-allowed disabled:opacity-60"
        >
          {login.isPending ? "Signing in…" : "Sign in →"}
        </button>
      </form>
    </AuthShell>
  );
}
