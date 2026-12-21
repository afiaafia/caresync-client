import Link from "next/link";
import { ShieldCheck, Video, MapPin } from "lucide-react";
import { motion } from "framer-motion";

import { Avatar } from "@/components/avatar";
import {
  formatMoney,
  populatedDepartmentName,
  recordId,
  type Doctor,
} from "@/lib/api";

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  const isDemo = doctor.isDemo === true;
  const isVerified = !isDemo &&
    doctor.verificationStatus === "verified" &&
    doctor.registrationStatus === "approved" &&
    doctor.isActive !== false;
  const profileHref = `/doctors/${recordId(doctor)}${isDemo ? "?demo=true" : ""}`;

  return (
    <motion.article
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-amber-900/10 bg-white p-5 shadow-[0_18px_45px_rgba(30,27,75,0.07)] transition-colors dark:border-amber-400/20 dark:bg-[#0D1224]/90 dark:backdrop-blur-xl"
      initial={{ opacity: 0, y: 24 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={{ y: -6, scale: 1.01 }}
      whileInView={{ opacity: 1, y: 0 }}
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1e1b4b] via-amber-500 to-[#1e3a8a] dark:from-amber-400 dark:via-yellow-500 dark:to-amber-500" />
      <div className="flex items-start justify-between gap-3">
        <Avatar className="size-14 rounded-2xl text-lg" image={doctor.avatarUrl} name={`${doctor.firstName} ${doctor.lastName}`} />
        {isDemo ? (
          <span className="max-w-40 rounded-full bg-amber-50 px-3 py-1 text-right text-xs font-semibold text-amber-900">DEMO · unverified</span>
        ) : isVerified ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300"><ShieldCheck className="size-3.5" />Verified clinician</span>
        ) : (
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold capitalize text-amber-800">{doctor.verificationStatus ?? "Verification pending"}</span>
        )}
      </div>
      <h2 className="mt-5 text-lg font-semibold text-slate-950 dark:text-slate-50">{isDemo ? "" : "Dr. "}{doctor.firstName} {doctor.lastName}</h2>
      {isDemo && <p className="mt-1 text-xs font-medium text-amber-900">Fictional sample profile · not a real clinician</p>}
      {doctor.professionalTitle && <p className="mt-1 text-sm text-slate-600">{doctor.professionalTitle}</p>}
      <p className="mt-1 text-sm font-medium text-teal-800">{doctor.specialization}</p>
      {populatedDepartmentName(doctor.department) && (
        <p className="mt-2 text-sm text-slate-600">{populatedDepartmentName(doctor.department)}</p>
      )}
      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm">
        <div>
          <dt className="text-xs text-slate-500">Experience</dt>
          <dd className="mt-1 font-medium text-slate-900">{doctor.yearsOfExperience} years</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Consultation</dt>
          <dd className="mt-1 font-medium text-slate-900">{formatMoney(doctor.consultationFee)} BDT</dd>
        </div>
      </dl>
      {doctor.qualifications?.length ? <p className="mt-3 line-clamp-2 text-sm text-slate-600">{doctor.qualifications.join(" · ")}</p> : null}
      {doctor.ratingCount ? (
        <p className="mt-3 text-sm font-medium text-amber-700">★ {doctor.averageRating?.toFixed(1)} <span className="font-normal text-slate-500">({doctor.ratingCount} patient ratings)</span></p>
      ) : <p className="mt-3 text-xs text-slate-500">No patient ratings yet</p>}
      {doctor.location && <p className="mt-3 text-sm text-slate-600">{doctor.location}</p>}
      {doctor.consultationModes?.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {doctor.consultationModes.map((mode) => (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300" key={mode}>
              {mode === "online" ? <Video className="size-3" /> : <MapPin className="size-3" />}
              {mode === "online" ? "Online Video" : "In-Person"}
            </span>
          ))}
        </div>
      ) : null}
      <div className="mt-auto flex flex-col gap-2 pt-5">
        {isDemo ? (
          <button aria-disabled="true" className="cursor-not-allowed rounded-xl bg-slate-200 px-4 py-3 text-sm font-semibold text-slate-600" disabled type="button" title="Fictional demo profiles cannot be booked">
            Demo · booking disabled
          </button>
        ) : (
          <Link className="relative inline-flex w-full items-center justify-center overflow-hidden rounded-xl border border-amber-400/40 bg-gradient-to-r from-[#1e1b4b] to-[#1e3a8a] px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(30,27,75,.22)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(30,58,138,.32)] active:scale-[0.98] dark:border-amber-300/30 dark:bg-gradient-to-r dark:from-amber-400 dark:via-yellow-500 dark:to-amber-500 dark:text-slate-950 dark:shadow-[0_0_25px_rgba(251,191,36,.3)]" href={`/doctors/${recordId(doctor)}#availability`}>
            <span className="absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-20deg] bg-white/25 transition-all duration-700 group-hover:left-[120%]" />
            Book Appointment
          </Link>
        )}
        <Link className="inline-flex items-center justify-center rounded-xl border border-teal-700 px-4 py-2.5 text-sm font-semibold text-teal-800 transition hover:bg-teal-50 active:scale-[0.98] dark:border-teal-600 dark:text-teal-300 dark:hover:bg-teal-950/40" href={profileHref}>
          View profile
        </Link>
      </div>
    </motion.article>
  );
}
