import { Suspense } from "react";

import { LoadingState } from "@/components/async-state";
import { PaymentResult } from "@/components/payment-result";

async function PaymentResultPageContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; paymentId?: string }>;
}) {
  const { status, paymentId } = await searchParams;
  return <PaymentResult paymentId={paymentId} callbackStatus={status} />;
}

export default function PaymentResultPage(props: {
  searchParams: Promise<{ status?: string; paymentId?: string }>;
}) {
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-2xl flex-1 px-4 py-16"><LoadingState label="Checking payment…" /></main>}>
      <PaymentResultPageContent searchParams={props.searchParams} />
    </Suspense>
  );
}
