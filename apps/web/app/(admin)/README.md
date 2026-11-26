# `apps/web/app/(admin)/`

## What lives here
- Internal admin entry routes (or redirects to `apps/admin`) gated by admin role claims and audit logging.

## What must NOT live here
- Publicly accessible endpoints or un-audited destructive actions.
