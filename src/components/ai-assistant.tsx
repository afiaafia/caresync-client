"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { ArrowRight, HeartPulse, LoaderCircle, Sparkles } from "lucide-react";

import { ProtectedRoute } from "@/components/protected-route";
import { useToast } from "@/components/toast-provider";
import { apiPost, type SymptomAssessment } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

const whispers = [
  "🤒 Mild fever & headache since 2 days",
  "💓 Occasional chest tightness after walking",
  "🩺 Dry, itchy skin rash on arms",
];

function AiAssistantForm() {
  const { notify } = useToast();
  const symptomsRef = useRef<HTMLTextAreaElement | null>(null);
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

  const populateWhisper = (whisper: string) => {
    setSymptoms(whisper.replace(/^[^ ]+\s/, ""));
    symptomsRef.current?.focus();
  };

  return (
    <main className="relative flex-1 overflow-hidden px-3 py-8 sm:px-6 sm:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute left-[8%] top-20 h-72 w-72 rounded-full bg-indigo-500/10 blur-[90px]" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-16 right-[6%] h-80 w-80 rounded-full bg-amber-400/10 blur-[100px]" />

      <div className="relative mx-auto w-full max-w-5xl rounded-[2.25rem] border border-amber-900/12 bg-white/75 shadow-[0_24px_60px_rgba(30,27,75,0.08)] backdrop-blur-2xl dark:border-amber-400/20 dark:bg-[#0d1428]/75">
        <section className="p-5 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-3xl text-center">
            <div className="relative flex min-h-32 items-center justify-center">
              {whispers.map((whisper, index) => (
                <motion.button
                  animate={{ y: [0, -5, 0] }}
                  className={`absolute hidden max-w-[13.5rem] rounded-2xl border border-amber-400/25 bg-white/65 px-3 py-2 text-left text-xs leading-5 text-slate-700 shadow-[0_10px_30px_rgba(30,27,75,0.08)] backdrop-blur-xl transition-all hover:border-amber-400/60 hover:bg-white/85 active:scale-[0.98] sm:block ${index === 0 ? "left-0 top-7" : index === 1 ? "right-0 top-0" : "bottom-0 right-[18%]"}`}
                  key={whisper}
                  onClick={() => populateWhisper(whisper)}
                  transition={{ duration: 3.2, delay: index * 0.45, repeat: Infinity, ease: "easeInOut" }}
                  type="button"
                >
                  {whisper}
                </motion.button>
              ))}
              <motion.div
                animate={{ scale: [1, 1.045, 1] }}
                className="relative z-10 grid size-24 place-items-center rounded-full border border-amber-300/60 bg-gradient-to-br from-[#2e2a6e] to-[#1e3a8a] text-amber-300 shadow-[0_0_45px_rgba(245,158,11,0.25)]"
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              >
                <span className="absolute inset-2 animate-pulse rounded-full border border-amber-300/30" />
                <HeartPulse className="size-10" />
                <Sparkles className="absolute right-1 top-1 size-4 text-amber-200" />
              </motion.div>
            </div>
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-[#1e3a8a] dark:text-amber-300">CareSync AI Orb</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">Understand what care might help</h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">Share symptoms for cautious, AI-generated guidance and relevant care teams. This is not a diagnosis.</p>

            <div className="mt-5 flex snap-x gap-2 overflow-x-auto pb-2 sm:hidden">
              {whispers.map((whisper) => (
                <button className="min-h-11 shrink-0 snap-start rounded-2xl border border-amber-400/30 bg-white/70 px-4 py-2 text-left text-xs text-slate-700 backdrop-blur-xl active:scale-[0.98]" key={whisper} onClick={() => populateWhisper(whisper)} type="button">{whisper}</button>
              ))}
            </div>
          </div>

          <form className="mt-7 grid gap-5 rounded-[1.75rem] border border-amber-900/10 bg-white/45 p-4 shadow-inner backdrop-blur-xl sm:grid-cols-2 sm:p-6 dark:border-amber-400/15 dark:bg-slate-950/20" onSubmit={(event) => void assess(event)}>
            <label className="text-sm font-medium text-slate-700 sm:col-span-2 dark:text-slate-200">
              What symptoms are you experiencing?
              <textarea ref={symptomsRef} className="mt-2 min-h-32 w-full resize-y rounded-2xl border border-slate-200/80 bg-white/65 px-4 py-3 text-sm text-slate-900 outline-none backdrop-blur-xl transition-all placeholder:text-slate-400 focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/45 dark:text-white" maxLength={2000} minLength={5} onChange={(event) => setSymptoms(event.target.value)} placeholder="Describe the symptoms and anything that makes them better or worse." required value={symptoms} />
            </label>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
              How long have you had them?
              <input className="mt-2 min-h-11 w-full rounded-2xl border border-slate-200/80 bg-white/65 px-4 py-3 text-sm text-slate-900 outline-none backdrop-blur-xl transition-all placeholder:text-slate-400 focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/45 dark:text-white" maxLength={120} onChange={(event) => setDuration(event.target.value)} placeholder="For example, since yesterday" value={duration} />
            </label>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Age (optional)
              <input className="mt-2 min-h-11 w-full rounded-2xl border border-slate-200/80 bg-white/65 px-4 py-3 text-sm text-slate-900 outline-none backdrop-blur-xl transition-all focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/45 dark:text-white" max={120} min={0} onChange={(event) => setAge(event.target.value)} type="number" value={age} />
            </label>
            <motion.button whileTap={{ scale: 0.98 }} className="min-h-11 rounded-xl bg-gradient-to-r from-[#1e1b4b] via-[#1e3a8a] to-[#1e1b4b] px-5 py-3 text-sm font-semibold text-amber-100 shadow-[0_12px_28px_rgba(30,27,75,0.22)] ring-1 ring-amber-400/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(30,27,75,0.28)] disabled:cursor-wait disabled:opacity-70 sm:col-span-2 sm:justify-self-start" disabled={loading} type="submit">
              {loading ? <span className="flex items-center gap-2"><LoaderCircle className="size-4 animate-spin" />Analyzing Clinical Guidance…</span> : <span className="flex items-center gap-2">Get care guidance <Sparkles className="size-4" /></span>}
            </motion.button>
          </form>

          {error && <div aria-live="assertive" className="mt-5 rounded-2xl border border-rose-200 bg-rose-50/80 p-5 text-sm text-rose-900">{error}</div>}

          {assessment && (
            <motion.section animate={{ opacity: 1, y: 0 }} aria-live="polite" initial={{ opacity: 0, y: 12 }} className="mt-6 rounded-[1.75rem] border border-amber-400/25 bg-white/55 p-5 shadow-[0_18px_45px_rgba(30,27,75,0.08)] backdrop-blur-xl sm:p-7 dark:bg-slate-950/35">
              <div className="flex gap-3">
                <motion.div animate={{ scale: [1, 1.08, 1] }} className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#1e1b4b] to-[#1e3a8a] text-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.18)]" transition={{ duration: 2, repeat: Infinity }}>
                  <HeartPulse className="size-5" />
                </motion.div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-slate-950 dark:text-white">CareSync AI Guidance</h2>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${assessment.urgency === "emergency" ? "bg-rose-100 text-rose-800" : assessment.urgency === "prompt" ? "bg-amber-100 text-amber-900" : "bg-indigo-100 text-indigo-900"}`}>Urgency: {assessment.urgency}</span>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-300">{assessment.summary}</p>
                </div>
              </div>

              {assessment.departments.length > 0 && (
                <div className="mt-5 rounded-2xl border border-amber-900/10 bg-amber-50/40 p-4 dark:border-amber-400/15 dark:bg-amber-400/5">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">Recommended Department</p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">{assessment.departments.join(" · ")}</p>
                </div>
              )}
              {assessment.specialists.length > 0 && <div className="mt-4"><h3 className="text-sm font-semibold text-slate-900 dark:text-white">Specialist types to consider</h3><p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{assessment.specialists.join(" · ")}</p></div>}
              {assessment.nextSteps.length > 0 && <div className="mt-4"><h3 className="text-sm font-semibold text-slate-900 dark:text-white">Next steps</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-700 dark:text-slate-300">{assessment.nextSteps.map((step, index) => <li key={`${index}-${step}`}>{step}</li>)}</ul></div>}

              <Link className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#1e1b4b] to-[#1e3a8a] px-5 py-3 text-sm font-semibold text-amber-100 shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl" href="/doctors">Find Matching Specialists <ArrowRight className="size-4" /></Link>
              <p className="mt-4 rounded-xl border border-amber-200/60 bg-amber-50/50 p-3 text-xs leading-5 text-amber-950 dark:border-amber-400/20 dark:bg-amber-400/5 dark:text-amber-100">{assessment.disclaimer}</p>
            </motion.section>
          )}

          {!assessment && (
            <div className="mt-6 border-t border-amber-900/10 pt-4 dark:border-amber-400/15">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Clinical disclaimer</p>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">CareSync AI does not diagnose, prescribe, or replace a qualified healthcare professional. For severe or rapidly worsening symptoms, contact your local emergency service immediately.</p>
            </div>
          )}
        </section>
      </div>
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
