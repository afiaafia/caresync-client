import { Suspense } from "react";

import { LoadingState } from "@/components/async-state";
import { DoctorDirectory, type DoctorFilters } from "@/components/doctor-directory";

async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<DoctorFilters>;
}) {
  return <DoctorDirectory initialFilters={await searchParams} />;
}

export default function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<DoctorFilters>;
}) {
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8"><LoadingState label="Loading specialist directory…" /></main>}>
      <DirectoryPage searchParams={searchParams} />
    </Suspense>
  );
}
