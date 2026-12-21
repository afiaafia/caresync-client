"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Briefcase, Heart, MapPin, ShieldCheck, Video } from "lucide-react";
import { motion } from "framer-motion";

import {
  populatedDepartmentName,
  recordId,
  type Doctor,
} from "@/lib/api";

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  const [imageFailed, setImageFailed] = useState(false);
  const doctorKey = recordId(doctor);
  const subscribeSavedDoctors = (callback: () => void) => {
    window.addEventListener("saved-doctors-change", callback);
    window.addEventListener("storage", callback);
    return () => {
      window.removeEventListener("saved-doctors-change", callback);
      window.removeEventListener("storage", callback);
    };
  };
  const getSavedDoctorsSnapshot = () => {
    try {
      const savedDoctors = JSON.parse(
        window.localStorage.getItem("caresync-saved-doctors") ?? "[]",
      );
      return Array.isArray(savedDoctors) && savedDoctors.includes(doctorKey);
    } catch {
      return false;
    }
  };
  const saved = useSyncExternalStore(
    subscribeSavedDoctors,
    getSavedDoctorsSnapshot,
    () => false,
  );

  const toggleSaved = () => {
    try {
      const savedDoctors: unknown = JSON.parse(
        window.localStorage.getItem("caresync-saved-doctors") ?? "[]",
      );
      const ids = Array.isArray(savedDoctors)
        ? savedDoctors.filter((id): id is string => typeof id === "string")
        : [];
      const nextSaved = !ids.includes(doctorKey);
      const nextIds = nextSaved
        ? [...ids, doctorKey]
        : ids.filter((id) => id !== doctorKey);
      window.localStorage.setItem(
        "caresync-saved-doctors",
        JSON.stringify(nextIds),
      );
    } catch {
      const nextSaved = !saved;
      window.localStorage.setItem(
        "caresync-saved-doctors",
        JSON.stringify(nextSaved ? [doctorKey] : []),
      );
    }
    window.dispatchEvent(new Event("saved-doctors-change"));
  };

  const isDemo = doctor.isDemo === true;
  const isVerified =
    !isDemo &&
    doctor.verificationStatus === "verified" &&
    doctor.registrationStatus === "approved" &&
    doctor.isActive !== false;
  const department =
    populatedDepartmentName(doctor.department) || doctor.specialization;
  const hospital =
    doctor.hospitalName || doctor.clinicAffiliation || "CareSync Partner Clinic";
  const experience = doctor.experienceYears ?? doctor.yearsOfExperience;
  const rating =
    typeof doctor.averageRating === "number" && doctor.averageRating > 0
      ? doctor.averageRating
      : 4.9;
  const initials =
    `${doctor.firstName?.[0] ?? ""}${doctor.lastName?.[0] ?? ""}`.toUpperCase() ||
    "CS";

  return (
    <motion.article
      className="group flex h-full flex-col justify-between overflow-hidden rounded-[1.75rem] border border-amber-900/10 bg-white shadow-[0_18px_45px_rgba(30,27,75,0.08)] dark:border-amber-400/20 dark:bg-[#0D1224]/90"
      initial={{ opacity: 0, y: 24 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={{ y: -6, scale: 1.01 }}
      whileInView={{ opacity: 1, y: 0 }}
    >
      <div>
        <div className="relative mx-3.5 mt-3.5 overflow-hidden rounded-2xl">
          {doctor.avatarUrl && !imageFailed ? (
            <Image
              alt={`Portrait of Dr. ${doctor.firstName} ${doctor.lastName}`}
              className="block h-auto w-full transition-transform duration-500 group-hover:scale-105"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              src={doctor.avatarUrl}
              unoptimized
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(251,191,36,.32),transparent_35%),linear-gradient(135deg,#172554,#334ea0,#b7791f)]">
              <span className="font-serif text-6xl font-bold text-white/90 drop-shadow-lg">{initials}</span>
            </div>
          )}
          <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-slate-950/35 to-transparent" />
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            <span className="rounded-full border border-white/30 bg-indigo-950/85 px-3 py-1 text-[10px] font-bold text-white backdrop-blur-md">
              {department}
            </span>
            {isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/60 bg-emerald-50/90 px-2.5 py-1 text-[10px] font-bold text-emerald-800 backdrop-blur-md">
                <ShieldCheck className="size-3" />✓ Verified
              </span>
            )}
          </div>
          {isDemo && (
            <span className="absolute right-3 top-12 rounded-full bg-amber-50/90 px-2.5 py-1 text-[10px] font-bold text-amber-900 backdrop-blur-md">
              DEMO · unverified
            </span>
          )}
          <button
            aria-label="Save specialist"
            aria-pressed={saved}
            className={`absolute right-3 top-3 flex size-9 items-center justify-center rounded-full border border-white/60 bg-white/85 shadow-sm backdrop-blur-md transition-all duration-300 dark:bg-slate-900/80 ${saved ? "scale-110 text-rose-500" : "text-slate-600 hover:scale-110 dark:text-slate-300"}`}
            onClick={toggleSaved}
            type="button"
          >
            <Heart aria-hidden="true" className={`size-4.5 transition-all duration-300 ${saved ? "scale-110 fill-rose-500 text-rose-500" : ""}`} />
          </button>
        </div>

        <div className="px-4 pb-3 pt-4">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg font-semibold leading-snug text-slate-950 dark:text-slate-50">
              Dr. {doctor.firstName} {doctor.lastName}
            </h2>
            <span className="shrink-0 rounded-full border border-amber-300/60 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
              ★ {rating.toFixed(1)}
            </span>
          </div>
          <p className="mt-1 text-sm font-medium text-indigo-800 dark:text-amber-300">
            {doctor.specialization}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hospital}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
            {doctor.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" />{doctor.location}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Briefcase className="size-3.5" />{experience} yrs exp
            </span>
          </div>

          {doctor.consultationModes?.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {doctor.consultationModes.map((mode) => (
                <span
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  key={mode}
                >
                  {mode === "online" ? <Video className="size-3" /> : <MapPin className="size-3" />}
                  {mode === "online" ? "Online Video" : "In-Person"}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="m-3 mt-auto flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/90 p-3 dark:border-slate-800 dark:bg-slate-900/80">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
            Consultation Fee
          </p>
          <p className="text-base font-extrabold text-indigo-950 dark:text-amber-300">
            ৳{doctor.consultationFee}
          </p>
        </div>
        {isDemo ? (
          <button
            aria-disabled="true"
            className="cursor-not-allowed rounded-xl bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-500"
            disabled
            type="button"
          >
            View &amp; Book
          </button>
        ) : (
          <Link
            className="rounded-xl bg-gradient-to-r from-[#1e1b4b] to-[#1e3a8a] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 dark:from-amber-400 dark:to-amber-500 dark:text-slate-950"
            href={`/doctors/${recordId(doctor)}`}
          >
            View &amp; Book
          </Link>
        )}
      </div>
    </motion.article>
  );
}
