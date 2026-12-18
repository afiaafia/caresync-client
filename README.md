# CareSync Client

CareSync is a responsive specialist directory and appointment management
frontend built with Next.js, React, TypeScript, and Tailwind CSS.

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
- `/doctors` and `/doctors/[doctorId]` — verified specialist search, filters,
  profiles, availability, and patient booking.
- `/login` and `/register` — email/password authentication. Public registration
  creates patient accounts only.
- `/doctor-application` — patient-submitted doctor credentials for admin review.
- `/appointments` — patient appointment history and permitted cancellations.
- `/profile` — account details and avatar URL; verified doctors can edit their
  public bio, phone, and location.
- `/dashboard/patient` — patient overview and appointments.
- `/dashboard/operator` — doctor queue and availability slot management.
- `/dashboard/admin` — doctor application review, department management, and
  appointment status management.
- `/ai-assistant` — explains that AI health responses are unavailable because
  the backend does not expose an assistant API.

Role access is enforced by both the frontend and backend. Patients cannot
self-assign Doctor or Admin access; Doctor access requires administrator
approval.

## Current backend integration limits

The frontend intentionally does not simulate features that the current server
does not provide. There are no payment checkout, payment status, or transaction
history routes; no AI assistant route; and no user listing/role management,
analytics, patient history, consultation notes, or prescription APIs. As a
result, payment and AI interactions are not offered, and affected dashboards
explain the missing capability instead of displaying invented data.

The profile API accepts an avatar image URL, but no image-upload endpoint is
present. The server's Better Auth configuration currently enables email and
password only and does not configure Google social sign-in. These integrations
require backend support before they can be enabled in the client.

## Validation

```bash
pnpm lint
pnpm typecheck
pnpm build
```
