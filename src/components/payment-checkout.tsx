"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { ProtectedRoute } from "@/components/protected-route";
import { apiGet, apiPost, formatDateTime, populatedDoctor, type Appointment } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

function CheckoutForm({ appointmentId }: { appointmentId: string }) {
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    apiGet<Appointment>(`/api/appointments/${encodeURIComponent(appointmentId)}`)
      .then((result) => {
        if (active) {
          setAppointment(result);
          setError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [appointmentId]);

  const beginCheckout = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const checkout = await apiPost<{
        paymentId: string;
        gatewayUrl: string;
        amount: number;
        currency: string;
      }>("/api/payments", {
        appointmentId,
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
      });
      window.location.assign(checkout.gatewayUrl);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      setSubmitting(false);
    }
  };

  if (loading) return <AsyncStateBoundary state="loading" />;
  if (error && !appointment) return <AsyncStateBoundary state="error" message={error} />;
  const doctor = appointment ? populatedDoctor(appointment.doctor) : null;
  if (!appointment || appointment.status !== "booked") {
    return <AsyncStateBoundary state="empty" message="This appointment is not eligible for payment." />;
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
      <section className="glass-surface rounded-3xl p-6 sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Secure checkout</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Complete your appointment payment</h1>
        <div className="mt-6 rounded-2xl border border-teal-100 bg-teal-50/60 p-5">
          <p className="font-semibold text-slate-950">{doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "Specialist consultation"}</p>
          <p className="mt-1 text-sm text-slate-600">{formatDateTime(appointment.startsAt)}</p>
          {doctor?.specialization && <p className="mt-1 text-sm text-teal-800">{doctor.specialization}</p>}
          {doctor && <p className="mt-4 text-2xl font-semibold text-slate-950">{doctor.consultationFee} <span className="text-sm font-medium text-slate-500">BDT</span></p>}
        </div>
        <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={(event) => void beginCheckout(event)}>
          <label className="text-sm font-medium text-slate-700">Mobile phone<input autoComplete="tel" className="field-control" maxLength={32} minLength={7} onChange={(event) => setPhone(event.target.value)} required value={phone} /></label>
          <label className="text-sm font-medium text-slate-700">City<input autoComplete="address-level2" className="field-control" maxLength={80} minLength={2} onChange={(event) => setCity(event.target.value)} required value={city} /></label>
          <label className="text-sm font-medium text-slate-700 sm:col-span-2">Billing address<input autoComplete="street-address" className="field-control" maxLength={180} minLength={3} onChange={(event) => setAddress(event.target.value)} required value={address} /></label>
          <label className="text-sm font-medium text-slate-700">Postal code<input autoComplete="postal-code" className="field-control" maxLength={16} minLength={2} onChange={(event) => setPostalCode(event.target.value)} required value={postalCode} /></label>
          {error && <p aria-live="assertive" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900 sm:col-span-2">{error}</p>}
          <p className="text-xs leading-5 text-slate-500 sm:col-span-2">You will be redirected to SSLCommerz to complete payment. CareSync marks payment successful only after server-side provider validation.</p>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button className="rounded-xl bg-teal-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-900 disabled:cursor-wait disabled:opacity-60" disabled={submitting} type="submit">{submitting ? "Connecting to secure checkout…" : "Continue to payment"}</button>
            <Link className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-white" href="/appointments">Back to appointments</Link>
          </div>
        </form>
      </section>
    </main>
  );
}

export function PaymentCheckout({ appointmentId }: { appointmentId: string }) {
  return <ProtectedRoute allowedRoles={["user"]}><CheckoutForm appointmentId={appointmentId} /></ProtectedRoute>;
}
