import Link from "next/link";

export default function AiAssistantPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
        <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-800">
          <svg className="size-6" fill="none" viewBox="0 0 24 24"><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" /><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" /></svg>
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-teal-800">CareSync AI Health Assistant</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Health guidance is not enabled yet</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
          The current CareSync backend does not provide an AI assistant endpoint, so this site cannot securely send or process health questions. No simulated answers are shown.
        </p>
        <div className="mt-7 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="font-semibold text-amber-950">Medical disclaimer</h2>
          <p className="mt-2 text-sm leading-6 text-amber-900">CareSync is not an emergency service and does not provide a diagnosis. AI-generated information should never replace advice from a qualified healthcare professional. For urgent symptoms, contact your local emergency service.</p>
        </div>
        <Link className="mt-7 inline-flex rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800" href="/doctors">Find a verified specialist</Link>
      </div>
    </main>
  );
}
