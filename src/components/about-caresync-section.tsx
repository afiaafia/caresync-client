"use client";

import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { ArrowRight, CreditCard, Headphones, ShieldCheck, Sparkles } from "lucide-react";

interface SparkleDot {
  id: number;
  x: number;
  y: number;
}

export function AboutCareSyncSection() {
  const [pos, setPos] = useState({ x: 50, y: 50, active: false });
  const [sparks, setSparks] = useState<SparkleDot[]>([]);

  const handleMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setPos({ x, y, active: true });
    if (Math.random() > 0.55) {
      const id = Date.now() + Math.random();
      setSparks((prev) => [...prev.slice(-10), { id, x: x + (Math.random() * 24 - 12), y: y + (Math.random() * 24 - 12) }]);
      window.setTimeout(() => {
        setSparks((prev) => prev.filter((s) => s.id !== id));
      }, 650);
    }
  };

  return (
    <section
      id="about"
      onMouseMove={handleMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className="relative mx-3 my-4 overflow-hidden rounded-[1.75rem] border border-white/85 bg-gradient-to-r from-white/85 via-white/75 to-amber-50/45 px-5 py-6 shadow-[0_14px_40px_rgba(30,27,75,0.05)] backdrop-blur-2xl sm:mx-auto sm:my-5 sm:max-w-7xl sm:px-7 sm:py-7 dark:border-amber-400/20 dark:bg-[#0D1224]/85"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${pos.x}px ${pos.y}px, rgba(251, 191, 36, 0.16), rgba(30, 58, 138, 0.06) 55%, transparent 80%)`,
        }}
      />

      {sparks.map((s) => (
        <span
          key={s.id}
          aria-hidden="true"
          style={{ left: s.x, top: s.y }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 animate-ping text-[10px] text-amber-500"
        >
          ✦
        </span>
      ))}

      <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-amber-900 ring-1 ring-amber-300/60 dark:bg-amber-400/10 dark:text-amber-300">
              <Sparkles className="h-2.5 w-2.5" /> About CareSync
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" /> 24/7 Care Desk
            </span>
          </div>

          <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl dark:text-white">
            Connected specialist care, <span className="text-[#1e3a8a] dark:text-amber-300">built for clarity.</span>
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
            BMDC-verified clinicians, encrypted SSLCommerz billing, and bilingual AI symptom triage in one calm workspace.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/85 px-3 py-1 shadow-2xs backdrop-blur-md transition hover:-translate-y-0.5 hover:border-amber-400/60 dark:border-slate-700 dark:bg-slate-900">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-600" /> BMDC Verified
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/85 px-3 py-1 shadow-2xs backdrop-blur-md transition hover:-translate-y-0.5 hover:border-teal-400/60 dark:border-slate-700 dark:bg-slate-900">
              <CreditCard className="h-3.5 w-3.5 text-teal-600" /> SSLCommerz Ready
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/85 px-3 py-1 shadow-2xs backdrop-blur-md transition hover:-translate-y-0.5 hover:border-indigo-400/60 dark:border-slate-700 dark:bg-slate-900">
              <Headphones className="h-3.5 w-3.5 text-indigo-600" /> support@caresync.health
            </span>
          </div>
        </div>

        <div id="contact" className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-xl bg-[#1e1b4b] px-4 py-2.5 text-xs font-semibold text-amber-200 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1e3a8a]"
          >
            Contact CareSync
          </Link>
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/90 px-4 py-2.5 text-xs font-semibold text-slate-800 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Explore Specialists <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
