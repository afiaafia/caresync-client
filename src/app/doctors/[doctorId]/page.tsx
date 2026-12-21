import { Suspense } from "react";

import { LoadingState } from "@/components/async-state";
import { DoctorProfile } from "@/components/doctor-profile";

async function DoctorDetail({
  params,
  searchParams,
}: {
  params: Promise<{ doctorId: string }>;
  searchParams: Promise<{ demo?: string }>;
}) {
  const { doctorId } = await params;
  const { demo } = await searchParams;
  return <DoctorProfile doctorId={doctorId} isDemoProfile={demo === "true"} />;
}

export default function DoctorDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ doctorId: string }>;
  searchParams: Promise<{ demo?: string }>;
}) {
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8"><LoadingState label="Loading specialist profile…" /></main>}>
      <DoctorDetail params={params} searchParams={searchParams} />
    </Suspense>
  );
}
