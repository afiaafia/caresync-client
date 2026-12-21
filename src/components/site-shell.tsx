import { Suspense } from "react";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={<header className="sticky top-0 z-40 min-h-18 border-b border-slate-200/80 bg-white/95 backdrop-blur" />}>
        <SiteHeader />
      </Suspense>
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
    </>
  );
}
