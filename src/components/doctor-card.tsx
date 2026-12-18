import Link from "next/link";

import {
  formatMoney,
  populatedDepartmentName,
  recordId,
  type Doctor,
} from "@/lib/api";

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-teal-50 text-lg font-bold text-teal-800">
          {doctor.firstName.charAt(0)}{doctor.lastName.charAt(0)}
        </div>
        {doctor.verificationStatus === "verified" || !doctor.verificationStatus ? (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">✓ Verified</span>
        ) : (
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">{doctor.verificationStatus}</span>
        )}
      </div>
      <h2 className="mt-5 text-lg font-semibold text-slate-950">Dr. {doctor.firstName} {doctor.lastName}</h2>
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
          <dd className="mt-1 font-medium text-slate-900">{formatMoney(doctor.consultationFee)}</dd>
        </div>
      </dl>
      {doctor.location && <p className="mt-3 text-sm text-slate-600">{doctor.location}</p>}
      <Link className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-800" href={`/doctors/${recordId(doctor)}`}>
        View profile and availability
      </Link>
    </article>
  );
}
