# `docs/runbooks/`

## What lives here
- Step-by-step operational runbooks added to keep the platform safe for a small team:
  - DPDP Act 2023 user data export & erasure procedure
  - Database backup/restore and migration rollback
  - Dataset version rollback if a scheduled refresh fails quality checks
  - IoT device token rotation and incident response

## What must NOT live here
- Plaintext passwords, service-role keys, or customer PII.
