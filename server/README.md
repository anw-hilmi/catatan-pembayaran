# Backend security configuration

Run `npm run migrate:up` in `server` against the same PostgreSQL database used by
the API after deploying these changes. The migration adds the
`login_rate_limits` table, OTP cooldown/attempt tracking, and expiring
refresh-token storage, and transaction ownership tracking. Existing refresh
sessions without expiry metadata are removed, so users must sign in again after
migration. Existing transactions have no recorded owner and therefore remain
unassigned; the migration does not guess who created them.

Each new transaction is linked to its creating user. Admins and treasurers can
edit, soft-delete, restore, or permanently delete only transactions they
created, including through bulk history actions. The displayed author username
is read from the linked user account, so it follows username changes.

New OTPs expire after
5 minutes, can be requested once per minute, and are invalidated after 5 failed
attempts. OTP verification and password reset also share a persistent limit of
10 attempts per email and 30 per IP per 15-minute window, preventing each newly
issued OTP from resetting the cumulative guess budget.

The Vercel cron at `/api/cron/cleanup-transactions` runs daily at 03:00 UTC and
permanently deletes transactions soft-deleted for more than 30 days. Configure
a high-entropy `CRON_SECRET` environment variable in Vercel; the cron endpoint
will return `503` until it is set.

Login is limited to 10 attempts per identifier and 30 per IP per 15-minute
window. Limits are stored in PostgreSQL so they are shared across serverless
instances.

Access tokens expire after 15 minutes and refresh tokens after 7 days by
default. Set `ACCESS_TOKEN_TTL` or `REFRESH_TOKEN_TTL` to override those
durations. `ACCESS_TOKEN_KEY` and `REFRESH_TOKEN_KEY` must be configured as
separate, high-entropy secrets. Passwords are stored as bcrypt hashes.

Password creation and changes require at least 8 characters. The seed script
requires `SEED_ADMIN_PASSWORD`, `SEED_BENDAHARA_PASSWORD`, and
`SEED_GURU_PASSWORD`; each must be at least 8 characters.

Run `npm run test:integration` with `TEST_DATABASE_URL` set to a dedicated,
disposable PostgreSQL database whose hostname or database name includes
`test`, `testing`, `ci`, or `disposable`, and set
`ALLOW_DESTRUCTIVE_TEST_DATABASE=true`. The suite drops and recreates its
tables to exercise the legacy-schema migration; it refuses to run without
these safeguards and must never point at production.
