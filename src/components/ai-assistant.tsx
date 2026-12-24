"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Bot, CheckCircle2, LoaderCircle, MessageSquare, Send, Sparkles, Star } from "lucide-react";
import { ProtectedRoute } from "@/components/protected-route";
import { useToast } from "@/components/toast-provider";
import { apiGet, apiPost, recordId, type ApiPage, type Doctor, type SymptomAssessment } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  assessment?: SymptomAssessment;
  doctors?: Doctor[];
}

const SUGGESTIONS = [
  "I have been experiencing mild chest tightness and shortness of breath when climbing stairs.",
  "My 5-year-old has had a fever and cough for two days.",
  "I get frequent throbbing headaches on one side with light sensitivity.",
  "I have an itchy red skin rash on my arms that gets worse at night.",
];

function AiAssistantForm() {
  const { notify } = useToast();
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello! I am the CareSync AI Health Assistant. Describe your symptoms or health questions, and I will provide initial triage guidance, recommend the right medical department, and connect you with verified specialists on our platform.",
    },
  ]);

  const sendPrompt = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || loading) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", text: clean }]);
    setInput("");
    setLoading(true);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);

    try {
      const [result, docRes] = await Promise.all([
        apiPost<SymptomAssessment>("/api/ai/assess", { symptoms: clean }),
        apiGet<ApiPage<Doctor>>("/api/doctors?limit=50").catch(() => ({ data: [] })),
      ]);
      const targets = [...(result.departments ?? []), ...(result.specialists ?? [])].map((x) => x.toLowerCase());
      const allDocs = docRes.data ?? [];
      const matched = allDocs.filter((d) => {
        const dName = typeof d.department === "object" && d.department ? d.department.name : "";
        const hay = `${dName} ${d.specialization ?? ""} ${d.professionalTitle ?? ""}`.toLowerCase();
        return targets.some((t) => hay.includes(t) || t.split(/\s+/).some((w) => w.length > 4 && hay.includes(w)));
      });
      const suggested = matched.slice(0, 3);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", text: result.summary, assessment: result, doctors: suggested },
      ]);
    } catch (err) {
      const msg = getApiErrorMessage(err);
      notify(msg, "error");
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, role: "assistant", text: `Sorry, I couldn't complete that triage check right now: ${msg}` },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 80);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-3 py-6 sm:px-6 sm:py-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50/80 px-3 py-1 text-[11px] font-semibold text-teal-800 dark:border-teal-500/30 dark:bg-teal-950/40 dark:text-teal-300">
          <Sparkles className="h-3 w-3" /> Powered by Vercel AI SDK + Gemini
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">CareSync AI Health Assistant</h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">Get instant symptom triage, department recommendations, and verified specialist matches.</p>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-300/70 bg-amber-50/90 px-4 py-3 text-xs leading-5 text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p><strong>Clinical Safety Disclaimer:</strong> CareSync AI Health Assistant provides informational triage guidance only and does not replace professional medical diagnosis or treatment. In a medical emergency, contact emergency medical services immediately.</p>
      </div>

      <section className="mt-5 overflow-hidden rounded-[1.75rem] border border-slate-200/90 bg-white shadow-[0_20px_50px_rgba(30,27,75,0.06)] dark:border-slate-800 dark:bg-[#0D1224]">
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
          <MessageSquare className="h-3.5 w-3.5 text-teal-700" />
          <span>Interactive Symptom Triage Session</span>
        </div>

        <div className="max-h-[460px] min-h-[300px] space-y-4 overflow-y-auto p-5 sm:p-6">
          {messages.map((m) => (
            <div key={m.id} className={`flex items-start gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${m.role === "user" ? "bg-[#1e1b4b] text-amber-200" : "bg-teal-50 text-teal-700 ring-1 ring-teal-200 dark:bg-slate-800 dark:text-amber-300"}`}>
                {m.role === "user" ? "You" : <Bot className="h-4 w-4" />}
              </div>
              <div className={`max-w-[86%] rounded-2xl px-4 py-3 text-xs leading-6 sm:text-sm ${m.role === "user" ? "bg-[#1e1b4b] text-white" : "border border-slate-200/80 bg-slate-50/80 text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200"}`}>
                <p>{m.text}</p>
                {m.assessment && ((m.assessment.departments?.length > 0 || m.assessment.specialists?.length > 0) && (
                  <div className="mt-3 space-y-3 border-t border-slate-200/80 pt-3 dark:border-slate-700">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${m.assessment.urgency === "emergency" ? "bg-rose-100 text-rose-800" : m.assessment.urgency === "prompt" ? "bg-amber-100 text-amber-900" : "bg-teal-100 text-teal-800"}`}>Urgency: {m.assessment.urgency}</span>
                      {m.assessment.departments.length > 0 && <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800">Dept: {m.assessment.departments.join(", ")}</span>}
                    </div>
                    {m.assessment.nextSteps.length > 0 && (
                      <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                        {m.assessment.nextSteps.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    )}
                    {m.doctors && m.doctors.length === 0 && (m.assessment.departments?.length > 0 || m.assessment.specialists?.length > 0) && (
                      <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 text-xs text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
                        <p className="font-semibold">বর্তমানে এই নির্দিষ্ট বিভাগের কোনো বিশেষজ্ঞ চিকিৎসক আমাদের প্ল্যাটফর্মে যুক্ত নেই।</p>
                        <p className="mt-1 text-[11px] opacity-90">বিকল্প হিসেবে আপনি আমাদের <strong>General Medicine</strong> বিশেষজ্ঞের সাথে প্রাথমিক পরামর্শ নিতে পারেন অথবা সব বিশেষজ্ঞ চিকিৎসকের তালিকা দেখতে পারেন।</p>
                        <Link href="/doctors" className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#1e1b4b] px-3 py-1.5 text-[11px] font-semibold text-amber-200 hover:bg-[#1e3a8a]">সব বিশেষজ্ঞ চিকিৎসক দেখুন <ArrowRight className="h-3 w-3" /></Link>
                      </div>
                    )}
                    {m.doctors && m.doctors.length > 0 && (
                      <div className="pt-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Suggested Verified Specialists ({m.assessment.departments[0] ?? "CareSync Specialists"})
                        </p>
                        <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          {m.doctors.map((doc) => {
                            const dId = recordId(doc);
                            const deptName = typeof doc.department === "object" && doc.department ? doc.department.name : doc.specialization ?? "Specialist";
                            const rawDoc = doc as unknown as Record<string, unknown>;
                            const photo = (doc.imageUrl || rawDoc.image || rawDoc.photoUrl || rawDoc.avatarUrl) as string | undefined;
                            return (
                              <Link key={dId} href={`/doctors/${encodeURIComponent(dId)}`} className="group overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-500 hover:shadow-md dark:border-slate-700 dark:bg-slate-900">
                                <div className="relative h-28 w-full overflow-hidden bg-slate-100">
                                  {photo ? (
                                    <img alt={doc.firstName} src={photo} referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center bg-[#1e1b4b] text-lg font-bold text-amber-200">{doc.firstName?.[0]}</div>
                                  )}
                                  <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                                    <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-[9px] font-bold text-slate-800 backdrop-blur-xs">{deptName}</span>
                                    <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-600/95 px-1.5 py-0.5 text-[9px] font-bold text-white"><CheckCircle2 className="h-2.5 w-2.5" /> Verified</span>
                                  </div>
                                </div>
                                <div className="p-2.5">
                                  <div className="flex items-center justify-between gap-1">
                                    <p className="truncate text-xs font-bold text-slate-900 group-hover:text-teal-700 dark:text-white">Dr. {doc.firstName} {doc.lastName}</p>
                                    <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-amber-600"><Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {(doc.averageRating ?? 4.9).toFixed(1)}</span>
                                  </div>
                                  <p className="mt-0.5 truncate text-[11px] text-slate-500">{doc.specialization}</p>
                                  <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700">Book Slot <ArrowRight className="h-3 w-3" /></p>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2.5 text-xs text-slate-500">
              <LoaderCircle className="h-4 w-4 animate-spin text-teal-700" />
              <span>Analyzing symptoms &amp; matching verified specialists…</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/30">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" disabled={loading} onClick={() => void sendPrompt(s)} className="truncate rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-left text-[11px] text-slate-600 transition hover:border-teal-400 hover:bg-teal-50/50 hover:text-teal-900 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                {s}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
            <input className="field-control mt-0 flex-1 bg-white text-xs sm:text-sm dark:bg-slate-900" placeholder="Describe your symptoms, duration, or ask a health question..." value={input} onChange={(e) => setInput(e.target.value)} disabled={loading} />
            <button type="submit" disabled={loading || !input.trim()} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-40">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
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
