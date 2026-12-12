import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthShell } from "../../../components/auth/auth-shell";
import { TextField } from "../../../components/ui/text-field";
import { useLogin } from "../hooks/use-auth";
import { PasswordField } from "../../../components/ui/password-field";
import { LogIn } from "lucide-react";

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
            className="font-medium text-indigo-300 hover:text-indigo-200"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="grid gap-5">
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <button
          type="submit"
          disabled={login.isPending}
          className="mt-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-500 px-4 py-3 font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogIn size={18} aria-hidden="true" />
          {login.isPending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthShell>
  );
}
