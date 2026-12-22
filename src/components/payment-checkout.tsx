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
    <main className="relative flex-1 overflow-hidden px-3 py-2 sm:px-6 lg:py-2 px-4">
      <div aria-hidden="true" className="pointer-events-none absolute left-[8%] top-3 h-72 w-72 rounded-full bg-indigo-500/10 blur-[90px]" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-16 right-[8%] h-72 w-72 rounded-full bg-amber-400/10 blur-[90px]" />
      <section className="relative mx-auto max-w-[420px] rounded-[2.25rem] border border-amber-900/12 bg-white/90 p-3 shadow-[0_24px_60px_rgba(30,27,75,0.12)] backdrop-blur-2xl sm:p-3 dark:border-amber-400/20 dark:bg-[#0d1428]/90">
        <div className="flex justify-center">
          <span className="inline-flex  items-center gap-2 rounded-full border border-emerald-300/50 bg-emerald-50 px-4 text-xs font-bold text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300"><ShieldCheck className="size-4" />SSLCommerz Secure Gateway</span>
        </div>
        <header className="mt-2.5 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-[#1e1b4b] to-[#1e3a8a] text-amber-300 shadow-lg"><CreditCard className="size-6" /></div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl dark:text-white">{sandbox ? "CareSync Sandbox Gateway" : "CareSync Payment Gateway"}</h1>
          <p className="mt-2 text-sm text-slate-500">{sandbox ? "The secure provider was unavailable. Complete a safe test transaction." : "Review your consultation and billing details."}</p>
        </header>

        <div className="mt-2 rounded-[1.75rem] border border-amber-900/10 bg-gradient-to-br from-slate-50/90 to-amber-50/50 p-3 dark:border-amber-400/15 dark:from-slate-950/40 dark:to-amber-400/5">
          <dl className="grid gap-2 sm:grid-cols-2">
            <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Specialist</dt><dd className="mt-2 font-semibold text-slate-950 dark:text-white">{doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "Specialist consultation"}</dd></div>
            <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Schedule</dt><dd className="mt-2 font-semibold text-slate-950 dark:text-white">{formatDateTime(appointment.startsAt)}</dd></div>
            <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Currency</dt><dd className="mt-2 font-semibold text-slate-950 dark:text-white">BDT</dd></div>
            <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Payable Amount</dt><dd className="mt-2 text-2xl font-bold text-[#1e1b4b] dark:text-amber-300">৳{amount}</dd></div>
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
          <form className="mt-2.5 grid gap-2 sm:grid-cols-2" onSubmit={(event) => void beginCheckout(event)}>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Mobile phone<input style={{ height: 34, paddingTop: 4, paddingBottom: 4 }} autoComplete="tel" className="mt-2  w-full rounded-xl border border-slate-200 bg-white/70 px-4 py-2 text-sm outline-none focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/40" maxLength={32} minLength={7} onChange={(event) => setPhone(event.target.value)} required value={phone} /></label>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">City<input style={{ height: 34, paddingTop: 4, paddingBottom: 4 }} autoComplete="address-level2" className="mt-2  w-full rounded-xl border border-slate-200 bg-white/70 px-4 py-2 text-sm outline-none focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/40" maxLength={80} minLength={2} onChange={(event) => setCity(event.target.value)} required value={city} /></label>
            <label className="text-sm font-medium text-slate-700 sm:col-span-2 dark:text-slate-200">Billing address<input style={{ height: 34, paddingTop: 4, paddingBottom: 4 }} autoComplete="street-address" className="mt-2  w-full rounded-xl border border-slate-200 bg-white/70 px-4 py-2 text-sm outline-none focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/40" maxLength={180} minLength={3} onChange={(event) => setAddress(event.target.value)} required value={address} /></label>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Postal code<input style={{ height: 34, paddingTop: 4, paddingBottom: 4 }} autoComplete="postal-code" className="mt-2  w-full rounded-xl border border-slate-200 bg-white/70 px-4 py-2 text-sm outline-none focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/40" maxLength={16} minLength={2} onChange={(event) => setPostalCode(event.target.value)} required value={postalCode} /></label>
            {error && <p aria-live="assertive" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900 sm:col-span-2">{error}</p>}
            <p className="flex items-start gap-2 text-xs leading-5 text-slate-500 sm:col-span-2"><LockKeyhole className="mt-2.5 size-3.5 shrink-0" />Payment confirmation is validated by CareSync. External checkout is unavailable only if the provider cannot be reached.</p>
            <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row">
              <button className=" rounded-xl bg-gradient-to-r from-[#1e1b4b] via-[#1e3a8a] to-[#1e1b4b] px-5 py-2 text-sm font-semibold text-amber-100 shadow-[0_12px_28px_rgba(30,27,75,0.22)] ring-1 ring-amber-400/30 transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60" disabled={submitting} type="submit">{submitting ? "Connecting to secure checkout…" : "Proceed to SSLCommerz Checkout ✨"}</button>
              <Link className=" rounded-xl border border-slate-300 px-5 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200" href="/appointments">Back to appointments</Link>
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
