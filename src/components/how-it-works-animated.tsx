"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarCheck2, CheckCircle2, CreditCard, FileText, MousePointer2, Search, ShieldCheck, Stethoscope } from "lucide-react";

const STEPS = [
  { number: "01", title: "Find Specialist", description: "Search BMDC-verified doctors by specialty, department, or clinic location.", Icon: Search, label: "Step 01 · Search & Select Doctor", ctaLabel: "Find a Specialist", ctaHref: "/doctors" },
  { number: "02", title: "Pick Live Slot", description: "Choose a real-time consultation window published directly by the specialist.", Icon: CalendarCheck2, label: "Step 02 · Tap Available Time", ctaLabel: "View Open Slots", ctaHref: "/doctors" },
  { number: "03", title: "Instant Payment", description: "Complete encrypted payment via SSLCommerz with immediate confirmation.", Icon: CreditCard, label: "Step 03 · Pay & Confirm Slot", ctaLabel: "Try AI Symptom Triage", ctaHref: "/ai-assistant" },
  { number: "04", title: "Get Consultation", description: "Attend your visit and access prescriptions, notes, and receipts in one portal.", Icon: Stethoscope, label: "Step 04 · Receive Prescription", ctaLabel: "Open Patient Portal", ctaHref: "/dashboard/patient" },
];

