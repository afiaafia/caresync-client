"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CalendarCheck2, CreditCard, Search, Stethoscope } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Find Specialist",
    description: "Search verified doctors by specialty, department, or location.",
    Icon: Search,
    statusText: "Searching BMDC specialists...",
  },
  {
    number: "02",
    title: "Pick Slot",
    description: "Review real availability published by the care team.",
    Icon: CalendarCheck2,
    statusText: "Checking live clinic slots...",
  },
  {
    number: "03",
    title: "Instant Payment",
    description: "Request your appointment securely through your patient account.",
    Icon: CreditCard,
    statusText: "Verifying SSLCommerz payment...",
  },
  {
    number: "04",
    title: "Get Consultation",
    description: "Keep upcoming and past appointments together in one place.",
    Icon: Stethoscope,
    statusText: "Ready for consultation!",
  },
];

export function HowItWorksAnimated() {
  const [activeStep, setActiveStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEPS.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [paused]);

  const progressPercent = (activeStep / (STEPS.length - 1)) * 100;

  return (
    <section
      id="how-it-works"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mx-3 my-6 rounded-[2rem] border border-amber-900/10 bg-white/95 px-4 py-14 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:max-w-7xl sm:px-6 lg:px-8 lg:py-16 dark:border-amber-400/15 dark:bg-[#0D1224]/90"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800 dark:text-amber-300">Simple by design</p>
        <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">How CareSync works</h2>
        <p className="mt-2.5 text-sm leading-6 text-slate-600 dark:text-slate-300">From finding a specialist to keeping your visit organized, each step is clear.</p>
      </div>

      {/* Animated Moving Care-Bot Character Track (Desktop) */}
      <div className="relative mx-auto mt-10 hidden max-w-5xl px-12 lg:block">
        <div className="relative h-20">
          {/* Background Track Line */}
          <div className="absolute inset-x-0 bottom-3 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800" />
          {/* Glowing Progress Fill */}
          <motion.div
            animate={{ width: `${progressPercent}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            className="absolute bottom-3 left-0 h-1.5 rounded-full bg-gradient-to-r from-[#1e1b4b] via-teal-600 to-amber-500"
          />

          {/* Step Node Dots */}
          {STEPS.map((st, idx) => (
            <button
              key={st.number}
              type="button"
              aria-label={`Go to ${st.title}`}
              onClick={() => setActiveStep(idx)}
              style={{ left: `${(idx / (STEPS.length - 1)) * 100}%` }}
              className={`absolute bottom-1.5 -translate-x-1/2 rounded-full transition-all duration-300 ${
                idx <= activeStep
                  ? "size-4 bg-amber-400 ring-4 ring-amber-400/25"
                  : "size-3 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700"
              }`}
            />
          ))}

          {/* Moving Cute Anime Care-Bot Character */}
          <motion.div
            animate={{ left: `${progressPercent}%` }}
            transition={{ type: "spring", stiffness: 110, damping: 18 }}
            className="pointer-events-none absolute bottom-5 -translate-x-1/2"
          >
            <motion.div
              animate={{ y: [0, -6, 0], rotate: [-3, 3, -3] }}
              transition={{ duration: 0.7, repeat: Infinity, ease: "easeInOut" }}
              className="flex flex-col items-center"
            >
              <span className="mb-1 whitespace-nowrap rounded-full border border-amber-300/80 bg-[#1e1b4b] px-2.5 py-0.5 text-[10px] font-semibold text-amber-200 shadow-md">
                {STEPS[activeStep].statusText}
              </span>
              {/* Cute SVG Medical Mascot */}
              <svg width="46" height="46" viewBox="0 0 64 64" fill="none" aria-hidden="true" className="drop-shadow-md">
                <circle cx="32" cy="10" r="4" fill="#F59E0B" />
                <line x1="32" y1="14" x2="32" y2="20" stroke="#1E1B4B" strokeWidth="3" strokeLinecap="round" />
                <rect x="14" y="20" width="36" height="28" rx="14" fill="#1E1B4B" stroke="#FBBF24" strokeWidth="2.5" />
                <rect x="20" y="26" width="24" height="14" rx="7" fill="#0F172A" />
                <circle cx="27" cy="33" r="2.8" fill="#38BDF8" />
                <circle cx="37" cy="33" r="2.8" fill="#38BDF8" />
                <path d="M29 37.5C30.5 39 33.5 39 35 37.5" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
                <path d="M23 50H41L44 58H20L23 50Z" fill="#0F766E" />
                <path d="M32 52V56M30 54H34" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* 4 Step Cards */}
      <ol className="relative mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => {
          const isActive = index === activeStep;
          const Icon = step.Icon;
          return (
            <motion.li
              key={step.number}
              onClick={() => setActiveStep(index)}
              animate={{
                y: isActive ? -6 : 0,
                scale: isActive ? 1.02 : 1,
              }}
              transition={{ type: "spring", stiffness: 240, damping: 22 }}
              className={`relative cursor-pointer rounded-2xl border p-6 transition-colors duration-300 ${
                isActive
                  ? "border-amber-400/80 bg-gradient-to-b from-white via-white to-amber-50/50 shadow-[0_20px_45px_rgba(30,27,75,0.12)] dark:border-amber-400/50 dark:from-slate-900 dark:to-[#1e1b4b]/60"
                  : "border-slate-200/90 bg-white/85 hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900/75"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex size-11 items-center justify-center rounded-2xl text-sm font-bold transition-colors ${
                    isActive
                      ? "bg-[#1e1b4b] text-amber-300 shadow-md"
                      : "bg-teal-50 text-teal-800 ring-1 ring-teal-100 dark:bg-teal-950/60 dark:text-teal-300"
                  }`}
                >
                  {step.number}
                </span>
                <span
                  className={`flex size-9 items-center justify-center rounded-xl transition-transform duration-300 ${
                    isActive ? "scale-110 bg-amber-100/80 text-amber-800" : "bg-slate-100 text-slate-500 dark:bg-slate-800"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-950 dark:text-slate-50">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{step.description}</p>
            </motion.li>
          );
        })}
      </ol>
    </section>
  );
}
