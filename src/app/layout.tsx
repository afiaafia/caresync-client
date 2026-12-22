import Script from "next/script";
import { Suspense } from "react";
import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { AuthProvider } from "@/context/auth-context";
import { SiteShell } from "@/components/site-shell";
import { ToastProvider } from "@/components/toast-provider";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "CareSync | Specialist care, made simple",
    template: "%s | CareSync",
  },
  description:
    "Find verified specialists, explore departments, and manage your care appointments with CareSync.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${playfair.variable} ${jakarta.variable} h-full antialiased`}
    >
      <head>
        
      </head>
      <body className="min-h-full flex flex-col">
        <Script id="caresync-theme-init" strategy="afterInteractive">{"(function(){try{var t=localStorage.getItem('caresync-theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d)}catch(e){}})();"}</Script>
        <ToastProvider>
          <AuthProvider>
            <Suspense fallback={null}>
              <SiteShell>{children}</SiteShell>
            </Suspense>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
