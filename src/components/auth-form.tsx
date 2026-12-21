"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useAuth } from "@/context/auth-context";
import { getApiErrorMessage, getGoogleSignInUrl } from "@/lib/auth-api";

type AuthFormMode = "login" | "register";
const dashboardPaths = {
  user: "/dashboard/patient",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
} as const;

const getSafeDestination = (): string => {
  const requestedPath = new URLSearchParams(window.location.search).get("next");

  if (
    !requestedPath ||
    !requestedPath.startsWith("/") ||
    requestedPath.startsWith("//") ||
    requestedPath.includes("\\")
  ) return "/dashboard";
  const destination = new URL(requestedPath, window.location.origin);
  return destination.origin === window.location.origin
    ? `${destination.pathname}${destination.search}${destination.hash}`
    : "/dashboard";
};

export function AuthForm({ mode }: { mode: AuthFormMode }) {
  const router = useRouter();
  const { signIn, signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isRegistration = mode === "register";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (isRegistration) {
      if (!name.trim()) {
        setError("Enter your full name.");
        return;
      }

      if (password.length < 6 || !/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
        setError(
          "Use at least 6 characters, including an uppercase and a lowercase letter.",
        );
        return;
      }

      if (password !== confirmPassword) {
        setError("The passwords do not match.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const signedInUser = isRegistration
        ? await signUp(name.trim(), email.trim(), password)
        : await signIn(email.trim(), password);
      const destination = getSafeDestination();
      const requestedDashboardDestination =
        destination === "/dashboard" ||
        (destination.startsWith("/dashboard/") &&
          destination !== dashboardPaths[signedInUser.role] &&
          destination !== `${dashboardPaths[signedInUser.role]}/`)
          ? dashboardPaths[signedInUser.role]
          : destination;
      router.replace(requestedDashboardDestination);
    } catch (authError) {
      setError(getApiErrorMessage(authError));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsSubmitting(true);

    try {
      const callbackURL = new URL(
        getSafeDestination(),
        window.location.origin,
      ).toString();
      const providerUrl = await getGoogleSignInUrl(callbackURL);
      window.location.assign(providerUrl);
    } catch (authError) {
      setError(getApiErrorMessage(authError));
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-9">
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-teal-800"
          href="/"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-700 text-sm font-bold text-white"
          >
            C
          </span>
          CareSync
        </Link>

        <h1 className="mt-8 text-2xl font-semibold tracking-tight text-slate-950">
          {isRegistration ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {isRegistration
          ? "Create a patient account to get started with CareSync."
            : "Sign in to continue to your CareSync account."}
        </p>

        <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
          {isRegistration && (
            <label className="block text-sm font-medium text-slate-700">
              Full name
              <input
                autoComplete="name"
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                maxLength={100}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                required
                value={name}
              />
            </label>
          )}

          <label className="block text-sm font-medium text-slate-700">
            Email address
            <input
              autoComplete="email"
              className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              autoComplete={isRegistration ? "new-password" : "current-password"}
              className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
              minLength={isRegistration ? 6 : undefined}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 6 characters"
              required
              type="password"
              value={password}
            />
            {isRegistration && (
              <span className="mt-2 block text-xs leading-5 text-slate-500">
                Use at least 6 characters, including uppercase and lowercase
                letters.
              </span>
            )}
          </label>

          {isRegistration && (
            <label className="block text-sm font-medium text-slate-700">
              Confirm password
              <input
                autoComplete="new-password"
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                minLength={6}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter your password"
                required
                type="password"
                value={confirmPassword}
              />
            </label>
          )}

          {error && (
            <p
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              role="alert"
            >
              {error}
            </p>
          )}

          {isRegistration && (
            <p className="rounded-xl bg-teal-50 px-4 py-3 text-xs leading-5 text-teal-900">
              New accounts are patient accounts. Doctors can apply to join after signing in; administrator approval is required before doctor access is enabled.
            </p>
          )}

          <button
            className="flex w-full items-center justify-center rounded-xl bg-teal-700 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-700/20 disabled:cursor-wait disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting
              ? isRegistration
                ? "Creating account…"
                : "Signing in…"
              : isRegistration
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-4" aria-hidden="true">
          <span className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
            or
          </span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>
        <button
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-teal-700/10 disabled:cursor-wait disabled:opacity-60"
          disabled={isSubmitting}
          onClick={() => void handleGoogleSignIn()}
          type="button"
        >
          <span
            aria-hidden="true"
            className="flex size-5 items-center justify-center rounded-full border border-slate-200 text-sm font-bold text-blue-600"
          >
            G
          </span>
          {isSubmitting ? "Connecting to Google…" : "Continue with Google"}
        </button>

        <p className="mt-7 text-center text-sm text-slate-600">
          {isRegistration ? "Already have an account?" : "New to CareSync?"}{" "}
          <Link
            className="font-semibold text-teal-800 underline-offset-4 hover:underline"
            onClick={(event) => {
              const next = new URLSearchParams(window.location.search).get("next");
              if (!next) return;
              event.preventDefault();
              router.push(`${isRegistration ? "/login" : "/register"}?next=${encodeURIComponent(next)}`);
            }}
            href={isRegistration ? "/login" : "/register"}
          >
            {isRegistration ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
