import { Suspense } from "react";

import { LoadingState } from "@/components/async-state";
import { PaymentCheckout } from "@/components/payment-checkout";

async function PaymentCheckoutPageContent({
  params,
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  const { appointmentId } = await params;
  return <PaymentCheckout appointmentId={appointmentId} />;
}

export default function PaymentCheckoutPage(props: {
  params: Promise<{ appointmentId: string }>;
}) {
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10"><LoadingState label="Preparing secure checkout…" /></main>}>
      <PaymentCheckoutPageContent params={props.params} />
    </Suspense>
  );
}
