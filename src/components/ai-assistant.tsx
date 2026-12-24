"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Bot, CheckCircle2, HeartPulse, Mic, MicOff, RotateCcw, Send, Sparkles, Square, Star, Volume2, VolumeX } from "lucide-react";
import { ProtectedRoute } from "@/components/protected-route";
import { useToast } from "@/components/toast-provider";
import { apiGet, apiPost, recordId, type ApiPage, type Doctor, type SymptomAssessment } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  time: string;
  assessment?: SymptomAssessment;
  doctors?: Doctor[];
}

const SUGGESTIONS = [
  "I have been experiencing mild chest tightness and shortness of breath when climbing stairs.",
  "আমার ৫ বছরের ছেলের গত দুই দিন ধরে জ্বর এবং কাশি হচ্ছে।",
  "I get frequent throbbing headaches on one side with light sensitivity.",
  "আমার দুই হাতে লালচে চুলকানিযুক্ত র‍্যাশ বের হয়েছে যা রাতে বাড়ে।",
];

const WELCOME_MSG: ChatTurn = {
  id: "welcome",
  role: "assistant",
  time: "Online",
  text: "Hello! আমি CareSync AI Health Assistant। আপনার শারীরিক লক্ষণ বা স্বাস্থ্য সংক্রান্ত যেকোনো প্রশ্ন ইংরেজি বা বাংলায় লিখুন বা মুখে বলুন—আমি প্রাথমিক পরামর্শ ও সঠিক বিশেষজ্ঞ চিকিৎসক খুঁজে দিতে সাহায্য করব।",
};

