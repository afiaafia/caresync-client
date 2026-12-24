"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, ShieldCheck } from "lucide-react";

const STORIES = [
  {
    name: "Nusrat Jahan",
    location: "Dhanmondi, Dhaka · 2 days ago",
    visitTag: "Cardiology Consultation",
    rating: "5.0",
    avatar: "/patients/nusrat.jpg",
    quote: "I used the AI Health Assistant late at night for chest tightness, got matched with Dr. Farhan Kabir immediately, and completed my SSLCommerz booking in under two minutes.",
  },
  {
    name: "Tahmid Hasan",
    location: "Agrabad, Chattogram · 5 days ago",
    visitTag: "Neurology Follow-up",
    rating: "4.9",
    avatar: "/patients/tahmid.jpg",
    quote: "Seeing live consultation slots without waiting in long clinic queues saved my entire workday. My digital prescription and payment receipt were ready right inside my dashboard.",
  },
  {
    name: "Sadia Afrin",
    location: "Zindabazar, Sylhet · 1 week ago",
    visitTag: "Pediatrics Care",
    rating: "4.8",
    avatar: "/patients/sadia.jpg",
    quote: "Finding a BMDC-verified pediatrician for my son felt effortless. Dr. Samira explained every medication clearly, and follow-up scheduling was just one click away.",
  },
  {
    name: "Farhana Rahman",
    location: "Uttara, Dhaka · 1 week ago",
    visitTag: "Dermatology Care",
    rating: "5.0",
    avatar: "/patients/farhana.jpg",
    quote: "Comparing consultation fees and reading verified patient ratings helped me pick the right dermatologist on the first try. Very smooth telehealth experience.",
  },
  {
    name: "Mahmudul Islam",
    location: "Rajshahi Sadar · 2 weeks ago",
    visitTag: "Orthopedics Review",
    rating: "4.7",
    avatar: "/patients/mahmudul.jpg",
    quote: "Instead of traveling hours for a 10-minute report check, I booked an online slot and got clear exercise and recovery guidance from home.",
  },
  {
    name: "Tasnim Akter",
    location: "Khulna City · 3 weeks ago",
    visitTag: "General Medicine",
    rating: "4.9",
    avatar: "/patients/tasnim.jpg",
    quote: "Even when I was unsure which department to choose, the symptom triage guided me accurately and saved my entire visit history in one place.",
  },
];

export function PatientStoryStack() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setIdx((i) => (i + 1) % STORIES.length), 3800);
    return () => window.clearInterval(t);
  }, [paused]);

  const stack = [0, 1, 2].map((offset) => STORIES[(idx + offset) % STORIES.length]);

  return (
    <section aria-labelledby="satisfied-patients-heading" className="mx-3 my-6 rounded-[2rem] border border-amber-900/10 bg-white/95 px-4 py-16 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:max-w-7xl sm:px-6 lg:px-8 lg:py-20 dark:border-amber-400/15 dark:bg-[#0D1224]/90">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800 dark:text-amber-300">Patient Stories</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white" id="satisfied-patients-heading">
            Experiences from verified CareSync patients
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Swipe through real verified consultation stories from patients across Bangladesh who booked specialists on CareSync.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-br from-[#1e1b4b] to-[#2e2a6e] p-4 text-white shadow-md">
              <p className="text-2xl font-bold text-amber-300">4.9 / 5.0</p>
              <p className="mt-1 text-xs text-amber-100/80">Verified Patient Rating</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="flex items-center gap-1.5 text-2xl font-bold text-teal-800 dark:text-teal-300"><ShieldCheck className="h-5 w-5" /> 100%</p>
              <p className="mt-1 text-xs text-slate-500">BMDC Checked Visits</p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {STORIES.map((st, i) => (
                <button key={st.name} type="button" aria-label={`Story ${i + 1}`} onClick={() => setIdx(i)} className={`h-2 rounded-full transition-all duration-300 ${idx === i ? "w-7 bg-[#1e1b4b] dark:bg-amber-400" : "w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700"}`} />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Previous story" onClick={() => setIdx((i) => (i - 1 + STORIES.length) % STORIES.length)} className="flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#1e1b4b] shadow-2xs transition hover:-translate-y-0.5 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" aria-label="Next story" onClick={() => setIdx((i) => (i + 1) % STORIES.length)} className="flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#1e1b4b] shadow-2xs transition hover:-translate-y-0.5 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="relative flex min-h-[340px] items-center justify-center lg:col-span-7">
          {stack.slice().reverse().map((patient, revIndex) => {
            const depth = 2 - revIndex;
            const isFront = depth === 0;
            return (
              <motion.article
                key={patient.name}
                drag={isFront ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={(_, info) => {
                  if (!isFront) return;
                  if (info.offset.x < -50 || info.offset.x > 50) setIdx((i) => (i + 1) % STORIES.length);
                }}
                animate={{
                  scale: 1 - depth * 0.055,
                  y: depth * 16,
                  rotate: depth === 0 ? 0 : depth === 1 ? 2.5 : -2.5,
                  opacity: 1 - depth * 0.22,
                }}
                transition={{ type: "spring", stiffness: 240, damping: 24 }}
                style={{ zIndex: 30 - depth }}
                className={`absolute w-full max-w-xl rounded-[2rem] border p-6 sm:p-7 ${
                  isFront
                    ? "cursor-grab border-amber-400/50 bg-gradient-to-br from-white via-white to-amber-50/40 shadow-[0_28px_70px_rgba(30,27,75,0.14)] active:cursor-grabbing dark:border-amber-400/35 dark:from-[#0f172a] dark:to-[#1e1b4b]/70"
                    : "pointer-events-none border-slate-200/80 bg-white/90 shadow-md dark:border-slate-800 dark:bg-slate-900/90"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <img alt={patient.name} src={patient.avatar} width={52} height={52} className="size-13 shrink-0 rounded-full object-cover ring-2 ring-amber-400/70 ring-offset-2 shadow" />
                    <div>
                      <h3 className="text-base font-bold text-slate-950 dark:text-white">{patient.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{patient.location}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    ✓ Verified
                  </span>
                </div>

                <div className="relative mt-5">
                  <Quote className="mb-1.5 h-5 w-5 text-amber-500/60" />
                  <p className="text-sm leading-7 text-slate-700 sm:text-[15px] dark:text-slate-200">“{patient.quote}”</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                  <span className="rounded-full bg-teal-50 px-3 py-1 font-semibold text-teal-800 dark:bg-slate-800 dark:text-amber-300">{patient.visitTag}</span>
                  <span className="font-bold text-amber-600">★★★★★ {patient.rating}</span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
