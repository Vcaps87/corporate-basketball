# Shoot Your Shot Wednesday

Private outreach tool for James Capper to create, review, and manually send highly personalised business outreach emails.

## Start Here Next Session

Tell Codex:

```text
Read the README and continue with the next incomplete phase. Stop and give me simple step-by-step instructions whenever I need to do something outside the codebase.
```

Work through one phase at a time. Do not start a later phase until the current phase is complete and checked.

## Current Status

Phase 1 is complete:

- Next.js 15, TypeScript, and Tailwind CSS scaffolded.
- Supabase email/password login is wired up.
- No public signup page exists in the app.
- Protected dashboard redirects unauthenticated users to `/login`.
- Access is restricted in the app to `james@nudge5.net`.
- Shoot Your Shot branding is applied to the login and dashboard.
- `logo.png` and `ball.svg` are served from `public/`.
- Lint, typecheck, and production build pass.

Phase 2 is complete:

- Supabase migration added and applied.
- Private RLS-protected tables created for prospects, generated emails, sent emails, daily send counts, and Gmail connection storage.
- Duplicate prospect email addresses are blocked at database level.
- Prospect list, creation form, detail view, and status updates are available.
- Dashboard prospect and daily send counts load from Supabase.

Phase 3 is complete:

- Official OpenAI Node SDK added.
- Server-only Responses API email generation added.
- Structured output stores a subject and plain-text body in Supabase.
- Prospect context includes name, company, email, optional website, and optional notes.
- Generated drafts are shown read-only on the prospect detail page.
- Generating a draft updates the prospect status to `drafted`.
- Email generation shows an in-brand pending state while the model is writing.
- Selected model: `gpt-5.5-pro`.

`gpt-5.5-pro` was selected because James requested the highest available model.
The OpenAI account model list confirmed access to it. It prioritises quality over
speed and cost. If faster generation is preferred later, use `gpt-5.5`.

Phase 4 is complete:

- Dedicated review page added for each generated email.
- Subject and body can be edited manually.
- Saving any edit resets the email to `draft` and requires approval again.
- Explicit approval action records approval time and updates the prospect status.
- Prospect status cannot be manually changed to `approved` or `sent`.
- `approved` is controlled by the review workflow.
- `sent` is reserved for the later Gmail send action.

Phase 5 is complete:

- Google API client added.
- One-account Gmail OAuth connection flow added.
- OAuth requests only `https://www.googleapis.com/auth/gmail.send`.
- OAuth also requests `openid email` to verify the connected Google account identity. These are not Gmail inbox permissions.
- Connected Google account must be `james@nudge5.net`.
- Gmail refresh token is encrypted before server-only Supabase storage.
- Dashboard shows Gmail connection status and connect button.
- Approved emails can be sent manually from the review page.
- Successful Gmail sends record the Gmail message ID and mark the draft and prospect as `sent`.
- Gmail connection and server-action buttons show in-brand pending feedback after clicks.
- Gmail OAuth connection was tested successfully in the browser.
- Manual Gmail sending was tested successfully.

Pre-Phase-6 UX improvements are complete:

- Dashboard includes a four-step how-to-use guide.
- Review page clearly labels the edit, approval, and manual-send sequence.
- Route navigation shows a branded loading state.
- Buttons show a pressed state immediately on click and a pending state for server actions.
- Dashboard send cards are driven from recorded sent emails until Phase 6 adds the atomic counter.
- Dashboard shows the five most recent sent emails.

Phase 6 is complete:

- Database migrations add an atomic 5-email daily limit.
- Each send reserves a slot before Gmail is called, so parallel clicks cannot exceed the limit.
- A failed Gmail call restores its reserved slot automatically.
- The same approved draft cannot be sent twice while a send is already processing.
- Gmail success is recorded in one database finalisation operation.
- Daily allowances reset at midnight in the `Europe/London` timezone.
- Dashboard cards use the enforced daily send count.
- Dashboard and review pages clearly explain when the daily limit has been reached.
- Review pages show the remaining send allowance before manual sending.
- Focused tests cover approval rules, locked send states, daily allowance rules, limit errors, and the London-time reset.
- `.env.example` contains the complete placeholder environment-variable list.

Deployment is the only remaining phase. Ask James which hosting provider and
production domain to use before changing any deployment settings.

Current checks:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Run The App Locally

To view the app while developing:

1. Open a terminal in this project folder.
2. Run:

```bash
npm run dev
```

3. Open the URL shown in the terminal, usually:

```text
http://localhost:3000
```

If port `3000` is already in use, Next.js will show another URL such as:

```text
http://localhost:3001
```

This app now pins local development to port `3000` because Google OAuth redirect
URLs must match exactly. If port `3000` is already in use, stop the other local
server and run `npm run dev` again.

Use `npm run build` to check that the production build works. It does not open the app for viewing.

## Existing Environment Variables

