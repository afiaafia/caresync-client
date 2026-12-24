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
      className="mx-3 my-6 rounded-[2rem] border border-amber-900/10 bg-white/95 px-4 py-10 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-6 sm:max-w-7xl sm:px-6 lg:px-8 lg:py-11 dark:border-amber-400/15 dark:bg-[#0D1224]/90"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800 dark:text-amber-300">Simple by design</p>
        <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">How CareSync works</h2>
        <p className="mt-2.5 text-sm leading-6 text-slate-600 dark:text-slate-300">From finding a specialist to keeping your visit organized, each step is clear.</p>
      </div>

      {/* Animated Moving Care-Bot Character Track (Desktop) */}
      <div className="relative mx-auto mt-6 hidden max-w-5xl px-12 lg:block">
        <div className="relative h-16">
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
              {/* Chibi Anime Doctor with Walking Legs & Waving Hand */}
              <svg width="48" height="48" viewBox="0 0 64 64" fill="none" aria-hidden="true" className="drop-shadow-md">
                {/* Anime Hair & Headband */}
                <path d="M18 24C18 14 24 9 32 9C40 9 46 14 46 24C46 28 44 31 44 31H20C20 31 18 28 18 24Z" fill="#1E1B4B" />
                <rect x="24" y="10" width="16" height="5" rx="2.5" fill="#F8FAFC" stroke="#F59E0B" strokeWidth="1.2" />
                <path d="M32 11.2V13.8M30.7 12.5H33.3" stroke="#0F766E" strokeWidth="1.4" strokeLinecap="round" />
                {/* Face */}
                <circle cx="32" cy="24" r="10.5" fill="#FDE6D8" />
                {/* Anime Eyes */}
                <ellipse cx="28.2" cy="23.5" rx="1.8" ry="2.4" fill="#1E1B4B" />
                <circle cx="27.7" cy="22.7" r="0.7" fill="#FFFFFF" />
                <ellipse cx="35.8" cy="23.5" rx="1.8" ry="2.4" fill="#1E1B4B" />
                <circle cx="35.3" cy="22.7" r="0.7" fill="#FFFFFF" />
                {/* Blush & Smile */}
                <ellipse cx="25.5" cy="26.2" rx="1.8" ry="0.9" fill="#FCA5A5" opacity="0.7" />
                <ellipse cx="38.5" cy="26.2" rx="1.8" ry="0.9" fill="#FCA5A5" opacity="0.7" />
                <path d="M30 27.5C31 28.7 33 28.7 34 27.5" stroke="#9F1239" strokeWidth="1.5" strokeLinecap="round" />
                {/* White Doctor Coat & Stethoscope */}
                <path d="M22 35H42L45 50H19L22 35Z" fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M27 35C27 40 37 40 37 35" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="32" cy="41.5" r="2" fill="#F59E0B" />
                {/* Left Arm */}
                <path d="M21 37L16 44" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
                <path d="M21 37L16 44" stroke="#1E1B4B" strokeWidth="1.6" strokeLinecap="round" />
                {/* Waving Right Arm */}
                <motion.g animate={{ rotate: [-14, 18, -14] }} transition={{ duration: 0.65, repeat: Infinity }} style={{ transformOrigin: "43px 37px" }}>
                  <path d="M43 37L51 30" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
                  <path d="M43 37L51 30" stroke="#1E1B4B" strokeWidth="1.6" strokeLinecap="round" />
                  <circle cx="51.5" cy="29.5" r="2.2" fill="#FDE6D8" />
                </motion.g>
                {/* Walking Legs */}
                <motion.line x1="28" y1="50" x2="26" y2="59" stroke="#1E1B4B" strokeWidth="3.2" strokeLinecap="round" animate={{ x2: [24, 30, 24] }} transition={{ duration: 0.55, repeat: Infinity }} />
                <motion.line x1="36" y1="50" x2="38" y2="59" stroke="#1E1B4B" strokeWidth="3.2" strokeLinecap="round" animate={{ x2: [40, 34, 40] }} transition={{ duration: 0.55, repeat: Infinity }} />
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
