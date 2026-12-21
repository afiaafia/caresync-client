"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { useToast } from "@/components/toast-provider";
import { apiPost } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

interface TicketReceipt {
  id: string;
  createdAt: string;
}

const isValidSupportEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const normalizePublicPhone = (value: string): string | null =>
  /^[+\d][\d\s().-]{4,30}$/.test(value) ? value.replace(/[^\d+]/g, "") : null;

const getMapEmbedUrl = (value: string): string | null => {
  try {
    const url = new URL(value);
    const allowed =
      url.protocol === "https:" &&
      ((url.hostname === "www.openstreetmap.org" &&
        url.pathname === "/export/embed.html") ||
        (url.hostname === "www.google.com" &&
          url.pathname === "/maps/embed"));
    return allowed ? url.toString() : null;
  } catch {
    return null;
  }
};

export function ContactPage() {
  const { notify } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() ?? "";
  const supportPhone = normalizePublicPhone(process.env.NEXT_PUBLIC_SUPPORT_PHONE?.trim() ?? "");
  const emergencyPhone = normalizePublicPhone(process.env.NEXT_PUBLIC_EMERGENCY_PHONE?.trim() ?? "");
  const mapEmbedUrl = getMapEmbedUrl(process.env.NEXT_PUBLIC_CLINIC_MAP_EMBED_URL?.trim() ?? "");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setSubmitting(true);
    try {
      const ticket = await apiPost<TicketReceipt>("/api/support/tickets", {
        name: formData.get("name"),
        email: formData.get("email"),
        subject: formData.get("subject"),
        message: formData.get("message"),
      });
      setSubmitted(true);
      form.reset();
      notify(`Support request received · ${ticket.id}`, "success");
    } catch (error) {
      notify(getApiErrorMessage(error), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-3 my-6 w-auto max-w-6xl flex-1 rounded-[2rem] border border-amber-900/10 bg-white/95 px-4 py-12 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:px-6 lg:px-8 lg:py-16 dark:border-amber-400/15 dark:bg-[#0D1224]/90">
      <header className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">CareSync support</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">How can we help?</h1>
        <p className="mt-4 text-base leading-7 text-slate-600">Send our care coordination team a message. Do not include urgent symptoms or emergency requests here.</p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <section className="glass-surface rounded-3xl p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-slate-950">Contact the CareSync team</h2>
          {submitted && (
            <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900" role="status">
              Your request was saved. Our team can review it in the administrator support inbox.
            </p>
          )}
          <form className="mt-5 space-y-4" onSubmit={(event) => void submit(event)}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium text-slate-700">Name
                <input autoComplete="name" className="field-control" maxLength={80} minLength={2} name="name" required />
              </label>
              <label className="text-sm font-medium text-slate-700">Email
                <input autoComplete="email" className="field-control" maxLength={254} name="email" required type="email" />
              </label>
            </div>
            <label className="block text-sm font-medium text-slate-700">Subject
              <input className="field-control" maxLength={120} minLength={3} name="subject" required />
            </label>
            <label className="block text-sm font-medium text-slate-700">Message
              <textarea className="field-control min-h-40 resize-y" maxLength={5000} minLength={10} name="message" required />
            </label>
            <p className="text-xs leading-5 text-slate-500">Please do not include passwords, payment card information, or unnecessary medical details.</p>
            <button className="rounded-xl bg-teal-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-900 disabled:cursor-wait disabled:opacity-60" disabled={submitting} type="submit">
              {submitting ? "Sending request…" : "Send support request"}
            </button>
          </form>
        </section>

        <aside className="space-y-5">
          <section className="glass-surface rounded-3xl p-6">
            <h2 className="text-lg font-semibold text-slate-950">Need medical care?</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">Browse verified specialist profiles and the clinic locations they have provided.</p>
            <Link className="mt-4 inline-flex rounded-xl border border-teal-700 px-4 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-50" href="/doctors">Find a specialist</Link>
          </section>
          <section className="rounded-3xl border border-amber-200 bg-amber-50/90 p-6">
            <h2 className="text-lg font-semibold text-amber-950">For emergencies</h2>
            <p className="mt-3 text-sm leading-6 text-amber-900">CareSync is not an emergency service. If you may be experiencing a medical emergency, contact your local emergency services or go to the nearest emergency department.</p>
            {emergencyPhone ? <a className="mt-3 inline-flex font-semibold text-amber-950 underline" href={`tel:${emergencyPhone}`}>Call configured emergency service · {process.env.NEXT_PUBLIC_EMERGENCY_PHONE}</a> : <p className="mt-3 text-xs text-amber-900">No emergency phone number is configured for this deployment.</p>}
          </section>
          <section className="glass-surface rounded-3xl p-6">
            <h2 className="text-lg font-semibold text-slate-950">Contact details and map</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">Where configured, use these public CareSync support details. Specialist-specific locations appear on their profiles.</p>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="font-semibold text-slate-800">Support email</dt><dd className="text-slate-600">{isValidSupportEmail(supportEmail) ? <a className="text-teal-800 underline" href={`mailto:${supportEmail}`}>{supportEmail}</a> : "Not configured"}</dd></div>
              <div><dt className="font-semibold text-slate-800">Support phone</dt><dd className="text-slate-600">{supportPhone ? <a className="text-teal-800 underline" href={`tel:${supportPhone}`}>{process.env.NEXT_PUBLIC_SUPPORT_PHONE}</a> : "Not configured"}</dd></div>
            </dl>
            {mapEmbedUrl ? (
              <iframe className="mt-5 h-64 w-full rounded-xl border border-slate-200" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={mapEmbedUrl} title="CareSync office map" />
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-600">An interactive map will appear when a trusted map embed URL is configured.</p>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
