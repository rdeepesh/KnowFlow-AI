import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthShell } from "../../../components/auth/auth-shell";
import { PasswordField } from "../../../components/ui/password-field";
import { getApiErrorMessage } from "../../../lib/api/get-api-error-message";
import { useRegister } from "../hooks/use-auth";

const inputClassName =
  "h-12 w-full rounded-xl border border-edge bg-ink px-4 text-sm text-text outline-none transition placeholder:text-dim/70 focus:border-brand focus:ring-2 focus:ring-brand/20";

export function RegisterPage() {
  const navigate = useNavigate();
  const register = useRegister();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nameError, setNameError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = displayName.trim();

    if (!trimmedName) {
      setNameError("Please enter your name.");
      return;
    }

    setNameError("");

    register.mutate(
      { displayName: trimmedName, email, password },
      {
        onSuccess: () => navigate("/login"),
      },
    );
  }

  return (
    <AuthShell
      title="Create your account"
      description="Set up your private workspace to get started."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand-soft transition hover:text-white"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="grid gap-5">
        <label
          htmlFor="name"
          className="grid gap-2 text-sm font-semibold text-text"
        >
          Display name
          <input
            id="name"
            name="name"
            autoComplete="name"
            placeholder="Your name"
            value={displayName}
            onChange={(event) => {
              setDisplayName(event.target.value);
              if (nameError) setNameError("");
            }}
            required
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? "name-error" : undefined}
            className={inputClassName}
          />
        </label>

        {nameError && (
          <p id="name-error" role="alert" className="-mt-3 text-sm text-amber">
            {nameError}
          </p>
        )}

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
            className={inputClassName}
          />
        </label>

        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          placeholder="Create a password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        {register.isError && (
          <p role="alert" className="text-sm text-amber">
            {getApiErrorMessage(register.error)}
          </p>
        )}

        <button
          type="submit"
          disabled={register.isPending}
          className="mt-2 h-13 cursor-pointer rounded-xl bg-brand-btn text-[15px] font-semibold text-white shadow-[0_10px_30px_rgba(116,103,255,0.35)] transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-brand-soft focus:ring-offset-2 focus:ring-offset-panel disabled:cursor-not-allowed disabled:opacity-60"
        >
          {register.isPending ? "Creating account…" : "Create account →"}
        </button>
      </form>
    </AuthShell>
  );
}
