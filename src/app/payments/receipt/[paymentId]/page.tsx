import { Suspense } from "react";

import { LoadingState } from "@/components/async-state";
import { PaymentReceipt } from "@/components/payment-receipt";

async function PaymentReceiptPageContent({
  params,
}: {
  params: Promise<{ paymentId: string }>;
}) {
  const { paymentId } = await params;
  return <PaymentReceipt paymentId={paymentId} />;
}

export default function Page(props: {
  params: Promise<{ paymentId: string }>;
}) {
  return (
    <div className="receipt-print-page flex min-h-0 flex-1">
      <Suspense fallback={<main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10"><LoadingState label="Preparing payment receipt…" /></main>}>
        <PaymentReceiptPageContent params={props.params} />
      </Suspense>
    </div>
  );
}
