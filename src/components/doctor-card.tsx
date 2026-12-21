import Link from "next/link";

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
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <Avatar className="size-14 rounded-2xl text-lg" image={doctor.avatarUrl} name={`${doctor.firstName} ${doctor.lastName}`} />
        {isDemo ? (
          <span className="max-w-40 rounded-full bg-amber-50 px-3 py-1 text-right text-xs font-semibold text-amber-900">DEMO · unverified</span>
        ) : isVerified ? (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">✓ Verified</span>
        ) : (
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold capitalize text-amber-800">{doctor.verificationStatus ?? "Verification pending"}</span>
        )}
      </div>
      <h2 className="mt-5 text-lg font-semibold text-slate-950">{isDemo ? "" : "Dr. "}{doctor.firstName} {doctor.lastName}</h2>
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
      {doctor.consultationModes?.length ? <p className="mt-3 text-xs text-slate-600">Available: {doctor.consultationModes.map((mode) => mode === "online" ? "Online" : "In person").join(" · ")}</p> : null}
      <div className="mt-auto grid gap-2 pt-5 sm:grid-cols-2">
        <Link className="inline-flex items-center justify-center rounded-xl border border-teal-700 px-4 py-3 text-sm font-semibold text-teal-800 transition hover:bg-teal-50" href={profileHref}>
          View profile
        </Link>
        {isDemo ? (
          <button aria-disabled="true" className="cursor-not-allowed rounded-xl bg-slate-200 px-4 py-3 text-sm font-semibold text-slate-600" disabled type="button" title="Fictional demo profiles cannot be booked">
            Demo · booking disabled
          </button>
        ) : (
          <Link className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-800" href={`/doctors/${recordId(doctor)}#availability`}>
            Book appointment
          </Link>
        )}
      </div>
    </article>
  );
}
