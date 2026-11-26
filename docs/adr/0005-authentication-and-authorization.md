# ADR-0005: Authentication, Authorization, and DPDP Privacy Controls

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

Varsha serves anonymous calculator visitors as well as authenticated citizens, RWAs, campuses, farmers, verified RWH businesses, municipal officers, NGOs, and platform admins. In India, phone-number OTP login is often more accessible than email for homeowners, plumbers, and rural users. Under India's **DPDP Act 2023**, we must capture explicit purpose-limited consent and support verifiable user data deletion.

## Decision

Use **Supabase Auth** integrated directly with PostgreSQL RLS and a `public.profiles` role model:
1. **Progressive authentication:** The Phase 1 calculator, 3D simulator, and bylaw/subsidy finder work **without login**. Auth is prompted only when saving designs, requesting quotes, registering a business, or pairing an IoT sensor.
2. **Auth methods:** Email magic link / password + **Phone OTP** (via an Indian DLT-compliant SMS provider configured in `.env`, Phase 1/3).
3. **Role-based access control (RBAC):** Roles (`citizen`, `rwa`, `campus`, `farmer`, `business`, `municipal`, `ngo`, `admin`) stored in `profiles` and/or custom JWT claims, enforced in Postgres RLS—never solely in client UI.
4. **Business verification:** Self-registered businesses start in `verification_stat = 'pending'` and cannot receive RFQs or appear publicly until verified (`GST`/`Udyam` + portfolio review) by an admin, with every approval/rejection recorded in `audit_log`.
5. **DPDP Act 2023 compliance:** Record `dpdp_consent_at` and `dpdp_consent_ver` on signup; expose a self-service account deletion request flow (`deletion_req_at`) documented in `docs/runbooks/`.

## Alternatives Considered

1. **Auth0 / Clerk:** Polished UI, but commercial per-MAU pricing and extra JWT-sync complexity to drive Postgres RLS `auth.uid()`.
2. **Custom JWT auth in Next.js:** High security risk (session rotation, OTP rate limiting, password hashing) with no product differentiation.

## Consequences

- **Positive:** Zero external auth-sync lag with Postgres RLS; open-source GoTrue engine; supports anonymous-first onboarding and Indian phone OTP.
- **Negative / Risks:** Indian SMS OTP requires TRAI DLT registration and incurs per-SMS cost, so OTP endpoints must have strict rate limiting and abuse protection (e.g., Turnstile/bot protection or progressive throttling) before enabling phone auth in production.
- **Revisit trigger:** If enterprise municipal/government SSO (SAML/OIDC) is required in Phase 4, leverage Supabase Auth SSO providers or evaluate an OIDC broker.