function AiAssistantForm() {
  const { notify } = useToast();
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState<"bn-BD" | "en-US">("bn-BD");
  const [audioLevel, setAudioLevel] = useState(0);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const recRef = useRef<any>(null);
  const manualStopRef = useRef(false);
  const finalChunksRef = useRef("");
  const voiceLangRef = useRef<"bn-BD" | "en-US">("bn-BD");
  const pulseTimerRef = useRef<number | null>(null);
  const [messages, setMessages] = useState<ChatTurn[]>([WELCOME_MSG]);

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageId(null);
  };

  const speakText = (text: string, messageId?: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const isBengali = /[\u0980-\u09FF]/.test(text);
    utterance.lang = isBengali ? "bn-BD" : "en-US";
    const voices = window.speechSynthesis.getVoices();
    const matchingVoice = voices.find((voice) =>
      isBengali
        ? voice.lang.toLowerCase().replace("_", "-").startsWith("bn")
      : voice.lang.toLowerCase().replace("_", "-").startsWith("en"),
    );
    if (matchingVoice) utterance.voice = matchingVoice;
    utterance.onend = () => setSpeakingMessageId(null);
    utterance.onerror = () => setSpeakingMessageId(null);
    if (messageId) setSpeakingMessageId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    voiceLangRef.current = voiceLang;
  }, [voiceLang]);

  useEffect(() => () => {
    manualStopRef.current = true;
    try { recRef.current?.stop(); } catch {}
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    window.speechSynthesis?.cancel();
  }, []);

  const nowTime = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const stopVoice = () => {
    manualStopRef.current = true;
    try { recRef.current?.stop(); } catch {}
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    setAudioLevel(0);
    setListening(false);
  };

  const toggleVoice = () => {
    if (listening) { stopVoice(); return; }
    const W = window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any };
    const Rec = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!Rec) {
      notify("Voice input is not supported in this browser.", "error");
      return;
    }
    manualStopRef.current = false;
    finalChunksRef.current = input.trim();
    let rec = recRef.current;
    if (!rec) {
      rec = new Rec();
      recRef.current = rec;
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.onresult = (e: any) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0]?.transcript ?? "";
          if (e.results[i].isFinal) {
            finalChunksRef.current = [finalChunksRef.current, t.trim()].filter(Boolean).join(" ");
          } else {
            interim += `${t} `;
          }
        }
        const combined = [finalChunksRef.current, interim.trim()].filter(Boolean).join(" ");
        setAudioLevel(interim.trim() ? 68 : 42);
        if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
        pulseTimerRef.current = window.setTimeout(() => setAudioLevel(12), 450);
        if (combined) {
          setInput(combined);
          requestAnimationFrame(() => {
            if (textareaRef.current) {
              textareaRef.current.style.height = "auto";
              textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 130)}px`;
              textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
            }
          });
        }
      };
      rec.onspeechstart = () => setAudioLevel(32);
      rec.onspeechend = () => setAudioLevel(12);
      rec.onerror = (e: any) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          notify(`Microphone notice: ${e.error}`, "error");
          stopVoice();
        }
      };
      rec.onend = () => {
        if (!manualStopRef.current) {
          window.setTimeout(() => {
            if (manualStopRef.current) return;
            rec.lang = voiceLangRef.current;
            try { rec.start(); } catch {}
          }, 120);
        }
      };
    }
    rec.lang = voiceLangRef.current;
    rec.continuous = true;
    rec.interimResults = true;
    setListening(true);
    setAudioLevel(15);
    try { rec.start(); } catch {}
  };
  const sendPrompt = async (rawText: string) => {
    stopVoice();
    const clean = rawText.trim();
    if (!clean || loading) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", text: clean, time: nowTime() }]);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "44px";
    setLoading(true);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);

    try {
      const [result, docRes] = await Promise.all([
        apiPost<SymptomAssessment>("/api/ai/assess", { symptoms: clean }),
        apiGet<ApiPage<Doctor>>("/api/doctors?limit=100").catch(() => ({ data: [] })),
      ]);
      const targets = [...(result.departments ?? []), ...(result.specialists ?? [])].map((x) => x.toLowerCase());
      const allDocs = docRes.data ?? [];
      const matched = allDocs.filter((d) => {
        const dName = (typeof d.department === "object" && d.department ? d.department.name : "").toLowerCase();
        const spec = `${dName} ${d.specialization ?? ""}`.toLowerCase();
        return targets.some((t) => (dName && (t.includes(dName) || dName.includes(t))) || spec.includes(t));
      });
      const assistantId = `a-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: "assistant", text: result.summary, time: nowTime(), assessment: result, doctors: matched.slice(0, 3) },
      ]);
      if (autoSpeak) {
        const spokenText = [result.summary, ...(result.nextSteps ?? [])].filter(Boolean).join(". ");
        speakText(spokenText, assistantId);
      }
    } catch (err) {
      const msg = getApiErrorMessage(err);
      notify(msg, "error");
      const errorText = `Sorry, I couldn't complete that triage check right now: ${msg}`;
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, role: "assistant", time: nowTime(), text: errorText },
      ]);
      if (autoSpeak) speakText(errorText);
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
    <main className="relative mx-auto w-full max-w-4xl flex-1 overflow-hidden px-3 py-6 sm:px-6 sm:py-8">
      <div aria-hidden="true" className="pointer-events-none absolute -top-10 left-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-[90px]" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-10 right-6 h-64 w-64 rounded-full bg-amber-400/10 blur-[90px]" />

      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-50/80 px-3 py-1 text-[11px] font-bold text-[#1e1b4b] shadow-2xs dark:bg-amber-400/10 dark:text-amber-300">
            <Sparkles className="h-3 w-3 text-amber-500" /> Powered by Vercel AI SDK + Gemini
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">CareSync AI Health Assistant</h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">Get instant bilingual symptom triage, department recommendations, and verified specialist matches.</p>
        </div>
      </div>

      <div className="relative mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-300/70 bg-amber-50/85 px-4 py-3 text-xs leading-5 text-amber-950 backdrop-blur-md dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p><strong>Clinical Safety Disclaimer:</strong> CareSync AI Health Assistant provides informational triage guidance only and does not replace professional medical diagnosis or treatment. In an emergency, contact local emergency services immediately.</p>
      </div>

      <section className="relative mt-5 overflow-hidden rounded-[2rem] border border-white/80 bg-white/80 shadow-[0_24px_60px_rgba(30,27,75,0.08)] backdrop-blur-2xl dark:border-amber-400/20 dark:bg-[#0D1224]/90">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 bg-gradient-to-r from-[#1e1b4b] via-[#1e2952] to-[#162447] px-5 py-3.5 text-white">
          <div className="flex items-center gap-3">
            <span className="relative flex size-9 items-center justify-center rounded-full border border-amber-300/50 bg-white/10 text-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.3)]">
              <HeartPulse className="h-4 w-4 animate-pulse" />
            </span>
            <div>
              <p className="text-xs font-bold tracking-wide text-white">Interactive Symptom Triage Session</p>
              <p className="flex items-center gap-1.5 text-[10px] text-emerald-300">
                <span className="size-1.5 animate-ping rounded-full bg-emerald-400" /> Online · Bilingual Triage (EN / বাংলা)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => { if (autoSpeak) stopSpeaking(); setAutoSpeak((enabled) => !enabled); }} className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-amber-200 transition hover:bg-white/20" aria-pressed={autoSpeak}>
              {autoSpeak ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
              Voice {autoSpeak ? "ON" : "OFF"}
            </button>
            <button type="button" onClick={() => { stopSpeaking(); setMessages([WELCOME_MSG]); }} className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-amber-200 transition hover:bg-white/20">
              <RotateCcw className="h-3 w-3" /> Clear Chat
            </button>
          </div>
        </div>
        <div className="max-h-[450px] min-h-[300px] space-y-4 overflow-y-auto p-5 sm:p-6">
          {messages.map((m) => (
            <div key={m.id} className={`flex items-start gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-xs ${m.role === "user" ? "bg-[#1e1b4b] text-amber-200 ring-2 ring-amber-400/40" : "bg-gradient-to-br from-teal-50 to-indigo-50 text-[#1e1b4b] ring-1 ring-amber-400/40 dark:bg-slate-800 dark:text-amber-300"}`}>
                {m.role === "user" ? "You" : <Bot className="h-4 w-4" />}
              </div>
              <div className={`max-w-[86%] rounded-2xl px-4 py-3 text-xs leading-6 shadow-2xs sm:text-sm ${m.role === "user" ? "bg-gradient-to-br from-[#1e1b4b] to-[#1e3a8a] text-white" : "border border-slate-200/80 bg-white/90 text-slate-700 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-200"}`}>
                <p>{m.text}</p>
                {m.role === "assistant" && (
                  <button
                    type="button"
                    onClick={() => {
                      if (speakingMessageId === m.id) {
                        stopSpeaking();
                        return;
                      }
                      const spokenText = [m.text, ...(m.assessment?.nextSteps ?? [])].filter(Boolean).join(". ");
                      speakText(spokenText, m.id);
                    }}
                    className="mt-2 inline-flex items-center gap-1 rounded-lg border border-teal-200 px-2 py-1 text-[10px] font-semibold text-teal-700 hover:bg-teal-50 dark:border-teal-800 dark:text-teal-300"
                  >
                    {speakingMessageId === m.id ? <Square className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                    {speakingMessageId === m.id ? "Stop" : "Listen"}
                  </button>
                )}
                {m.assessment && (m.assessment.departments?.length > 0 || m.assessment.specialists?.length > 0) && (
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
                    {m.doctors && m.doctors.length === 0 && (
                      <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 text-xs text-amber-950">
                        <p className="font-semibold">বর্তমানে এই নির্দিষ্ট বিভাগের কোনো বিশেষজ্ঞ চিকিৎসক আমাদের প্ল্যাটফর্মে যুক্ত নেই।</p>
                        <Link href="/doctors" className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#1e1b4b] px-3 py-1.5 text-[11px] font-semibold text-amber-200">সব বিশেষজ্ঞ চিকিৎসক দেখুন <ArrowRight className="h-3 w-3" /></Link>
                      </div>
                    )}
                    {m.doctors && m.doctors.length > 0 && (
                      <div className="pt-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Suggested Verified Specialists ({m.assessment.departments[0] ?? "CareSync Specialists"})</p>
                        <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          {m.doctors.map((doc) => {
                            const dId = recordId(doc);
                            const deptName = typeof doc.department === "object" && doc.department ? doc.department.name : doc.specialization ?? "Specialist";
                            const rawDoc = doc as unknown as Record<string, unknown>;
                            const photo = (doc.imageUrl || rawDoc.image || rawDoc.photoUrl || rawDoc.avatarUrl) as string | undefined;
                            return (
                              <Link key={dId} href={`/doctors/${encodeURIComponent(dId)}`} className="group overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-900">
                                <div className="relative h-28 w-full overflow-hidden bg-slate-100">
                                  {photo ? <img alt={doc.firstName} src={photo} referrerPolicy="no-referrer" className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105" /> : <div className="flex h-full w-full items-center justify-center bg-[#1e1b4b] text-lg font-bold text-amber-200">{doc.firstName?.[0]}</div>}
                                  <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                                    <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-[9px] font-bold text-slate-800">{deptName}</span>
                                    <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-600/95 px-1.5 py-0.5 text-[9px] font-bold text-white"><CheckCircle2 className="h-2.5 w-2.5" /> Verified</span>
                                  </div>
                                </div>
                                <div className="p-2.5">
                                  <div className="flex items-center justify-between gap-1">
                                    <p className="truncate text-xs font-bold text-slate-900 group-hover:text-[#1e1b4b] dark:text-white">Dr. {doc.firstName} {doc.lastName}</p>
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
                )}
                <p className={`mt-1.5 text-[10px] ${m.role === "user" ? "text-amber-200/70 text-right" : "text-slate-400"}`}>{m.time}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2.5 text-xs text-slate-500">
              <span className="inline-flex gap-1 rounded-full border border-amber-300/60 bg-amber-50/80 px-3 py-1.5">
                <span className="size-1.5 animate-bounce rounded-full bg-[#1e1b4b]" />
                <span className="size-1.5 animate-bounce rounded-full bg-teal-600 [animation-delay:0.15s]" />
                <span className="size-1.5 animate-bounce rounded-full bg-amber-500 [animation-delay:0.3s]" />
              </span>
              <span>CareSync AI is reviewing symptoms…</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-slate-200/70 bg-slate-50/60 px-5 py-3.5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/40">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" disabled={loading} onClick={() => void sendPrompt(s)} className="truncate rounded-xl border border-slate-200/90 bg-white/90 px-3 py-1.5 text-left text-[11px] text-slate-600 shadow-2xs transition hover:-translate-y-0.5 hover:border-amber-400 hover:text-[#1e1b4b] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                {s}
              </button>
            ))}
          </div>
          {listening && (
            <div className="mt-2.5 flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50/95 px-3.5 py-2 text-xs text-emerald-950 shadow-xs dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-200">
              <div className="flex items-center gap-2.5">
                <span className="size-2 animate-ping rounded-full bg-emerald-500" />
                <span className="font-semibold">
                  মাইক অন · শুনছি ({voiceLang === "bn-BD" ? "বাংলা" : "English"}):{" "}
                  <strong className="text-emerald-700 dark:text-amber-300">
                    {audioLevel > 48 ? "জোরে শোনা যাচ্ছে (Loud)" : audioLevel > 14 ? "স্বাভাবিক ভয়েস (Clear)" : "আস্তে / নীরব (Soft)"}
                  </strong>
                </span>
              </div>
              <div className="flex h-5 items-end gap-1" aria-hidden="true">
                {[0.4, 0.75, 1, 0.85, 0.55, 0.9, 0.65].map((m, idx) => (
                  <span
                    key={idx}
                    style={{ height: `${Math.max(4, Math.min(20, Math.round((audioLevel / 100) * 20 * m) + 3))}px` }}
                    className="w-1 rounded-full bg-emerald-500 transition-all duration-75"
                  />
                ))}
              </div>
            </div>
          )}
          <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
            <button type="button" onClick={() => {
              const nextLang = voiceLang === "bn-BD" ? "en-US" : "bn-BD";
              setVoiceLang(nextLang);
              voiceLangRef.current = nextLang;
              if (recRef.current && listening) {
                recRef.current.lang = nextLang;
                try { recRef.current.stop(); } catch {}
              }
            }} title="Switch voice recognition language" className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-[#1e1b4b] transition hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300">
              {voiceLang === "bn-BD" ? "বাংলা" : "EN"}
            </button>
            <button type="button" onClick={toggleVoice} title={listening ? "Stop listening" : "Start continuous voice input"} className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${listening ? "animate-pulse border-rose-500 bg-emerald-500 text-white shadow-md" : "border-slate-200 bg-white text-slate-700 hover:border-amber-400 hover:text-[#1e1b4b] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`}>
              <Mic className="h-4 w-4" />
            </button>
            <textarea ref={textareaRef} rows={1} className="field-control mt-0 max-h-32 min-h-[44px] flex-1 resize-none overflow-y-auto bg-white/95 py-2.5 text-xs leading-5 sm:text-sm dark:bg-slate-900" placeholder="লক্ষণ লিখুন বা মাইক বাটনে চেপে বলুন (EN / বাংলা)..." value={input} onChange={(e) => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = `${Math.min(e.target.scrollHeight, 130)}px`; }} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void sendPrompt(input); } }} disabled={loading} />
            <button type="submit" disabled={loading || !input.trim()} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#1e1b4b] to-[#1e3a8a] text-amber-200 shadow-md transition hover:-translate-y-0.5 disabled:opacity-40">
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
