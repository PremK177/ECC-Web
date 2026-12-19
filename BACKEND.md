# Club backend

The Astro Vercel adapter serves dynamic routes from Mumbai. The server connects to Supabase Postgres using Postgres.js in transaction pooler mode. The private `club` schema uses row security and the restricted `ecc_api` role. Keep it outside the Data API's exposed schemas.

## Local development

Use Node 22.23.4 or later, npm and Podman or Docker. Use a fresh, disposable local database for these commands. Replace podman with docker if needed.

```sh
npm ci
podman run --rm -d --name ecc-local -e POSTGRES_PASSWORD=localtest -p 127.0.0.1:55439:5432 docker.io/library/postgres:17-alpine
# Once PostgreSQL accepts connections
for migration in supabase/migrations/*.sql; do
  podman exec -i ecc-local psql -U postgres -1 -v ON_ERROR_STOP=1 < "$migration" || break
done
podman exec ecc-local psql -U postgres -c "alter role ecc_api password 'localtest'"
TEST_DATABASE_URL=postgres://postgres:localtest@127.0.0.1:55439/postgres node tests/registration.mjs
```

Copy .env.example to .env and use these local settings. The dummy Turnstile keys accept test challenges and belong only in development.

```dotenv
DATABASE_URL=postgres://ecc_api:localtest@127.0.0.1:55439/postgres
RECRUITMENT_CYCLE=test
PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
```

Run `npm run dev`. Run `podman stop ecc-local` when finished to discard the temporary database.

## Organizers

Select the **club** schema in the [Supabase Table Editor](https://supabase.com/dashboard/project/gadmhzezytbjoqosnjph/editor). Limit project access to trusted organizers. Use table filters and Export CSV for private reports.

- Review membership_applications and set status to pending, accepted, rejected or withdrawn. Each cycle retains the first entry per normalized email. Change RECRUITMENT_CYCLE in Vercel and redeploy before opening a new cycle.
- Insert events as drafts with a unique lowercase hyphenated slug, title, description, venue, starts_at, ends_at and registration_deadline. Enter explicit offsets such as +05:30. Times display in IST. Set status to published to open the listing or cancelled to show a cancellation. The event moves to Past when it ends.
- Choose individual, team or mixed for registration_type. Set team size bounds between 2 and 50. Leave capacity null for unlimited places. Use participants to count people or teams to count submissions, including one slot per solo registration.
- Inspect event_counts and event_availability for totals and availability. Filter registrations and participants by event_id and confirmed status. A solo participant is the captain of their own entry. Cancel by setting registrations.status to cancelled. Participant status cascades and capacity is released. Keep roster edits in the registration workflow.
- Email addresses are unverified. Organizers handle corrections and follow-up directly. Export encrypted backups weekly during recruitment and before schema changes using an administrator connection and pg_dump. Store separately with restricted access and verify restoration on an isolated database. Check free project status before registration drives.

## HTTP interface

GET /api/events/ and GET /api/events/{slug}/ return public details, ISO dates, availability and registration state. Drafts are hidden. POST endpoints require same-origin JSON with a fresh Turnstile token and a UUID key, reused for retries of the same submission. The shared limit is 30 attempts per IP per minute. Only a digest of the IP is stored and old counters are pruned on subsequent requests.

- POST /api/join/ accepts fullName, email, studyYear (1 through 4 or other as strings), and optional interests.
- POST /api/events/{slug}/register/ accepts participants (fullName and email, captain first), optional teamName and consent set to true. A database transaction locks the event before checking availability and inserting the roster.
- Responses include message. Handle 400 for invalid input, 403 for origin mismatch, 409 for conflicts, 429 for throttling and 503 for temporarily unavailable services. Preserve the form on failure and refresh the challenge before retrying.

## Deployment

Use Vercel project ecc-web and Supabase ECC-Web in Mumbai. Set production-only variables in Vercel. DATABASE_URL is the transaction pooler URI with username ecc_api.PROJECT_REF and port 6543. DATABASE_CA contains the Supabase root certificate in PEM format. Keep the database password and TURNSTILE_SECRET_KEY server-only. Set PUBLIC_TURNSTILE_SITE_KEY for a managed widget covering ecc-web-eight.vercel.app. Redeploy after changing settings. Use a separate database and widget for preview deployments, or keep credentials unset there.

Connect PremK177/ECC-Web in Vercel Git settings after granting repository access to the Vercel GitHub app. Use main for production. Check npm run check and npm run build before release. Create new migrations with npx supabase migration new NAME. Test locally, back up production, review npx supabase db push --dry-run against the linked project and apply compatible migrations before deploying dependent code. Inspect Vercel function errors and Supabase advisors after rollout. Roll back the Vercel deployment for application failures and use a forward migration for database corrections.
