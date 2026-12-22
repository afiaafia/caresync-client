"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUp, Globe2, ShieldAlert, ShieldCheck } from "lucide-react";

const platformLinks = [
  { label: "Find Specialists", href: "/doctors" },
  { label: "Departments", href: "/#departments" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "AI Health Assistant", href: "/ai-assistant" },
  { label: "About CareSync", href: "/about" },
  { label: "Contact Support", href: "/contact" },
];

const portalLinks = [
  { label: "Patient Portal", href: "/dashboard/patient" },
  { label: "Specialist Portal", href: "/dashboard/operator" },
  { label: "Admin Console", href: "/dashboard/admin" },
  { label: "Account Sign In", href: "/login" },
];

const getSocialProfile = (
  value: string | undefined,
  allowedHosts: string[],
  fallback: string,
): string => {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" && allowedHosts.includes(url.hostname) && url.pathname.length > 1
      ? url.toString()
      : fallback;
  } catch {
    return fallback;
  }
};

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      className="group relative inline-block text-sm font-medium text-slate-600 transition-colors duration-300 hover:text-indigo-800 dark:text-slate-300 dark:hover:text-amber-300"
      href={href}
    >
      <span className="relative inline-block">
        {label}
        <span
          aria-hidden="true"
          className="absolute -bottom-1 left-0 h-[1.5px] w-full origin-left scale-x-0 bg-indigo-800 transition-transform duration-300 ease-out group-hover:scale-x-100 dark:bg-amber-300"
        />
      </span>
    </Link>
  );
}

