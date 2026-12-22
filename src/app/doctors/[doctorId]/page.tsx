import { Suspense } from "react";

import { LoadingState } from "@/components/async-state";
import { DoctorProfile } from "@/components/doctor-profile";

async function DoctorDetail({
  params,
}: {
  params: Promise<{ doctorId: string }>;
}) {
  const { doctorId } = await params;
  return <DoctorProfile doctorId={doctorId} />;
}

export default function DoctorDetailPage({
  params,
}: {
  params: Promise<{ doctorId: string }>;
}) {
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8"><LoadingState label="Loading specialist profile…" /></main>}>
      <DoctorDetail params={params} />
    </Suspense>
  );
}
