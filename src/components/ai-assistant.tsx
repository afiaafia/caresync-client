"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { ProtectedRoute } from "@/components/protected-route";
import { useToast } from "@/components/toast-provider";
import { apiPost, type SymptomAssessment } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

function AiAssistantForm() {
  const { notify } = useToast();
  const [symptoms, setSymptoms] = useState("");
  const [duration, setDuration] = useState("");
  const [age, setAge] = useState("");
  const [assessment, setAssessment] = useState<SymptomAssessment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const assess = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setAssessment(null);
    try {
      const result = await apiPost<SymptomAssessment>("/api/ai/assess", {
        symptoms: symptoms.trim(),
        ...(duration.trim() ? { duration: duration.trim() } : {}),
        ...(age ? { age: Number(age) } : {}),
      });
      setAssessment(result);
    } catch (requestError) {
      const message = getApiErrorMessage(requestError);
      setError(message);
      notify(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-3 my-6 w-auto max-w-4xl flex-1 rounded-[2rem] border border-amber-900/10 bg-white/95 p-6 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:p-10 sm:px-6 lg:px-8 dark:border-amber-400/15 dark:bg-[#0D1224]/90">
      <section>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">CareSync AI Health Assistant</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Understand what care might help</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">Share symptoms to receive cautious, AI-generated guidance and suggestions for relevant care teams. Your response is not a diagnosis.</p>

        <form className="mt-7 grid gap-5 rounded-2xl border border-white/70 bg-white/70 p-5 sm:grid-cols-2 sm:p-6 dark:border-slate-700 dark:bg-slate-950/40" onSubmit={(event) => void assess(event)}>
          <label className="text-sm font-medium text-slate-700 sm:col-span-2">
            What symptoms are you experiencing?
            <textarea className="field-control min-h-32 resize-y" maxLength={2000} minLength={5} onChange={(event) => setSymptoms(event.target.value)} placeholder="Describe the symptoms and anything that makes them better or worse." required value={symptoms} />
          </label>
          <label className="text-sm font-medium text-slate-700">
            How long have you had them?
            <input className="field-control" maxLength={120} onChange={(event) => setDuration(event.target.value)} placeholder="For example, since yesterday" value={duration} />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Age (optional)
            <input className="field-control" max={120} min={0} onChange={(event) => setAge(event.target.value)} type="number" value={age} />
          </label>
          <button className="rounded-xl bg-teal-800 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/20 transition-all hover:-translate-y-0.5 hover:bg-teal-900 hover:shadow-teal-700/30 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60 sm:col-span-2 sm:justify-self-start" disabled={loading} type="submit">
            {loading ? "Reviewing your symptoms…" : "Get care guidance"}
          </button>
        </form>

        {loading && <div aria-live="polite" className="mt-5 rounded-2xl border border-teal-100 bg-teal-50/70 p-5 text-sm text-teal-900">The assistant is preparing a cautious response. This may take a few seconds.</div>}
        {error && <div aria-live="assertive" className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">{error}</div>}
        {assessment && (
          <section aria-live="polite" className="mt-6 space-y-5 rounded-2xl border border-teal-100 bg-white/80 p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-950">Your care guidance</h2>
              <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${assessment.urgency === "emergency" ? "bg-rose-100 text-rose-800" : assessment.urgency === "prompt" ? "bg-amber-100 text-amber-900" : "bg-teal-100 text-teal-900"}`}>Suggested urgency: {assessment.urgency}</span>
            </div>
            <p className="text-sm leading-7 text-slate-700">{assessment.summary}</p>
            {assessment.departments.length > 0 && <div><h3 className="font-semibold text-slate-900">Relevant departments</h3><div className="mt-2 flex flex-wrap gap-2">{assessment.departments.map((item) => { const slug = item.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); return <Link className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-sm font-medium text-teal-900 hover:bg-teal-100" href={`/doctors?department=${encodeURIComponent(slug)}`} key={item}>{item}</Link>; })}</div></div>}
            {assessment.specialists.length > 0 && <div><h3 className="font-semibold text-slate-900">Specialist types to consider</h3><p className="mt-2 text-sm text-slate-700">{assessment.specialists.join(" · ")}</p></div>}
            {assessment.nextSteps.length > 0 && <div><h3 className="font-semibold text-slate-900">Next steps</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-700">{assessment.nextSteps.map((step, index) => <li key={`${index}-${step}`}>{step}</li>)}</ul></div>}
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">{assessment.disclaimer}</div>
            <Link className="inline-flex rounded-xl bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-900" href="/doctors">Browse verified specialists</Link>
          </section>
        )}

        {!assessment && <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/80 p-5"><h2 className="font-semibold text-amber-950">Medical disclaimer</h2><p className="mt-2 text-sm leading-6 text-amber-900">CareSync AI does not diagnose, prescribe, or replace a qualified healthcare professional. For severe or rapidly worsening symptoms, contact your local emergency service immediately.</p></div>}
      </section>
    </main>
  );
}

export function AiAssistant() {
  return (
    <ProtectedRoute allowedRoles={["user"]}>
      <AiAssistantForm />
    </ProtectedRoute>
  );
}
