"use client";

import Link from "next/link";
import { useEffect, useRef, type MouseEvent } from "react";
import { ArrowRight, CreditCard, Headphones, ShieldCheck, Sparkles } from "lucide-react";

interface SandGrain {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

export function AboutCareSyncSection() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const grainsRef = useRef<SandGrain[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const next: SandGrain[] = [];
      for (const g of grainsRef.current) {
        g.x += g.vx + Math.sin(g.y * 0.08) * 0.12;
        g.y += g.vy;
        g.vy += 0.004;
        g.vx *= 0.96;
        g.vy = Math.min(g.vy * 0.985, 0.35);
        g.alpha -= 0.0045;
        if (g.alpha > 0.02) {
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${g.color}, ${g.alpha})`;
          ctx.fill();
          next.push(g);
        }
      }
      grainsRef.current = next;
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const spawnSand = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const palette = ["217, 119, 6", "245, 158, 11", "30, 58, 138", "13, 148, 136"];
    if (Math.random() > 0.65) for (let i = 0; i < 1; i++) {
      grainsRef.current.push({
        x: x + (Math.random() * 14 - 7),
        y: y + (Math.random() * 14 - 7),
        vx: (Math.random() - 0.5) * 0.22,
        vy: 0.08 + Math.random() * 0.14,
        size: 0.75 + Math.random() * 0.75,
        alpha: 0.28 + Math.random() * 0.14,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
    if (grainsRef.current.length > 260) {
      grainsRef.current = grainsRef.current.slice(-260);
    }
  };

  return (
    <section
      id="about"
      onMouseMove={spawnSand}
      className="relative mx-3 my-4 overflow-hidden rounded-[1.75rem] border border-white/85 bg-gradient-to-r from-white/85 via-white/75 to-amber-50/45 px-5 py-6 shadow-[0_14px_40px_rgba(30,27,75,0.05)] backdrop-blur-2xl sm:mx-auto sm:my-5 sm:max-w-7xl sm:px-7 sm:py-7 dark:border-amber-400/20 dark:bg-[#0D1224]/85"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />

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
