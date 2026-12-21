import Link from "next/link";

const footerLinks = [
  { label: "Find specialists", href: "/doctors" },
  { label: "Departments", href: "/#departments" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "AI assistant", href: "/ai-assistant" },
  { label: "Contact", href: "/contact" },
];

const getSocialProfile = (
  value: string | undefined,
  allowedHosts: string[],
): string | null => {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" && allowedHosts.includes(url.hostname) && url.pathname.length > 1
      ? url.toString()
      : null;
  } catch {
    return null;
  }
};

export function SiteFooter() {
  const linkedin = getSocialProfile(
    process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN_URL,
    ["www.linkedin.com"],
  );
  const instagram = getSocialProfile(
    process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL,
    ["www.instagram.com"],
  );
  const facebook = getSocialProfile(
    process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK_URL,
    ["www.facebook.com"],
  );
  const x = getSocialProfile(process.env.NEXT_PUBLIC_SOCIAL_X_URL, [
    "x.com",
    "www.x.com",
  ]);
  const hasSocialProfile = Boolean(linkedin || instagram || facebook || x);

  return (
    <footer className="mx-auto mb-8 mt-12 max-w-7xl px-3 sm:px-6"><div className="royal-capsule animate-royal-in px-6 py-10 sm:px-10">
      <div className="mx-auto mb-6 mt-10 max-w-7xl rounded-[2rem] border border-amber-900/10 bg-white/95 shadow-[0_20px_50px_rgba(30,27,75,0.10)] dark:border-amber-400/20 dark:bg-[#0D1224]/90">
      <div className="grid gap-10 px-6 py-10 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link className="group inline-flex items-center gap-3" href="/">
            <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-xl border border-indigo-300/30 bg-gradient-to-br from-indigo-950 via-indigo-800 to-teal-700 text-white animate-emblem-halo shadow-[0_0_20px_rgba(79,70,229,0.28)] transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_0_28px_rgba(217,119,6,0.45)] dark:border-amber-300/30 dark:from-amber-400 dark:via-amber-500 dark:to-indigo-600 dark:text-slate-950 dark:shadow-[0_0_22px_rgba(251,191,36,0.35)]">
              <svg aria-hidden="true" className="size-7" fill="none" viewBox="0 0 24 24">
                <path d="M12 4v16M4 12h16" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
                <path className="animate-ecg-wave" d="M2.5 12h4l1.4-3.2 2.6 6.4 2.2-4.2 1.3 1h7.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.35" />
              </svg>
            </span>
            <span className="flex flex-col">
              <span className="font-serif text-xl font-bold tracking-tight sm:text-2xl">
                <span className="animate-brand-glow inline-block transition-all duration-300 group-hover:brightness-110">CareSync</span>
              </span>
              <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-amber-800/80 dark:text-amber-300/80">Concierge Health</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
            Care, coordinated around you. CareSync helps patients connect with verified specialists and manage appointments.
          </p>
          <p className="mt-3 max-w-sm text-xs leading-5 text-slate-500">
            CareSync is not an emergency service and does not replace professional medical advice. For urgent symptoms, contact your local emergency service.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Explore</h2>
          <ul className="mt-4 space-y-3">
            {footerLinks.map((item) => (
              <li key={item.href}>
                <Link className="text-sm text-slate-600 hover:text-teal-800" href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Social networks</h2>
          <div className="mt-4 flex gap-3">
            {linkedin && <a aria-label="LinkedIn" className="social-link" href={linkedin} rel="noreferrer" target="_blank">
              <svg aria-hidden="true" className="size-5" fill="currentColor" viewBox="0 0 24 24"><path d="M5.2 3.5a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2ZM3.4 9h3.7v11H3.4V9Zm6 0H13v1.5h.1c.5-.9 1.7-1.9 3.5-1.9 3.8 0 4.5 2.5 4.5 5.7V20h-3.7v-5c0-1.2 0-2.8-1.8-2.8s-2.1 1.3-2.1 2.7V20H9.4V9Z" /></svg>
            </a>}
            {instagram && <a aria-label="Instagram" className="social-link" href={instagram} rel="noreferrer" target="_blank">
              <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24"><rect height="17" rx="5" stroke="currentColor" strokeWidth="1.8" width="17" x="3.5" y="3.5" /><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.5" cy="6.8" r="1" fill="currentColor" /></svg>
            </a>}
            {facebook && <a aria-label="Facebook" className="social-link" href={facebook} rel="noreferrer" target="_blank">
              <svg aria-hidden="true" className="size-5" fill="currentColor" viewBox="0 0 24 24"><path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4Z" /></svg>
            </a>}
            {x && <a aria-label="X" className="social-link" href={x} rel="noreferrer" target="_blank">
              <svg aria-hidden="true" className="size-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.7 5.7 22H2.5l7.3-8.4L1.8 2h6.5l4.5 6.7L18.9 2Zm-1.1 17.8h1.7L7.3 4H5.5l12.3 15.8Z" /></svg>
            </a>}
          </div>
          <p className="mt-6 text-xs text-slate-500">{hasSocialProfile ? "Follow CareSync through the configured official profiles." : "Official CareSync social profiles are not configured."}</p>
        </div>
      </div>
      <div className="border-t border-slate-100 px-6 dark:border-slate-800">
        <p className="py-5 text-xs text-slate-500">
          © CareSync. All rights reserved.
        </p>
      </div>
      </div>
    </div></footer>
  );
}
