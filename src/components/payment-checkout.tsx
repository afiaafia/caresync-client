"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, CreditCard, LockKeyhole, ShieldCheck } from "lucide-react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { ProtectedRoute } from "@/components/protected-route";
import { apiGet, apiPost, formatDateTime, populatedDoctor, type Appointment } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

function CheckoutForm({ appointmentId }: { appointmentId: string }) {
  const router = useRouter();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sandbox, setSandbox] = useState(false);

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
      const checkoutPromise = apiPost<{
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
      const checkout = await Promise.race([
        checkoutPromise,
        new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error("Payment gateway timed out")), 15_000)),
      ]);
      window.location.assign(checkout.gatewayUrl);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      setSandbox(true);
    } finally {
      setSubmitting(false);
    }
  };

  const completeSandbox = async (status: "success" | "failed" | "cancelled") => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await apiPost<{ paymentId: string; status: string }>(
        `/api/payments/sandbox/${encodeURIComponent(appointmentId)}`,
        { status },
      );
      const params = new URLSearchParams({ status });
      if (result.paymentId) params.set("paymentId", result.paymentId);
      router.push(`/payments/result?${params.toString()}`);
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

  const amount = appointment.consultationFee ?? doctor?.consultationFee ?? 0;

  return (
    <main className="flex-1 flex flex-col items-center justify-center w-full px-4 pt-20 pb-10">
      <div aria-hidden="true" className="pointer-events-none absolute left-[8%] top-3 h-72 w-72 rounded-full bg-indigo-500/10 blur-[90px]" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-16 right-[8%] h-72 w-72 rounded-full bg-amber-400/10 blur-[90px]" />
      <section className="relative mx-auto max-w-[390px] rounded-[2rem] border border-amber-900/12 bg-white/90 p-5 shadow-[0_24px_60px_rgba(30,27,75,0.12)] backdrop-blur-2xl dark:border-amber-400/20 dark:bg-[#0d1428]/90">
        <div className="flex justify-center">
          <span className="inline-flex  items-center gap-2 rounded-full border border-emerald-300/50 bg-emerald-50 px-4 text-xs font-bold text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300"><ShieldCheck className="size-4" />SSLCommerz Secure Gateway</span>
        </div>
        <header className="mt-2.5 text-center">
          <div className="mx-auto grid size-10 place-items-center rounded-xl bg-gradient-to-br from-[#1e1b4b] to-[#1e3a8a] text-amber-300 shadow-lg"><CreditCard className="size-5" /></div>
          <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-slate-950 dark:text-white">{sandbox ? "CareSync Sandbox Gateway" : "CareSync Payment Gateway"}</h1>
          <p className="mt-1 text-xs text-slate-500">{sandbox ? "The secure provider was unavailable." : "Review your consultation and billing details."}</p>
        </header>

        <div className="mt-2.5 space-y-2.5 rounded-xl border border-amber-900/10 bg-gradient-to-br from-slate-50/90 to-amber-50/50 p-3 dark:border-amber-400/15 dark:from-slate-950/40 dark:to-amber-400/5">
          <dl className="space-y-2 text-xs">
            <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">Specialist</dt><dd className="truncate font-semibold text-slate-950 dark:text-white">{doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "Specialist consultation"}</dd></div>
            <div className="flex items-center justify-between gap-3"><dt className="shrink-0 text-slate-500">Schedule</dt><dd className="text-right font-semibold text-slate-950 dark:text-white">{formatDateTime(appointment.startsAt)}</dd></div>
            <div className="flex items-center justify-between border-t border-amber-900/10 pt-2 dark:border-amber-400/15"><dt className="font-bold text-[#1e1b4b] dark:text-amber-300">Payable Amount</dt><dd className="text-base font-bold text-[#1e1b4b] dark:text-amber-300">৳{amount}</dd></div>
          </dl>
        </div>

        {sandbox ? (
          <div className="mt-2.5 space-y-1.5">
            {error && <p aria-live="assertive" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">{error}</p>}
            <div className="grid gap-2 sm:grid-cols-2">
              <button className=" rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-700 disabled:opacity-60" disabled={submitting} onClick={() => void completeSandbox("success")} type="button"><CheckCircle2 className="mr-2 inline size-4" />Authorize & Complete Payment</button>
              <button className=" rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-rose-700 disabled:opacity-60" disabled={submitting} onClick={() => void completeSandbox("failed")} type="button">Simulate Payment Failure</button>
            </div>
            <button className=" w-full rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200" disabled={submitting} onClick={() => void completeSandbox("cancelled")} type="button">Cancel & Return</button>
          </div>
        ) : (
          <form className="mt-2.5 grid grid-cols-2 gap-2" onSubmit={(event) => void beginCheckout(event)}>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-200">Mobile phone<input autoComplete="tel" className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white/70 px-2 text-xs outline-none focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/40" maxLength={32} minLength={7} onChange={(event) => setPhone(event.target.value)} required value={phone} /></label>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-200">City<input autoComplete="address-level2" className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white/70 px-2 text-xs outline-none focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/40" maxLength={80} minLength={2} onChange={(event) => setCity(event.target.value)} required value={city} /></label>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-200">Billing address<input autoComplete="street-address" className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white/70 px-2 text-xs outline-none focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/40" maxLength={180} minLength={3} onChange={(event) => setAddress(event.target.value)} required value={address} /></label>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-200">Postal code<input autoComplete="postal-code" className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white/70 px-2 text-xs outline-none focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/40" maxLength={16} minLength={2} onChange={(event) => setPostalCode(event.target.value)} required value={postalCode} /></label>
            {error && <p aria-live="assertive" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900 sm:col-span-2">{error}</p>}
            <p className="col-span-2 flex items-start gap-1.5 text-[10px] leading-4 text-slate-500"><LockKeyhole className="mt-0.5 size-3 shrink-0" />Payment confirmation is validated by CareSync.</p>
            <div className="col-span-2 flex gap-2">
              <button className="h-10 flex-1 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#1e1b4b] via-[#1e3a8a] to-[#1e1b4b] px-2 text-xs font-semibold text-amber-100 shadow-[0_12px_28px_rgba(30,27,75,0.22)] ring-1 ring-amber-400/30 transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60" disabled={submitting} type="submit">{submitting ? "Connecting…" : "Proceed to SSLCommerz"}</button>
              <Link className="flex h-10 items-center whitespace-nowrap rounded-xl border border-slate-300 px-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200" href="/appointments">Back</Link>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}

export function PaymentCheckout({ appointmentId }: { appointmentId: string }) {
  return <ProtectedRoute allowedRoles={["user"]}><CheckoutForm appointmentId={appointmentId} /></ProtectedRoute>;
}