export function SiteFooter() {
  const linkedin = getSocialProfile(
    process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN_URL,
    ["linkedin.com", "www.linkedin.com"],
    "https://www.linkedin.com",
  );
  const instagram = getSocialProfile(
    process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL,
    ["instagram.com", "www.instagram.com"],
    "https://www.instagram.com",
  );
  const x = getSocialProfile(
    process.env.NEXT_PUBLIC_SOCIAL_X_URL,
    ["x.com", "www.x.com"],
    "https://x.com",
  );
  const website = process.env.NEXT_PUBLIC_SOCIAL_WEBSITE_URL || "/";

  const socialLinks = [
    {
      label: "X",
      href: x,
      icon: (
        <svg aria-hidden="true" className="size-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.7 5.7 22H2.5l7.3-8.4L1.8 2h6.5l4.5 6.7L18.9 2Zm-1.1 17.8h1.7L7.3 4H5.5l12.3 15.8Z" />
        </svg>
      ),
    },
    {
      label: "LinkedIn",
      href: linkedin,
      icon: (
        <svg aria-hidden="true" className="size-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M5.2 3.5a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2ZM3.4 9h3.7v11H3.4V9Zm6 0H13v1.5h.1c.5-.9 1.7-1.9 3.5-1.9 3.8 0 4.5 2.5 4.5 5.7V20h-3.7v-5c0-1.2 0-2.8-1.8-2.8s-2.1 1.3-2.1 2.7V20H9.4V9Z" />
        </svg>
      ),
    },
    {
      label: "Instagram",
      href: instagram,
      icon: (
        <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
          <rect height="17" rx="5" stroke="currentColor" strokeWidth="1.8" width="17" x="3.5" y="3.5" />
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="17.5" cy="6.8" r="1" fill="currentColor" />
        </svg>
      ),
    },
    {
      label: "Website",
      href: website,
      icon: <Globe2 aria-hidden="true" className="size-4" />,
    },
  ];

  return (
    <footer className="mx-auto mb-8 mt-12 max-w-7xl px-3 sm:px-6">
      <motion.div
        className="relative isolate overflow-hidden rounded-[2rem] border border-amber-900/10 bg-white/95 px-5 pb-0 pt-7 shadow-[0_20px_50px_rgba(30,27,75,0.10)] sm:px-8 dark:border-amber-400/20 dark:bg-[#0D1224]/95"
        initial={{ opacity: 0, y: 28 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
        viewport={{ once: true, amount: 0.15 }}
        whileInView={{ opacity: 1, y: 0 }}
      >
        <svg aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-[-4rem] size-[27rem] opacity-[0.045] text-indigo-950 dark:text-amber-200" fill="none" viewBox="0 0 240 240">
          <circle cx="120" cy="120" r="92" stroke="currentColor" strokeWidth="3" />
          <circle cx="120" cy="120" r="64" stroke="currentColor" strokeWidth="2" />
          <path d="M26 124h46l12-30 19 62 20-87 18 55 14-25h59" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5" />
        </svg>

        <div className="relative flex flex-col gap-5 border-b border-slate-200/80 pb-7 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <Link aria-label="CareSync home" className="group flex shrink-0 items-center gap-3" href="/">
            <span className="relative flex size-10 items-center justify-center rounded-2xl border border-amber-900/15 bg-gradient-to-br from-[#1e1b4b] to-[#2e2a6e] text-amber-300 shadow-[0_6px_18px_rgba(30,27,75,0.22)] transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_0_24px_rgba(217,119,6,0.35)] dark:border-amber-400/25 dark:from-[#12182d] dark:to-[#1e2645] dark:text-amber-300">
              <svg aria-hidden="true" className="size-5 animate-heartbeat-throb" fill="none" viewBox="0 0 24 24">
                <path d="M12 20.2s-6.8-4.3-8.7-8.4C1.8 8.6 3.9 5.2 7.3 5.2c1.9 0 3.6 1 4.7 2.5 1.1-1.5 2.8-2.5 4.7-2.5 3.4 0 5.5 3.4 4 6.6-1.9 4.1-8.7 8.4-8.7 8.4Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
                <path className="animate-ecg-wave text-teal-300 dark:text-amber-200" d="M5.5 12h3l1.1-2.4 2 4.8 1.7-3.4 1.1 1h4.1" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
              </svg>
            </span>
            <span className="flex flex-col">
              <span className="font-serif text-xl font-bold tracking-tight sm:text-2xl">
                <span className="animate-brand-glow inline-block transition-all duration-300 group-hover:brightness-110">CareSync</span>
              </span>
              <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-amber-800/80 dark:text-amber-300/80">CONCIERGE HEALTH</span>
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <Link className="rounded-full border border-amber-400/50 bg-gradient-to-r from-[#1e1b4b] to-[#1e3a8a] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/15 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(217,119,6,.28)] dark:border-amber-300/30 dark:from-amber-400 dark:to-amber-600 dark:text-slate-950" href="/doctors">
              Book Consultation
            </Link>
            <button
              className="group inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-50/60 px-4 py-2.5 text-sm font-semibold text-amber-900 transition duration-300 hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-[0_8px_24px_rgba(217,119,6,.22)] dark:border-amber-300/30 dark:bg-amber-300/10 dark:text-amber-300"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              type="button"
            >
              Top <ArrowUp aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        <motion.div
          className="relative grid gap-9 py-9 sm:grid-cols-2 lg:grid-cols-4"
          initial={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.55, delay: 0.12 }}
          viewport={{ once: true, amount: 0.2 }}
          whileInView={{ opacity: 1, y: 0 }}
        >
          <div>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
              Care, coordinated around you. CareSync connects patients with verified specialists and streamlines appointments.
            </p>
            <div className="mt-5 rounded-xl border border-amber-300/70 bg-amber-50/50 p-3.5 dark:border-amber-400/25 dark:bg-amber-300/5">
              <div className="flex items-start gap-2">
                <ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300" />
                <div>
                  <p className="text-xs font-bold text-amber-900 dark:text-amber-300">Health Disclaimer</p>
                  <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">CareSync is not an emergency service and does not replace professional medical advice.</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">Platform</h2>
            <ul className="mt-4 space-y-3">
              {platformLinks.map((item) => <li key={item.href}><FooterLink {...item} /></li>)}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">Portals &amp; Access</h2>
            <ul className="mt-4 space-y-3">
              {portalLinks.map((item) => <li key={item.href}><FooterLink {...item} /></li>)}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">Connect</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {socialLinks.map((social) => (
                <a
                  aria-label={social.label}
                  className="flex size-10 items-center justify-center rounded-xl border border-slate-300 text-slate-600 transition duration-300 hover:-translate-y-1 hover:rotate-3 hover:border-amber-400 hover:text-amber-700 hover:shadow-[0_8px_20px_rgba(217,119,6,.22)] dark:border-slate-700 dark:text-slate-300 dark:hover:border-amber-300 dark:hover:text-amber-300"
                  href={social.href}
                  key={social.label}
                  rel={social.href.startsWith("http") ? "noreferrer" : undefined}
                  target={social.href.startsWith("http") ? "_blank" : undefined}
                  title={social.label}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
        </motion.div>

        <div className="relative flex flex-col gap-3 border-t border-slate-200 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:text-slate-400">
          <p>© CareSync. All rights reserved.</p>
          <p className="flex items-center gap-2 text-right">
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-amber-700 dark:text-amber-300" />
            Verified Specialists · Secure SSLCommerz Checkout · AI Triage
          </p>
        </div>
      </motion.div>
    </footer>
  );
}