The local `.env` file contains:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SECRET_KEY=
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5.5-pro
APP_ALLOWED_EMAIL=james@nudge5.net
APP_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
GOOGLE_TOKEN_ENCRYPTION_KEY=
GMAIL_SENDER_EMAIL=james@nudge5.net
```

Keep real secrets in `.env` or `.env.local`. Keep `.env.example` limited to placeholders.

## Product Rules

Keep these rules throughout the build:

- Private, internal single-user application.
- No public registration page.
- No team functionality.
- No campaign builder.
- No scheduled or automatic sending.
- No inbox reading.
- Gmail sending only from `james@nudge5.net`.
- Gmail OAuth must request `gmail.send` only.
- Every generated email must be manually reviewed and approved before sending.
- Maximum 5 sent emails per day.
- Prevent duplicate prospect email addresses.

## Phase 2: Database And Prospect Creation

Complete.

### Build In Code

1. Add Supabase SQL migrations in a `supabase/migrations/` folder.
2. Create tables for:
   - `prospects`
   - `generated_emails`
   - `sent_emails`
   - `daily_send_counts`
   - `gmail_connections`
3. Add a unique database constraint for prospect email addresses.
4. Enable Row Level Security on all private tables.
5. Add policies so the signed-in user can only access their own rows.
6. Add prospect status values such as:
   - `new`
   - `drafted`
   - `approved`
   - `sent`
7. Build the minimum prospect UI:
   - create prospect
   - view prospect
   - update status
8. Replace dashboard placeholder totals with real Supabase counts where appropriate.
9. Run lint, typecheck, and build.

### Stop For James

After the migration file is created, stop and give James simple instructions to:

1. Open the Supabase dashboard.
2. Open **SQL Editor**.
3. Create a new query.
4. Paste the migration SQL.
5. Click **Run**.
6. Confirm success before coding continues.

## Phase 3: OpenAI Email Generation

Complete.

### Build In Code

1. Add the official OpenAI Node SDK.
2. Add a server-only email generation action.
3. Generate structured output:
   - `subject`
   - `body`
4. Use prospect name, company, website, and notes as context.
5. Keep the tone:
   - professional
   - friendly
   - human
   - UK English
   - not pushy
   - not salesy
6. Save generated emails to Supabase.
7. Add a generate email button on the prospect view.
8. Run lint, typecheck, and build.

### Stop For James

Before calling the OpenAI API, stop and give James simple instructions to:

1. Create or open an OpenAI API project.
2. Create an API key.
3. Add this to `.env`:

```env
OPENAI_API_KEY=
OPENAI_MODEL=
```

4. Use `gpt-5.5` only if it is available in James's OpenAI account.
5. Otherwise choose a current supported text model and document the choice in this README.

Do not print or commit the API key.

## Phase 4: Review And Editing

Complete.

### Build In Code

1. Add a review page for each generated email.
2. Allow manual editing of subject and body.
3. Add an explicit approval action.
4. Do not allow sending before approval.
5. Make the review page responsive.
6. Run lint, typecheck, and build.

No external setup should be needed for this phase.

## Phase 5: Gmail OAuth And Manual Sending

Complete.

### Stop For James First

Before coding Gmail integration, stop and give James simple step-by-step Google Cloud instructions.

James will need to:

1. Create or open a Google Cloud project.
2. Enable the Gmail API.
3. Configure the OAuth consent screen.
4. Add `james@nudge5.net` as a test user if Google requires it.
5. Create an OAuth client:
   - Application type: **Web application**
6. Add the local redirect URL:

```text
http://localhost:3000/api/auth/google/callback
```

7. If the dev server uses another port, use that port in the redirect URL instead.
8. Add these values to `.env`:

```env
APP_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
GOOGLE_TOKEN_ENCRYPTION_KEY=
GMAIL_SENDER_EMAIL=james@nudge5.net
```

Do not print or commit secret values.

### Build In Code

1. Add one-account Gmail OAuth connection flow.
2. Request only:

```text
https://www.googleapis.com/auth/gmail.send
```

3. Confirm the connected Google account is `james@nudge5.net`.
4. Encrypt the stored refresh token before saving it.
5. Build a manual send action using Gmail API `users.messages.send`.
6. Send from `james@nudge5.net` only.
7. Store sent email records in Supabase.
8. Update prospect status after successful send.
9. Never add inbox-reading scopes.
10. Run lint, typecheck, and build.

## Phase 6: Daily Limit, README Finalisation, And Deployment

Complete, except for deployment setup.

### Build In Code

1. Enforce the 5-email daily limit in the database and server action. Complete.
2. Make the limit check atomic so parallel requests cannot exceed 5 sends. Complete.
3. Update dashboard cards with real send counts. Complete.
4. Add clear UI states for the following. Complete.
   - Gmail not connected
   - email not approved
   - daily send limit reached
   - send success
   - send failure
5. Add focused tests for the send limit and approval rules. Complete.
6. Update `.env.example`. Complete.
7. Finalise this README. Complete.
8. Run lint, typecheck, build, and tests. Complete.

Applied Phase 6 database migrations:

```text
supabase/migrations/202606010002_add_atomic_daily_send_limit.sql
supabase/migrations/202606010003_add_generated_email_sent_at.sql
```

### Stop For James Before Deployment

Ask James which hosting provider and production domain to use.

Then give simple deployment instructions covering:

1. Production environment variables.
2. Supabase production Site URL and redirect URLs.
3. Google OAuth production redirect URL:

```text
https://your-domain.com/api/auth/google/callback
```

4. Google OAuth consent-screen publishing requirements, if any.
5. Final login, generation, approval, limit, and send checks.

## Important Notes For Codex

- Always stop before James needs to change anything outside the codebase.
- Give short, numbered, beginner-friendly instructions.
- Wait for James to confirm the external step is complete before continuing.
- Do not change authentication logic unless the active phase requires it.
- Keep the MVP focused. Do not add broad CRUD, campaigns, scheduling, teams, inbox access, or unrelated features.
- Preserve the existing branding and responsive styling.
