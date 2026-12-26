# Scripts

Place repeatable setup, test, data-seeding, and maintenance scripts here.

## Snapshot and roll back the local backend

Run these commands from the repository root with Docker Desktop running:

```powershell
npm.cmd run backend:snapshot
npm.cmd run backend:snapshot -- --build
npm.cmd run backend:rollback
npm.cmd run backend:rollback -- <snapshot-id>
```

The snapshot command saves the image used by the existing local Compose backend
container, even if it is stopped. If the container does not exist, it saves the
local backend image if available. Pass `--build` to snapshot the current source
under a dedicated image tag without restarting the backend. Use it when the
container's original image is unavailable. Copy the snapshot ID printed by the command.
Archives are stored under `artifacts/backend-snapshots/`.

Rollback defaults to the newest completed archive by snapshot ID. Pass an ID
to select a specific archive. Rollback loads the archive, starts the existing
local PostgreSQL container if necessary, and waits for the backend health check
after switching the backend image. It uses the current local Compose
configuration and database volume.
Use a snapshot compatible with the current database schema. Keep the archive
if you need to roll back after cleaning Docker images. To return to the backend
built from the current source, run `npm.cmd run dev:backend`.

## Capture GUI illustrations

`capture-gui.cjs` captures the routes listed in the script at a 1440 × 900
viewport. It intercepts `/api/*` and supplies synthetic accounts and data, so
the images illustrate frontend screens. They are not evidence that the backend,
payment provider, or complete user workflows passed testing. The script saves
PNG files in the ignored `artifacts/gui-shots/` directory and does not edit Word
documents. The screenshots embedded in `docs/reports/GUI.docx` use this capture
approach. Re-running the script overwrites PNG files with the same IDs. Run
these commands from the repository root in separate PowerShell
terminals after `npm install`:

```powershell
npm run dev --workspace frontend -- --host 127.0.0.1 --port 5173 --strictPort
```

```powershell
& 'C:\Program Files\Google\Chrome\Application\chrome.exe' --headless --disable-gpu --no-sandbox --no-first-run --remote-debugging-port=9223 --user-data-dir="$PWD\artifacts\gui-capture-profile" about:blank
```

```powershell
npm run capture:gui
```

The Chrome path above is the common Windows installation path; use the local
Chrome executable if it differs. The script requires Chrome DevTools on port
9223 and the Vite frontend on `127.0.0.1:5173`. Set `GUI_CDP_PORT` or
`GUI_FRONTEND_URL` to change those addresses. To capture selected screens, set
`SHOT_IDS` to comma-separated IDs such as `P04,I04,S03` before running the
capture command. The script captures only its listed routes and visible
viewport; it does not scroll, discover new routes, or capture every dialog or
state. Stop the Vite and Chrome terminals when finished.

## Send a test email

Requires Node.js 22+ and Resend configuration (`RESEND_API_KEY`,
`IDENTITY_MAIL_FROM`) in the repository-root `.env` or environment. Existing
environment variables take precedence. Run from the repository root:

```powershell
node scripts/test-send-mail.mjs --to "you@example.com" --dry-run
node scripts/test-send-mail.mjs --to "you@example.com"
node scripts/test-send-mail.mjs --to "you@example.com" --from "Support <support@your-domain.com>"
node scripts/test-send-mail.mjs --to "you@example.com" --reply-to "support@your-domain.com"
node scripts/test-send-mail.mjs --to "you@example.com" --user-name "Nguyen An" --reset-url "https://example.com/reset-password#token=test-only"
```

The script uses the published Resend template alias `password-reset` with variables
`USER_NAME` (default: `Test Customer`) and `RESET_URL`. The default reset URL uses
`FRONTEND_URL` (or `http://localhost:5173`) and `/reset-password#token=test-only-not-valid`.
This dummy token previews the email and cannot reset a real password. Override the
variables with `--user-name` and `--reset-url`. The template must be published in the
Resend account associated with the API key.

Each invocation without `--dry-run` sends one real test email. `--from` and
`--reply-to` apply only to this script; they do not change backend configuration.
The script calls the [Resend send API](https://resend.com/docs/api-reference/emails/send-email)
directly and requires no backend or database. It supports Resend only and does
not automatically retry. API acceptance is not proof of inbox delivery; inspect
the recipient inbox/spam folder or Resend delivery logs. The sender must use a
verified domain accessible to the API key (the Resend test sender has recipient
restrictions). Credentials are never printed.