export function HowItWorksAnimated() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setActive((c) => (c + 1) % STEPS.length), 3800);
    return () => window.clearInterval(id);
  }, [paused]);

  const current = STEPS[active];
  return (
    <section id="how-it-works" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="mx-3 my-6 rounded-[2rem] border border-amber-900/10 bg-white/95 px-4 py-12 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:max-w-7xl sm:px-6 lg:px-8 lg:py-14 dark:border-amber-400/15 dark:bg-[#0D1224]/90">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800 dark:text-amber-300">Simple by design</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">How CareSync works</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">Click any step to see exactly how booking, payment, and care work inside CareSync.</p>
        </div>
        <Link href="/doctors" className="inline-flex items-center gap-1.5 rounded-xl bg-[#1e1b4b] px-4 py-2.5 text-xs font-semibold text-amber-200 shadow-sm transition hover:-translate-y-0.5 hover:bg-[#1e3a8a]">
          Start Booking Now <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-12">
        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
          {STEPS.map((step, idx) => {
            const isSelected = idx === active;
            const Icon = step.Icon;
            return (
              <button key={step.number} type="button" onClick={() => setActive(idx)} className={`group relative flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-300 ${isSelected ? "-translate-y-0.5 border-amber-400/70 bg-gradient-to-br from-white via-white to-amber-50/60 shadow-[0_16px_36px_rgba(30,27,75,0.1)] dark:border-amber-400/50 dark:from-slate-900 dark:to-[#1e1b4b]/60" : "border-slate-200/80 bg-white/75 hover:-translate-y-0.5 hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900/60"}`}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`flex size-9 items-center justify-center rounded-xl text-xs font-bold transition-colors ${isSelected ? "bg-[#1e1b4b] text-amber-300" : "bg-teal-50 text-teal-800 dark:bg-slate-800 dark:text-teal-300"}`}>{step.number}</span>
                    <Icon className={`h-4 w-4 transition-transform duration-300 ${isSelected ? "scale-110 text-amber-600" : "text-slate-400 group-hover:text-teal-700"}`} />
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-slate-950 dark:text-white">{step.title}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300">{step.description}</p>
                </div>
                {isSelected && <motion.div layoutId="stepActiveBar" className="mt-3.5 h-1 w-12 rounded-full bg-gradient-to-r from-[#1e1b4b] to-amber-500" />}
              </button>
            );
          })}
        </div>

        <div className="relative flex flex-col justify-between overflow-hidden rounded-[1.85rem] border border-amber-400/35 bg-gradient-to-br from-[#17153b] via-[#1e1b4b] to-[#162447] p-6 text-white shadow-[0_24px_55px_rgba(30,27,75,0.2)] sm:p-7 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="rounded-full border border-amber-400/35 bg-amber-400/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">{current.label}</span>
            <span className="font-mono text-xs font-bold text-amber-200/80">{current.number} / 04</span>
          </div>

          <div className="relative my-4 min-h-[168px]">
            <AnimatePresence mode="wait">
              {active === 0 && (
                <motion.div key="sim-0" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="relative space-y-2.5 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-xl">
                  <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/50 px-3 py-2 text-xs text-amber-200">
                    <Search className="h-3.5 w-3.5 text-amber-300" />
                    <span>Searching: <strong>Cardiology · Dhaka</strong></span>
                  </div>
                  <motion.div animate={{ scale: [1, 1.02, 1] }} transition={{ duration: 1.6, repeat: Infinity }} className="flex items-center justify-between rounded-xl border border-emerald-400/40 bg-white/10 p-3">
                    <div>
                      <p className="text-xs font-bold text-white">Dr. Farhan Kabir</p>
                      <p className="text-[11px] text-slate-300">Cardiology · ★ 4.9 · ৳1,400</p>
                    </div>
                    <span className="rounded-lg bg-amber-400 px-2.5 py-1 text-[10px] font-bold text-slate-950">Select Doctor</span>
                  </motion.div>
                  <motion.div animate={{ x: [0, -10, -10], y: [0, -14, -14], scale: [1, 0.85, 1] }} transition={{ duration: 1.8, repeat: Infinity }} className="pointer-events-none absolute bottom-2 right-6 text-amber-300 drop-shadow">
                    <MousePointer2 className="h-5 w-5 fill-amber-300" />
                  </motion.div>
                </motion.div>
              )}

              {active === 1 && (
                <motion.div key="sim-1" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-3 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-xl">
                  <p className="text-xs font-semibold text-slate-200">Available Consultation Slots (Today)</p>
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
                    <span className="rounded-xl border border-white/15 bg-white/5 py-2 text-slate-300">10:30 AM</span>
                    <motion.span animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 1.4, repeat: Infinity }} className="rounded-xl border border-emerald-400 bg-emerald-500/25 py-2 text-emerald-200 shadow">04:30 PM ✓</motion.span>
                    <span className="rounded-xl border border-white/15 bg-white/5 py-2 text-slate-300">06:00 PM</span>
                  </div>
                  <p className="text-[11px] text-amber-200/90">Tap any green slot to lock your 30-min video or clinic visit.</p>
                </motion.div>
              )}
              {active === 2 && (
                <motion.div key="sim-2" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-3 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-xl">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">SSLCommerz Checkout</span>
                    <span className="font-bold text-amber-300">৳1,400 BDT</span>
                  </div>
                  <motion.div initial={{ scale: 0.96 }} animate={{ scale: 1 }} className="flex items-center gap-2.5 rounded-xl border border-emerald-400/40 bg-emerald-500/20 p-3 text-xs text-emerald-200">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
                    <div>
                      <p className="font-bold">Payment Confirmed!</p>
                      <p className="text-[11px] opacity-90">Slot booked &amp; PDF receipt generated instantly.</p>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {active === 3 && (
                <motion.div key="sim-3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-2.5 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-xl">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-amber-300"><FileText className="h-4 w-4" /> Digital Care Plan</span>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">Completed</span>
                  </div>
                  <p className="text-xs leading-5 text-slate-200">View doctor prescription, diagnosis notes, and download your official receipt anytime in your dashboard.</p>
                  <div className="flex items-center gap-1.5 text-[11px] text-amber-200">
                    <ShieldCheck className="h-3.5 w-3.5" /> All visit history saved in one secure portal
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
            <div className="flex items-center gap-1.5">
              {STEPS.map((s, i) => (
                <button key={s.number} type="button" aria-label={`Step ${i + 1}`} onClick={() => setActive(i)} className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-amber-400" : "w-1.5 bg-white/30"}`} />
              ))}
            </div>
            <Link href={current.ctaHref} className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-300 to-amber-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
              {current.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
