"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Heart, Upload } from "lucide-react";
import { apiGet, apiPatch, apiPost, recordId, type Department } from "@/lib/api";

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
  const { signIn, signUp, refreshSession } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileRef = useRef<HTMLInputElement|null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState("");
  const [specialization, setSpecialization] = useState("Consultant Cardiologist");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [consultationFee, setConsultationFee] = useState("1000");
  const [clinicAffiliation, setClinicAffiliation] = useState("");
  const [city, setCity] = useState("Dhaka");
  useEffect(()=>{if(mode==="register")apiGet<Department[]>("/api/departments").then(l=>{if(l?.length){setDepartments(l);setDepartmentId(recordId(l[0]));}}).catch(()=>{});},[mode]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isRegistration = mode === "register";
  const [loginRole, setLoginRole] = useState<"user" | "operator" | "admin">("user");
  const [registrationRole, setRegistrationRole] = useState<"user" | "operator">("user");

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const token = query.get("token");
    if (!token) return;

    window.localStorage.setItem("caresync_auth_token", token);
    query.delete("token");
    const cleanUrl = `${window.location.pathname}${query.toString() ? `?${query.toString()}` : ""}${window.location.hash}`;
    window.history.replaceState({}, "", cleanUrl);
    setIsSubmitting(true);
    void refreshSession()
      .then((sessionUser) => {
        if (!sessionUser) {
          setError("Google sign-in completed, but no active session was returned.");
          return;
        }
        const destination = getSafeDestination();
        const requestedDashboardDestination =
          destination === "/dashboard" ||
          (destination.startsWith("/dashboard/") &&
            destination !== dashboardPaths[sessionUser.role] &&
            destination !== `${dashboardPaths[sessionUser.role]}/`)
            ? dashboardPaths[sessionUser.role]
            : destination;
        router.replace(requestedDashboardDestination);
      })
      .catch((authError) => setError(getApiErrorMessage(authError)))
      .finally(() => setIsSubmitting(false));
  }, [refreshSession, router]);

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

      
    }

    setIsSubmitting(true);

    try {
      const signedInUser = isRegistration
        ? await signUp(name.trim(), email.trim(), password)
        : await signIn(email.trim(), password);
      if(isRegistration&&(phone.trim()||avatarUrl.trim())){await apiPatch("/api/users/me",{...(phone.trim()?{phone:phone.trim()}:{}),...(avatarUrl.trim()?{image:avatarUrl.trim()}:{})}).catch(()=>{});}
      if(isRegistration&&registrationRole==="operator"){const p=name.trim().split(/\s+/);try{await apiPost("/api/doctors/apply",{firstName:p[0]||name.trim(),lastName:p.slice(1).join(" ")||"Specialist",...(departmentId?{department:departmentId}:{}),specialization:specialization.trim()||"Consultant Specialist",licenseNumber:licenseNumber.trim()||`BMDC-A-${Math.floor(10000+Math.random()*89999)}`,consultationFee:Number(consultationFee)||1000,clinicAffiliation:clinicAffiliation.trim()||"CareSync Medical Centre",location:city.trim()||"Dhaka",...(avatarUrl.trim()?{avatarUrl:avatarUrl.trim()}:{})});router.replace("/dashboard/patient");return;}catch{router.replace("/doctor-application");return;}}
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
    <main className="flex min-h-screen items-center justify-center px-3 py-10 sm:px-6">
      <section className="w-full max-w-xl rounded-[2rem] border border-amber-900/10 bg-white/95 p-7 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:p-10 dark:border-amber-400/15 dark:bg-[#0D1224]/90 dark:backdrop-blur-xl">
        {isRegistration ? (
          <div className="text-center">
            <div aria-label="CareSync Brand" className="group mx-auto inline-flex size-10 items-center justify-center rounded-2xl border border-amber-900/15 bg-gradient-to-br from-[#1e1b4b] to-[#2e2a6e] text-amber-300 shadow-[0_6px_18px_rgba(30,27,75,0.22)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_24px_rgba(217,119,6,0.35)] dark:border-amber-400/25 dark:from-[#12182d] dark:to-[#1e2645]"><svg aria-hidden="true" className="size-5 animate-heartbeat-throb" fill="none" viewBox="0 0 24 24"><path d="M12 20.2s-6.8-4.3-8.7-8.4C1.8 8.6 3.9 5.2 7.3 5.2c1.9 0 3.6 1 4.7 2.5 1.1-1.5 2.8-2.5 4.7-2.5 3.4 0 5.5 3.4 4 6.6-1.9 4.1-8.7 8.4-8.7 8.4Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" /><path className="animate-ecg-wave text-teal-300 dark:text-amber-200" d="M5.5 12h3l1.1-2.4 2 4.8 1.7-3.4 1.1 1h4.1" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" /></svg></div>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Create your CareSync Account</h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Register as a Patient to book verified specialists, or as a Doctor / Operator to manage consultations.</p>
            <div aria-label="Registration role" className="mt-3.5 grid grid-cols-2 gap-2.5 text-left" role="radiogroup">
              {([
                ["user", "Patient (User)", "Book consultations & AI triage"],
                ["operator", "Doctor / Specialist", "Publish slots & manage queue"],
              ] as const).map(([role, label, desc]) => {
                const selected = registrationRole === role;
                return (
                  <button
                    aria-checked={selected}
                    className={`rounded-xl border px-3.5 py-2.5 transition ${selected ? "border-teal-700 bg-teal-50/70 ring-2 ring-teal-700/15" : "border-slate-200 bg-white hover:border-slate-300"}`}
                    key={role}
                    onClick={() => setRegistrationRole(role)}
                    role="radio"
                    type="button"
                  >
                    <span className="block text-xs font-bold text-slate-950">{label}</span>
                    <span className="block text-[11px] text-slate-500">{desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            <h1 className="mt-8 text-2xl font-semibold tracking-tight text-slate-950">
              Welcome back
            </h1>

            <div
              aria-label="Sign-in role"
              className="mt-6 grid grid-cols-3 rounded-xl bg-slate-100 p-1"
              role="tablist"
            >
              {(Object.keys(loginRoleContent) as Array<keyof typeof loginRoleContent>).map((role) => {
                const selected = loginRole === role;
                return (
                  <button
                    aria-selected={selected}
                    className={`min-h-11 rounded-lg px-2 py-2 text-xs font-semibold leading-4 transition focus:outline-none focus:ring-2 focus:ring-teal-700/30 sm:text-sm ${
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
            <p className="mt-3 min-h-12 text-sm leading-6 text-slate-600">
              {loginRoleContent[loginRole].subtitle}
            </p>
            <button
              className="mt-1 text-sm font-semibold text-teal-800 underline decoration-teal-800/30 underline-offset-4 hover:decoration-teal-800"
              onClick={fillSelectedAccountCredentials}
              type="button"
            >
              Fill selected account credentials
            </button>
          </>
        )}

        <form className="mt-3 space-y-2.5" onSubmit={handleSubmit}>
          {isRegistration ? (<><div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"><label className="block text-xs font-semibold text-slate-700">Full Name *<input className="mt-1 block h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-teal-700" onChange={(e)=>setName(e.target.value)} placeholder="Dr. / Patient Name" required value={name}/></label><label className="block text-xs font-semibold text-slate-700">Email Address *<input className="mt-1 block h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-teal-700" onChange={(e)=>setEmail(e.target.value)} placeholder="you@example.com" required type="email" value={email}/></label><label className="block text-xs font-semibold text-slate-700">Password *<input className="mt-1 block h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-teal-700" minLength={6} onChange={(e)=>setPassword(e.target.value)} placeholder="Min 6 chars (A-Z & a-z)" required type="password" value={password}/></label><label className="block text-xs font-semibold text-slate-700">Phone Number<input className="mt-1 block h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-teal-700" onChange={(e)=>setPhone(e.target.value)} placeholder="+88017..." value={phone}/></label></div><div><label className="block text-xs font-semibold text-slate-700">Profile Image URL (or Upload via ImgBB)</label><div className="mt-1 flex items-center gap-2"><input className="h-9 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-teal-700" onChange={(e)=>setAvatarUrl(e.target.value)} placeholder="https://ibb.co..." value={avatarUrl}/><input accept="image/*" className="hidden" onChange={async(e)=>{const file=e.target.files?.[0];if(!file)return;setUploadingAvatar(true);try{const fd=new FormData();fd.append("image",file);const r=await fetch("/api/upload/avatar",{method:"POST",body:fd});const d=await r.json();if(d?.url)setAvatarUrl(d.url);}finally{setUploadingAvatar(false);}}} ref={fileRef} type="file"/><button className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100" disabled={uploadingAvatar} onClick={()=>fileRef.current?.click()} type="button"><Upload className="size-3.5"/>{uploadingAvatar?"Uploading...":"Upload"}</button></div></div>{registrationRole==="operator"&&(<div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5"><p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Specialist Credentials</p><div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2"><label className="block text-xs font-semibold text-slate-700">Department<select className="mt-1 block h-9 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs outline-none" onChange={(e)=>setDepartmentId(e.target.value)} value={departmentId}>{departments.length?departments.map((d)=><option key={recordId(d)} value={recordId(d)}>{d.name}</option>):<option value="">Cardiology</option>}</select></label><label className="block text-xs font-semibold text-slate-700">Specialty Title<input className="mt-1 block h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none" onChange={(e)=>setSpecialization(e.target.value)} placeholder="e.g. Consultant Cardiologist" value={specialization}/></label><label className="block text-xs font-semibold text-slate-700">BMDC / License Number<input className="mt-1 block h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none" onChange={(e)=>setLicenseNumber(e.target.value)} placeholder="BMDC-A-12345" value={licenseNumber}/></label><label className="block text-xs font-semibold text-slate-700">Consultation Fee (BDT)<input className="mt-1 block h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none" onChange={(e)=>setConsultationFee(e.target.value)} type="number" value={consultationFee}/></label><label className="block text-xs font-semibold text-slate-700">Clinic Affiliation<input className="mt-1 block h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none" onChange={(e)=>setClinicAffiliation(e.target.value)} placeholder="Clinic or Hospital Name" value={clinicAffiliation}/></label><label className="block text-xs font-semibold text-slate-700">City<input className="mt-1 block h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none" onChange={(e)=>setCity(e.target.value)} placeholder="Dhaka" value={city}/></label></div></div>)}</>) : (<><label className="block text-sm font-medium text-slate-700">Email address<input autoComplete="email" className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none focus:border-teal-700" onChange={(e)=>setEmail(e.target.value)} placeholder="you@example.com" required type="email" value={email}/></label><label className="block text-sm font-medium text-slate-700">Password<input autoComplete="current-password" className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none focus:border-teal-700" onChange={(e)=>setPassword(e.target.value)} placeholder="At least 6 characters" required type="password" value={password}/></label></>)}


          {error && (
            <p
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              role="alert"
            >
              {error}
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
                ? "Create Account"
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
          <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24">
            <path d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.61 4.61 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z" fill="#4285F4" />
            <path d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.96-3.38.96-2.61 0-4.82-1.76-5.61-4.13H3.05v2.59A10 10 0 0 0 12 22Z" fill="#34A853" />
            <path d="M6.39 13.91A6 6 0 0 1 6.08 12c0-.66.11-1.31.31-1.91V7.5H3.05A10 10 0 0 0 2 12c0 1.61.39 3.14 1.05 4.5l3.34-2.59Z" fill="#FBBC05" />
            <path d="M12 5.96c1.47 0 2.79.51 3.83 1.5l2.87-2.87A9.64 9.64 0 0 0 12 2a10 10 0 0 0-8.95 5.5l3.34 2.59C7.18 7.72 9.39 5.96 12 5.96Z" fill="#EA4335" />
          </svg>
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
