"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, MapPin, Sparkles, Star } from "lucide-react";
import { recordId, type Doctor } from "@/lib/api";

export function FeaturedSpotlightCarousel({ doctors }: { doctors: Doctor[] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const sevenByCategory = useMemo(() => {
    const seen = new Set<string>();
    const picked: { category: string; doctor: Doctor }[] = [];
    for (const doc of doctors) {
      const cat =
        typeof doc.department === "object" && doc.department
          ? doc.department.name
          : doc.specialization || "Specialist";
      if (!seen.has(cat.toLowerCase())) {
        seen.add(cat.toLowerCase());
        picked.push({ category: cat, doctor: doc });
      }
      if (picked.length === 7) break;
    }
    if (picked.length < 7) {
      for (const doc of doctors) {
        if (picked.some((p) => recordId(p.doctor) === recordId(doc))) continue;
        const cat =
          typeof doc.department === "object" && doc.department
            ? doc.department.name
            : doc.specialization || "Specialist";
        picked.push({ category: cat, doctor: doc });
        if (picked.length === 7) break;
      }
    }
    return picked;
  }, [doctors]);

  useEffect(() => {
    if (paused || sevenByCategory.length <= 1) return;
    const t = window.setInterval(() => setActiveIdx((c) => (c + 1) % sevenByCategory.length), 3400);
    return () => window.clearInterval(t);
  }, [paused, sevenByCategory.length]);

  if (!sevenByCategory.length) return null;
  const total = sevenByCategory.length;
  const safeIdx = ((activeIdx % total) + total) % total;
  const prevIdx = (safeIdx - 1 + total) % total;
  const nextIdx = (safeIdx + 1) % total;
  const slots = [
    { pos: "left" as const, item: sevenByCategory[prevIdx], idx: prevIdx },
    { pos: "center" as const, item: sevenByCategory[safeIdx], idx: safeIdx },
    { pos: "right" as const, item: sevenByCategory[nextIdx], idx: nextIdx },
  ];

  return (
    <div className="mt-8" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {sevenByCategory.map((entry, idx) => {
          const active = idx === safeIdx;
          return (
            <button
              key={`${entry.category}-${recordId(entry.doctor)}`}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-300 ${
                active
                  ? "bg-[#1e1b4b] text-amber-200 shadow-[0_8px_20px_rgba(30,27,75,0.22)] ring-1 ring-amber-400/50 dark:bg-amber-400 dark:text-slate-950"
                  : "border border-slate-200/90 bg-white/80 text-slate-600 hover:-translate-y-0.5 hover:border-amber-400 hover:text-[#1e1b4b] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {entry.category}
            </button>
          );
        })}
      </div>

      <div className="relative mt-7 flex items-center justify-center">
        <button
          type="button"
          aria-label="Previous specialist"
          onClick={() => setActiveIdx((c) => (c - 1 + total) % total)}
          className="absolute left-0 z-20 flex size-10 items-center justify-center rounded-full border border-amber-400/30 bg-white/90 text-[#1e1b4b] shadow-lg backdrop-blur-md transition hover:scale-110 hover:bg-[#1e1b4b] hover:text-amber-200 sm:left-2 dark:bg-slate-900 dark:text-amber-300"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(_, info) => {
            if (info.offset.x < -45) setActiveIdx((c) => (c + 1) % total);
            else if (info.offset.x > 45) setActiveIdx((c) => (c - 1 + total) % total);
          }}
          className="grid w-full max-w-5xl cursor-grab grid-cols-1 items-center gap-5 px-6 active:cursor-grabbing lg:grid-cols-12"
        >
          {slots.map(({ pos, item, idx }) => {
            const doc = item.doctor;
            const dId = recordId(doc);
            const rawDoc = doc as unknown as Record<string, unknown>;
            const photo = (doc.imageUrl || rawDoc.image || rawDoc.photoUrl || rawDoc.avatarUrl) as string | undefined;
            const isCenter = pos === "center";
            return (
              <motion.div
                layout
                key={dId}
                initial={{ opacity: 0, x: 90, scale: 0.86 }}
                animate={{
                  opacity: isCenter ? 1 : 0.72,
                  x: 0,
                  scale: isCenter ? 1.02 : 0.92,
                }}
                transition={{ type: "spring", stiffness: 210, damping: 24, mass: 0.9 }}
                onClick={() => { if (!isCenter) setActiveIdx(idx); }}
                className={
                  isCenter
                    ? "lg:col-span-6 overflow-hidden rounded-[2rem] border border-amber-400/45 bg-gradient-to-b from-white via-white to-amber-50/40 shadow-[0_28px_70px_rgba(30,27,75,0.16)] dark:border-amber-400/30 dark:from-[#0f172a] dark:to-[#1e1b4b]/60"
                    : "hidden lg:col-span-3 lg:block cursor-pointer overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white/75 shadow-md hover:opacity-95 dark:border-slate-800 dark:bg-slate-900/70"
                }
              >
                <div className={`relative w-full overflow-hidden bg-slate-100 ${isCenter ? "h-64" : "h-44"}`}>
                  {photo ? (
                    <img alt={doc.firstName} src={photo} referrerPolicy="no-referrer" className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-105" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#1e1b4b] text-2xl font-bold text-amber-200">{doc.firstName?.[0]}</div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/70 to-transparent" />
                  <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#1e1b4b]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-200 backdrop-blur-md">{item.category}</span>
                    {isCenter && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-2.5 py-1 text-[10px] font-bold text-white">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </span>
                    )}
                  </div>
                  <span className="absolute bottom-3 right-3.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-bold text-slate-900 shadow">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {(doc.averageRating ?? 4.9).toFixed(1)}
                  </span>
                </div>

                <div className={isCenter ? "p-6" : "p-4"}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className={`font-bold text-slate-950 dark:text-white ${isCenter ? "text-xl" : "truncate text-sm"}`}>
                        Dr. {doc.firstName} {doc.lastName}
                      </h3>
                      <p className="mt-0.5 truncate text-xs font-medium text-teal-800 dark:text-amber-300">{doc.specialization}</p>
                    </div>
                  </div>
                  {isCenter && (
                    <>
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3.5 w-3.5 text-amber-600" />
                        <span>{doc.clinicAffiliation ?? "CareSync Medical Center"} · {doc.yearsOfExperience ?? 8} yrs exp</span>
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Consultation Fee</p>
                          <p className="text-lg font-bold text-[#1e1b4b] dark:text-amber-300">৳{Number(doc.consultationFee ?? 1000).toLocaleString("en-US")}</p>
                        </div>
                        <Link href={`/doctors/${encodeURIComponent(dId)}`} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#1e1b4b] to-[#1e3a8a] px-5 py-2.5 text-xs font-semibold text-amber-200 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
                          <Sparkles className="h-3.5 w-3.5" /> View &amp; Book <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        <button
          type="button"
          aria-label="Next specialist"
          onClick={() => setActiveIdx((c) => (c + 1) % total)}
          className="absolute right-0 z-20 flex size-10 items-center justify-center rounded-full border border-amber-400/30 bg-white/90 text-[#1e1b4b] shadow-lg backdrop-blur-md transition hover:scale-110 hover:bg-[#1e1b4b] hover:text-amber-200 sm:right-2 dark:bg-slate-900 dark:text-amber-300"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <p className="mt-4 text-center text-[11px] text-slate-400">Swipe left or right, or select any of the {total} clinical specialties above</p>
    </div>
  );
}
