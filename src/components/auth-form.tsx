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
  const [loginRole, setLoginRole] = useState<"user" | "operator" | "admin">("user");
  const [registrationRole, setRegistrationRole] = useState<"user" | "operator">("user");

  const loginRoleContent = {
    user: {
      label: "Patient",
      subtitle: "Access your appointments, prescriptions, and AI triage",
      email: "patient@caresync.com",
      password: "Patient@1234",
    },
    operator: {
      label: "Doctor / Specialist",
      subtitle: "Manage consultation slots, patient queue, and earnings",
      email: "doctor@caresync.com",
      password: "Doctor@1234",
    },
    admin: {
      label: "Admin",
      subtitle: "Oversee doctor verifications, analytics, and platform transactions",
      email: "admin@caresync.com",
      password: "Admin@1234",
    },
  } as const;

  const fillSelectedAccountCredentials = () => {
    const credentials = loginRoleContent[loginRole];
    setEmail(credentials.email);
    setPassword(credentials.password);
  };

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
      if (isRegistration && registrationRole === "operator") {
        router.replace("/doctor-application");
        return;
      }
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
      const googleDestination =
        isRegistration && registrationRole === "operator"
          ? "/doctor-application"
          : getSafeDestination();
      const callbackURL = new URL(googleDestination, window.location.origin).toString();
      const providerUrl = await getGoogleSignInUrl(callbackURL);
      window.location.assign(providerUrl);
    } catch (authError) {
      setError(getApiErrorMessage(authError));
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-3 py-3 px-4 sm:px-6">
      <section className={`w-full ${isRegistration ? "max-w-xl" : "${isRegistration ? "max-w-xl" : "max-w-xl"}"} rounded-[2rem] border border-amber-900/10 bg-white/95 p-4 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:p-4 dark:border-amber-400/15 dark:bg-[#0D1224]/90 dark:backdrop-blur-xl`}>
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

        {isRegistration ? (
          <>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
              Create your account
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Choose how you will use CareSync.
            </p>

            <div
              aria-label="Registration role"
              className="mt-2 grid grid-cols-2 gap-2"
              role="radiogroup"
            >
              {([
                ["user", "Patient", "Appointments, records, and care"],
                ["operator", "Doctor / Specialist", "Consultations and patient care"],
              ] as const).map(([role, label, description]) => {
                const selected = registrationRole === role;
                return (
                  <button
                    aria-checked={selected}
                    className={`rounded-2xl border p-4 text-left transition focus:outline-none focus:ring-4 focus:ring-teal-700/15 ${
                      selected
                        ? "border-teal-700 bg-teal-50 shadow-sm"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                    key={role}
                    onClick={() => setRegistrationRole(role)}
                    role="radio"
                    type="button"
                  >
                    <span className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold ${selected ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700"}`}>
                      {role === "user" ? "P" : "D"}
                    </span>
                    <span className="block text-sm font-semibold text-slate-950">{label}</span>
                    <span className="mt-2 block text-xs leading-5 text-slate-500">{description}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-2 rounded-xl border border-teal-100 bg-teal-50 px-4 py-3 text-xs leading-5 text-teal-950">
              {registrationRole === "operator"
                ? "Doctors will submit license credentials for admin approval after registration."
                : "Create a patient account to book appointments and manage your care."}
            </div>
          </>
        ) : (
          <>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
              Welcome back
            </h1>

            <div
              aria-label="Sign-in role"
              className="mt-2 grid grid-cols-3 rounded-xl bg-slate-100 p-4"
              role="tablist"
            >
              {(Object.keys(loginRoleContent) as Array<keyof typeof loginRoleContent>).map((role) => {
                const selected = loginRole === role;
                return (
                  <button
                    aria-selected={selected}
                    className={`h-9 rounded-lg px-2 py-3 text-xs font-semibold leading-4 transition focus:outline-none focus:ring-2 focus:ring-teal-700/30 sm:text-sm ${
                      selected
                        ? "bg-white text-teal-800 shadow-sm"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                    key={role}
                    onClick={() => setLoginRole(role)}
                    role="tab"
                    type="button"
                  >
                    {loginRoleContent[role].label}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 min-h-9 text-sm leading-6 text-slate-600">
              {loginRoleContent[loginRole].subtitle}
            </p>
            <button
              className="mt-2 text-sm font-semibold text-teal-800 underline decoration-teal-800/30 underline-offset-4 hover:decoration-teal-800"
              onClick={fillSelectedAccountCredentials}
              type="button"
            >
              Fill selected account credentials
            </button>
          </>
        )}

        <form className="mt-3 space-y-3" onSubmit={handleSubmit}>
          {isRegistration ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Full name
                  <input
                    autoComplete="name"
                    className="mt-1.5 block h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                    maxLength={100}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    required
                    value={name}
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Email address
                  <input
                    autoComplete="email"
                    className="mt-1.5 block h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    required
                    type="email"
                    value={email}
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Password
                  <input
                    autoComplete="new-password"
                    className="mt-1.5 block h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                    minLength={6}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Min 6 chars (A-Z & a-z)"
                    required
                    type="password"
                    value={password}
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Confirm password
                  <input
                    autoComplete="new-password"
                    className="mt-1.5 block h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                    minLength={6}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Re-enter password"
                    required
                    type="password"
                    value={confirmPassword}
                  />
                </label>
              </div>
              <p className="text-[11px] text-slate-500">
                Use at least 6 characters, including uppercase and lowercase letters.
              </p>
            </>
          ) : (
            <>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Email address
                <input
                  autoComplete="email"
                  className="mt-1.5 block h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  type="email"
                  value={email}
                />
              </label>

              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Password
                <input
                  autoComplete="current-password"
                  className="mt-1.5 block h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  type="password"
                  value={password}
                />
              </label>
            </>
          )}

          {error && (
            <p
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            className="flex h-10 w-full items-center justify-center rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-700/20 disabled:cursor-wait disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting
              ? isRegistration
                ? "Creating account…"
                : "Signing in…"
              : isRegistration
                ? registrationRole === "operator"
                  ? "Create doctor account"
                  : "Create patient account"
                : "Sign in"}
          </button>
        </form>

        <div className="my-3.5 flex items-center gap-2" aria-hidden="true">
          <span className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
            or
          </span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>
        <button
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white h-10 px-5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-teal-700/10 disabled:cursor-wait disabled:opacity-60"
          disabled={isSubmitting}
          onClick={() => void handleGoogleSignIn()}
          type="button"
        >
          <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24">
            <path d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.61 4.61 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z" fill="#4285F4" />
            <path d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.96-3.38.96-2.61 0-4.82-1.76-5.61-4.13H3.05v2.59A10 10 0 0 0 12 22Z" fill="#34A853" />
            <path d="M6.39 13.91A6 6 0 0 1 6.08 12c0-.66.11-1.31.31-1.91V7.5H3.05A10 10 0 0 0 2 12c0 1.61.39 3.14 1.05 4.5l3.34-2.59Z" fill="#FBBC05" />
            <path d="M12 5.96c1.47 0 2.79.51 3.83 1.5l2.87-2.87A9.64 9.64 0 0 0 12 2a10 10 0 0 0-8.95 5.5l3.34 2.59C7.18 7.72 9.39 5.96 12 5.96Z" fill="#EA4335" />
          </svg>
          {isSubmitting ? "Connecting to Google…" : "Continue with Google"}
        </button>

        <p className="mt-2 text-center text-sm text-slate-600">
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
