import Link from "next/link";

const footerLinks = [
  { label: "Find specialists", href: "/doctors" },
  { label: "Departments", href: "/#departments" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "AI assistant", href: "/ai-assistant" },
  { label: "Contact", href: "/#contact" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Link className="inline-flex items-center gap-2 font-bold text-slate-950" href="/">
            <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-xl bg-teal-700 text-lg font-bold text-white">+</span>
            CareSync
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
            Care, coordinated around you. CareSync helps patients connect with verified specialists and manage appointments.
          </p>
          <p className="mt-3 max-w-sm text-xs leading-5 text-slate-500">
            CareSync is not an emergency service and does not replace professional medical advice. For urgent symptoms, contact your local emergency service.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Explore</h2>
          <ul className="mt-4 space-y-3">
            {footerLinks.map((item) => (
              <li key={item.href}>
                <Link className="text-sm text-slate-600 hover:text-teal-800" href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Social networks</h2>
          <div className="mt-4 flex gap-3">
            <a aria-label="LinkedIn" className="social-link" href="https://www.linkedin.com/" rel="noreferrer" target="_blank">
              <svg aria-hidden="true" className="size-5" fill="currentColor" viewBox="0 0 24 24"><path d="M5.2 3.5a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2ZM3.4 9h3.7v11H3.4V9Zm6 0H13v1.5h.1c.5-.9 1.7-1.9 3.5-1.9 3.8 0 4.5 2.5 4.5 5.7V20h-3.7v-5c0-1.2 0-2.8-1.8-2.8s-2.1 1.3-2.1 2.7V20H9.4V9Z" /></svg>
            </a>
            <a aria-label="Instagram" className="social-link" href="https://www.instagram.com/" rel="noreferrer" target="_blank">
              <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24"><rect height="17" rx="5" stroke="currentColor" strokeWidth="1.8" width="17" x="3.5" y="3.5" /><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.5" cy="6.8" r="1" fill="currentColor" /></svg>
            </a>
            <a aria-label="Facebook" className="social-link" href="https://www.facebook.com/" rel="noreferrer" target="_blank">
              <svg aria-hidden="true" className="size-5" fill="currentColor" viewBox="0 0 24 24"><path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4Z" /></svg>
            </a>
          </div>
          <p className="mt-6 text-xs text-slate-500">Official CareSync social profiles and direct contact details are not configured.</p>
        </div>
      </div>
      <div className="border-t border-slate-100">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-8">
          © CareSync. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
