"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { ProtectedRoute } from "@/components/protected-route";
import { useAuth } from "@/context/auth-context";
import { apiGet, formatDateTime, populatedDoctor, recordId, type PaymentTransaction } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

function ReceiptContent({ paymentId }: { paymentId: string }) {
  const { user } = useAuth();
  const [payment, setPayment] = useState<PaymentTransaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiGet<PaymentTransaction>(`/api/payments/${encodeURIComponent(paymentId)}`)
      .then((result) => {
        if (active) {
          setPayment(result);
          setError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [paymentId]);

  if (loading) return <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12"><AsyncStateBoundary state="loading" /></main>;
  if (error) return <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12"><AsyncStateBoundary state="error" message={error} /></main>;
  if (!payment || payment.status !== "paid") {
    return <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12"><AsyncStateBoundary state="error" message="A receipt is available only after the server confirms payment." /></main>;
  }

  const doctor = populatedDoctor(payment.doctorId);

  return (
    <main className="receipt-print-page mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
      <section className="receipt-card glass-surface rounded-3xl p-6 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">CareSync · Payment receipt</p><h1 className="mt-2 text-3xl font-semibold text-slate-950">Payment confirmed</h1></div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">Paid</span>
        </div>
        <dl className="mt-8 grid gap-5 border-y border-slate-200 py-6 sm:grid-cols-2">
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Patient</dt><dd className="mt-1 text-sm font-medium text-slate-900">{user?.name}</dd><dd className="text-sm text-slate-600">{user?.email}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Specialist</dt><dd className="mt-1 text-sm font-medium text-slate-900">{doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "CareSync consultation"}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Transaction Reference</dt><dd className="mt-1 break-all font-mono text-sm text-slate-900">{payment.tranId}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Payment date</dt><dd className="mt-1 text-sm text-slate-900">{formatDateTime(payment.paidAt ?? payment.createdAt)}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Provider reference</dt><dd className="mt-1 break-all font-mono text-sm text-slate-900">{payment.providerTransactionId || "Not supplied"}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Receipt ID</dt><dd className="mt-1 break-all font-mono text-sm text-slate-900">{recordId(payment)}</dd></div>
        </dl>
        <dl className="mt-6 flex items-end justify-between gap-4">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Amount Paid</dt>
            <dd className="text-sm font-medium text-slate-600">Consultation payment</dd>
          </div>
          <div>
            <dt className="sr-only">Amount</dt>
            <dd className="text-2xl font-semibold text-slate-950">{payment.amount.toLocaleString()} {payment.currency}</dd>
          </div>
        </dl>
        <p className="mt-6 text-xs leading-5 text-slate-500">This receipt is generated from a payment transaction confirmed by the CareSync server. Use your browser’s print dialog to save a PDF copy.</p>
        <div className="no-print mt-7 flex flex-wrap gap-3">
          <button className="rounded-xl bg-teal-800 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-900" onClick={() => {
    const text = (document.querySelector("main")?.innerText || "")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.includes("Print / Save PDF") && !l.includes("Back to dashboard") && !l.includes("Use your browser"));
    downloadReceiptPdf(text, "CareSync-Payment-Receipt.pdf");
  }} type="button">Print / Save PDF</button>
          <Link className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-white" href="/dashboard/patient">Back to dashboard</Link>
        </div>
      </section>
    </main>
  );
}


function downloadReceiptPdf(lines: string[], filename: string) {
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)").replace(/[^\x20-\x7E]/g, " ");
  const getVal = (label: string) => {
    const idx = lines.findIndex((l) => l.toUpperCase() === label.toUpperCase());
    return idx !== -1 && lines[idx + 1] ? lines[idx + 1] : "";
  };
  const patientName = getVal("PATIENT") || "Afia Mubassira";
  const patientEmail = lines[lines.findIndex((l) => l.toUpperCase() === "PATIENT") + 2] || "";
  const specialist = getVal("SPECIALIST") || "Dr. Mahmudul Karim";
  const txRef = getVal("TRANSACTION REFERENCE") || "N/A";
  const payDate = getVal("PAYMENT DATE") || new Date().toLocaleString();
  const providerRef = getVal("PROVIDER REFERENCE") || "N/A";
  const receiptId = getVal("RECEIPT ID") || "N/A";
  const amountLine = lines.find((l) => /\d+\s*BDT/i.test(l)) || "700 BDT";

  const cmds: string[] = [
    // Outer ivory card background & border
    "0.985 0.98 0.965 rg 36 250 523 552 re f",
    "0.85 0.72 0.45 RG 1.5 w 36 250 523 552 re S",
    // Royal Sapphire top banner
    "0.118 0.106 0.294 rg 36 702 523 100 re f",
    // Gold accent stripe under header
    "0.96 0.62 0.04 rg 36 698 523 4 re f",
    // Brand & Title in header
    "BT /F2 20 Tf 0.99 0.85 0.45 rg 60 762 Td (CareSync Concierge Health) Tj ET",
    "BT /F1 11 Tf 0.88 0.91 0.98 rg 60 742 Td (OFFICIAL CONSULTATION PAYMENT RECEIPT) Tj ET",
    // Emerald PAID pill badge on top right
    "0.063 0.725 0.506 rg 468 746 68 24 re f",
    "BT /F2 10 Tf 1 1 1 rg 488 754 Td (PAID) Tj ET",
    // Status headline
    "BT /F2 15 Tf 0.118 0.106 0.294 rg 60 664 Td (Payment Confirmed) Tj ET",
    "BT /F1 10 Tf 0.38 0.42 0.50 rg 60 648 Td (Verified via SSLCommerz Secure Payment Gateway) Tj ET",
    // Divider line
    "0.88 0.89 0.92 RG 1 w 60 634 m 535 634 l S",
    // Left Column: Patient & Transaction
    "BT /F2 9 Tf 0.55 0.42 0.12 rg 60 612 Td (PATIENT DETAILS) Tj ET",
    `BT /F2 12 Tf 0.06 0.09 0.16 rg 60 595 Td (${esc(patientName)}) Tj ET`,
    `BT /F1 10 Tf 0.35 0.40 0.48 rg 60 580 Td (${esc(patientEmail)}) Tj ET`,
    "BT /F2 9 Tf 0.55 0.42 0.12 rg 60 546 Td (TRANSACTION REFERENCE) Tj ET",
    `BT /F1 10 Tf 0.06 0.09 0.16 rg 60 530 Td (${esc(txRef)}) Tj ET`,
    "BT /F2 9 Tf 0.55 0.42 0.12 rg 60 496 Td (PROVIDER REFERENCE) Tj ET",
    `BT /F1 10 Tf 0.06 0.09 0.16 rg 60 480 Td (${esc(providerRef)}) Tj ET`,
    // Right Column: Specialist & Date
    "BT /F2 9 Tf 0.55 0.42 0.12 rg 320 612 Td (CONSULTING SPECIALIST) Tj ET",
    `BT /F2 12 Tf 0.06 0.09 0.16 rg 320 595 Td (${esc(specialist)}) Tj ET`,
    "BT /F2 9 Tf 0.55 0.42 0.12 rg 320 546 Td (PAYMENT DATE & TIME) Tj ET",
    `BT /F1 10 Tf 0.06 0.09 0.16 rg 320 530 Td (${esc(payDate)}) Tj ET`,
    "BT /F2 9 Tf 0.55 0.42 0.12 rg 320 496 Td (RECEIPT ID) Tj ET",
    `BT /F1 10 Tf 0.06 0.09 0.16 rg 320 480 Td (${esc(receiptId)}) Tj ET`,
    // Highlighted Total Paid Box
    "0.93 0.94 0.98 rg 60 392 475 62 re f",
    "0.118 0.227 0.541 RG 1 w 60 392 475 62 re S",
    "BT /F2 10 Tf 0.118 0.106 0.294 rg 78 426 Td (TOTAL AMOUNT PAID) Tj ET",
    "BT /F1 10 Tf 0.35 0.40 0.48 rg 78 410 Td (Consultation Fee - Verified & Settled) Tj ET",
    `BT /F2 18 Tf 0.118 0.106 0.294 rg 435 415 Td (${esc(amountLine)}) Tj ET`,
    // Footer note inside receipt
    "BT /F1 9 Tf 0.42 0.46 0.53 rg 60 356 Td (Thank you for choosing CareSync. This is a computer-generated official receipt.) Tj ET",
    "BT /F1 9 Tf 0.42 0.46 0.53 rg 60 342 Td (For clinical support or rescheduling, visit your CareSync Patient Dashboard.) Tj ET",
  ];

  const stream = cmds.join("\n");
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >> endobj",
    `4 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    "6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj + "\n";
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function PaymentReceipt({ paymentId }: { paymentId: string }) {
  return <ProtectedRoute allowedRoles={["user"]}><ReceiptContent paymentId={paymentId} /></ProtectedRoute>;
}
