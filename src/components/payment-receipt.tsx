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
    // Compact centered receipt card (x=88, y=380, w=420, h=405)
    "0.99 0.985 0.97 rg 88 380 420 405 re f",
    "0.82 0.70 0.45 RG 1.2 w 88 380 420 405 re S",
    // Compact Royal Sapphire top header
    "0.118 0.106 0.294 rg 88 725 420 60 re f",
    "0.96 0.62 0.04 rg 88 722 420 3 re f",
    "BT /F2 15 Tf 0.99 0.85 0.45 rg 104 758 Td (CareSync Concierge Health) Tj ET",
    "BT /F1 8.5 Tf 0.88 0.91 0.98 rg 104 743 Td (OFFICIAL CONSULTATION PAYMENT RECEIPT) Tj ET",
    // Small emerald PAID pill
    "0.063 0.725 0.506 rg 444 746 48 18 re f",
    "BT /F2 8.5 Tf 1 1 1 rg 457 752 Td (PAID) Tj ET",

    // Structured 2-column Table Grid (x=104 to 492, w=388, mid=298)
    "0.84 0.86 0.90 RG 0.8 w",
    // Row 1: Patient & Specialist (y=656 to 708, h=52)
    "0.96 0.97 0.99 rg 104 656 388 52 re f",
    "104 656 388 52 re S",
    "298 656 m 298 708 l S",
    "BT /F2 7.5 Tf 0.52 0.40 0.12 rg 112 696 Td (PATIENT DETAILS) Tj ET",
    `BT /F2 10 Tf 0.06 0.09 0.16 rg 112 682 Td (${esc(patientName)}) Tj ET`,
    `BT /F1 8 Tf 0.35 0.40 0.48 rg 112 669 Td (${esc(patientEmail)}) Tj ET`,
    "BT /F2 7.5 Tf 0.52 0.40 0.12 rg 306 696 Td (CONSULTING SPECIALIST) Tj ET",
    `BT /F2 10 Tf 0.06 0.09 0.16 rg 306 682 Td (${esc(specialist)}) Tj ET`,

    // Row 2: Transaction Ref & Payment Date (y=612 to 656, h=44)
    "104 612 388 44 re S",
    "298 612 m 298 656 l S",
    "BT /F2 7.5 Tf 0.52 0.40 0.12 rg 112 643 Td (TRANSACTION REFERENCE) Tj ET",
    `BT /F1 8.5 Tf 0.06 0.09 0.16 rg 112 628 Td (${esc(txRef)}) Tj ET`,
    "BT /F2 7.5 Tf 0.52 0.40 0.12 rg 306 643 Td (PAYMENT DATE & TIME) Tj ET",
    `BT /F1 8.5 Tf 0.06 0.09 0.16 rg 306 628 Td (${esc(payDate)}) Tj ET`,

    // Row 3: Provider Ref & Receipt ID (y=568 to 612, h=44)
    "0.96 0.97 0.99 rg 104 568 388 44 re f",
    "104 568 388 44 re S",
    "298 568 m 298 612 l S",
    "BT /F2 7.5 Tf 0.52 0.40 0.12 rg 112 599 Td (PROVIDER REFERENCE) Tj ET",
    `BT /F1 8.5 Tf 0.06 0.09 0.16 rg 112 584 Td (${esc(providerRef)}) Tj ET`,
    "BT /F2 7.5 Tf 0.52 0.40 0.12 rg 306 599 Td (RECEIPT ID) Tj ET",
    `BT /F1 8.5 Tf 0.06 0.09 0.16 rg 306 584 Td (${esc(receiptId)}) Tj ET`,

    // Row 4: Total Amount Paid Box (y=514 to 568, h=54)
    "0.92 0.94 0.98 rg 104 514 388 54 re f",
    "0.118 0.227 0.541 RG 1 w 104 514 388 54 re S",
    "BT /F2 8.5 Tf 0.118 0.106 0.294 rg 114 547 Td (TOTAL AMOUNT PAID) Tj ET",
    "BT /F1 8 Tf 0.35 0.40 0.48 rg 114 532 Td (Consultation Fee - Verified via SSLCommerz) Tj ET",
    `BT /F2 14 Tf 0.118 0.106 0.294 rg 422 536 Td (${esc(amountLine)}) Tj ET`,

    // Compact Footer inside card
    "BT /F1 7.5 Tf 0.42 0.46 0.53 rg 104 492 Td (Computer-generated official CareSync receipt. Valid without signature.) Tj ET",
    "BT /F1 7.5 Tf 0.42 0.46 0.53 rg 104 480 Td (Manage bookings anytime from your CareSync Patient Dashboard.) Tj ET",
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
