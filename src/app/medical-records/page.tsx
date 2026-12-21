import { Suspense } from "react";

import { LoadingState } from "@/components/async-state";
import { MedicalRecords } from "@/components/medical-records";

async function MedicalRecordsPageContent({
  searchParams,
}: {
  searchParams: Promise<{ patientId?: string }>;
}) {
  const { patientId } = await searchParams;
  return <MedicalRecords initialPatientId={patientId} />;
}

export default function MedicalRecordsPage(props: {
  searchParams: Promise<{ patientId?: string }>;
}) {
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10"><LoadingState label="Loading medical records…" /></main>}>
      <MedicalRecordsPageContent searchParams={props.searchParams} />
    </Suspense>
  );
}
