# CareSync Client

CareSync is a responsive specialist directory and appointment management
frontend built with Next.js, React, TypeScript, and Tailwind CSS.

## Project overview

CareSync includes specialist search and profiles, department discovery,
patient and operator dashboards, appointment booking and cancellation,
payment flows, medical records, AI assistance, and admin tooling.

Live client: <https://caresync-client.vercel.app>

## Test and demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@caresync.com` | `Admin@1234` |
| Doctor/Operator | `doctor@caresync.com` | `Doctor@1234` |
| Patient | `patient@caresync.com` | `Password123!` |

Use these credentials only in configured development/demo environments. They
are not guaranteed to exist on every deployed environment; if login fails,
create or provision accounts through the configured CareSync environment before
submission testing.

## Local development

1. Install dependencies with `pnpm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_API_URL` to the CareSync server origin (default:
   `http://localhost:5000`).
4. Configure the server's `CLIENT_URL` to the exact frontend origin and set its
   `BETTER_AUTH_URL` to the server origin.
5. Start the frontend with `pnpm dev`.

The browser uses the server-managed Better Auth HTTP-only session cookie. Do
not store session credentials in browser storage. In production, use HTTPS and
configure the backend CORS origin and auth trusted origin to match the deployed
frontend.

## Available routes

- `/` — live featured specialists, departments, and directory search.
- `/about` — CareSync care-coordination overview and Royal Concierge Health platform story.
- `/doctors` and `/doctors/[doctorId]` — verified specialist search, filters,
  rating/fee/experience sorting, profiles, qualifications, verified patient
  ratings, availability, and patient booking.
  Clearly separated demo profiles are explicitly labeled fictional and
  unverified, and cannot be booked.
- `/login` and `/register` — email/password and configured Google
  authentication. Public registration creates patient accounts only.
- `/doctor-application` — patient-submitted doctor credentials for admin review.
- `/appointments` — patient appointment history and permitted cancellations.
- `/payments/[appointmentId]` and `/payments/result` — SSLCommerz checkout,
  failure/cancellation states, and server-confirmed transaction results.
- `/payments/receipt/[paymentId]` — server-confirmed patient payment receipt,
  printable or savable as PDF through the browser print dialog.
- `/contact` — support ticket submission; administrators triage requests from
  the dashboard.
- `/profile` — account details, configured avatar upload, and verified doctor
  profile management (professional title, qualifications, specialty, department,
  registration number, experience, fee, consultation modes, clinic, languages,
  bio, phone, and location). Profile image uploads show progress and save the
  ImgBB-hosted URL to the user's and doctor's profile.
- `/medical-records` — patient appointments, consultation notes, and
  prescriptions; operators can inspect only their own patients and save notes
  after completed visits.
- `/dashboard/patient` — patient overview and appointments.
- `/dashboard/operator` — doctor queue, patient history, consultation records,
  prescriptions, online/in-person availability with per-slot pricing, visit
  attendance, and paid-revenue/appointment/rating analytics.
- `/dashboard/admin` — doctor and private document review, department
  management with optional ImgBB service photos, appointment operations,
  platform analytics and specialty trends, transactions, account
  suspension/reactivation, support tickets, and user-role management.
- `/ai-assistant` — authenticated Gemini-powered symptom guidance with
  department/specialty suggestions and a persistent medical disclaimer.

Role access is enforced by both the frontend and backend. Patients cannot
self-assign Doctor or Admin access; Doctor access requires administrator
approval.

## Environment and URLs

- Set `NEXT_PUBLIC_API_URL` to the API origin. The local default is
  `http://localhost:5000`.
- Optional public contact configuration: `NEXT_PUBLIC_SUPPORT_EMAIL`,
  `NEXT_PUBLIC_SUPPORT_PHONE`, `NEXT_PUBLIC_EMERGENCY_PHONE`, and
  `NEXT_PUBLIC_CLINIC_MAP_EMBED_URL`. The map URL must be an HTTPS Google Maps
  or OpenStreetMap embed URL. Configure official social links with
  `NEXT_PUBLIC_SOCIAL_LINKEDIN_URL`, `NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL`,
  `NEXT_PUBLIC_SOCIAL_FACEBOOK_URL`, and `NEXT_PUBLIC_SOCIAL_X_URL`. These
  values are public, not secrets; omit unknown contact numbers or profiles
  rather than inventing them.
- Google sign-in is available when the backend has both
  `BETTER_AUTH_GOOGLE_ID` and `BETTER_AUTH_GOOGLE_SECRET` configured.
- Set backend `CLIENT_URL` to the exact frontend origin and
  `BETTER_AUTH_URL` to the API origin. SSLCommerz deployments also need a
  publicly reachable HTTPS `PAYMENT_CALLBACK_URL`.
- Gemini, SSLCommerz sandbox/live credentials, ImgBB profile and department
  image key, and private document storage are configured only on the backend;
  see the server README. Upload only images you have permission to publish.
- The live client is `https://caresync-client.vercel.app`.
- The live API origin is `https://caresync-server.onrender.com`.
- Set the server's `CLIENT_URL` to the exact live client origin (with no trailing
  slash) and verify auth/payment CORS behavior after deployment.
- The client uses live server responses and does not display fabricated
  transactions or analytics. Payment and AI views show explicit configuration
  or provider errors when credentials are unavailable.
- Google OAuth credentials are backend-only; do not expose them as
  `NEXT_PUBLIC_*` variables.
- Demo credentials above are provided for configured demo environments. Verify
  they exist before presenting them as live credentials; never assume
  production accounts or secrets.

## Validation

```bash
pnpm lint
pnpm typecheck
pnpm build
```
