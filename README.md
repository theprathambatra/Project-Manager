# Leadloop

A small shared lead inbox for Instagram ads that start conversations on WhatsApp. Open an enquiry to review messages, add notes or set a follow-up. Change the status and owner directly from Sheet or Board. Select a coloured card to filter and select it again to reset.

## The six stages

| Inbox card | When to use it |
| --- | --- |
| New matches | A new enquiry just landed. |
| Talking stage | Someone on the team has reached out. |
| Green flags | The lead responded positively. |
| Situationships | They replied and are still deciding. |
| Ghosted | You reached out and got no response. |
| Red flags | The enquiry was rejected. |

Select a status to see its meaning. Search by the nickname or the previous status. Existing lead IDs and status values stay intact. CSV and Google Sheets use the new labels. These nicknames are for the team and stay out of the default customer email draft.

Hover over the Leadloop logo or focus it with the keyboard to see the eyes blink and the two o’s join into an infinity sign. On phones, open the menu and tap the logo. Reduced motion keeps the wordmark change and skips the blink.

## Try the demo

Use Node 24.14+ and npm. From a fresh checkout without an environment file, run the following.

```sh
npm ci
npm test
npm run demo
```

Open [localhost:3000](http://localhost:3000). Choose **Integrations → Simulate enquiry**. The new record appears in the inbox. Assign it, change the status and add a follow-up date. Open **Follow-ups** to find it. Click **Demo workspace → Reset demo data** to start over.

The demo stores fictional records in this browser. Keep customer information out of it. For a static preview on its own origin, `npm run sample` produces a demo-only build on Unix. Rebuild with `npm run build` before serving the real app.

## GitHub Pages

[Open the public demo](https://theprathambatra.github.io/Project-Manager/). This URL serves a browser-only sample with the five team display names. Keep private data and real leads out of it.

The publishing source is the root of `main`. Edit the app in `src/`, including its Vite entry at `src/index.html`. Run `npm run pages` and commit the generated root `index.html` and `pages/` assets alongside frontend changes. Keep `.nojekyll` at the repository root. The compiled entry uses relative paths so it loads under the repository URL. Run `npm run pages -- --check` to verify the published files are current.

The authenticated Node app still uses `npm run build` and serves `dist/`. Deploy that version for live capture and Google connections.

## Team profiles

The demo has five profiles. Open the team icon for titles and permissions, or select a name to filter the inbox.

| Area | Designation | Demo access |
| --- | --- | --- |
| Branding | Brand Cupid | Admin |
| Sales | Deal Whisperer | Admin |
| Content | Scroll Stopper | Admin |
| Development | Bug Exorcist | Admin |
| Websites | Lord of the Links | Member |

The Pages build sets public display names in `scripts/build-pages.mjs`. Local demos default to department names. For a private preview, set `VITE_DEMO_NAMES` to five comma-separated display names in the order above before building. These names appear in the JavaScript delivered to viewers. Keep all credentials out of client variables. Demo profiles do not grant sign-in access.

On upgrade, untouched sample assignments are distributed among the new team. Edited leads previously assigned to removed profiles become unassigned. Notes, follow-ups and statuses remain intact.

## Live setup

Run one long-lived Node process behind HTTPS with a persistent local disk. GitHub holds source code. A static host alone cannot receive Meta webhooks, protect Google tokens or share SQLite records.

### 1. Configure a private workspace

- Copy `.env.example` to `.env` on the server or set equivalent runtime secrets. Never commit the filled file, customer exports, access tokens or backups. Use an encrypted volume with restricted access. Keep a tested SQLite backup and a separate backup of the token key.
- Set `APP_MODE=live`, `PUBLIC_URL` to the exact HTTPS origin without a trailing slash and `DATA_DIR` to your persistent volume. The directory must be writable. Use the domain root.
- Set `TEAM_EMAILS` to a comma-separated list of verified Google accounts and `TEAM_NAMES` to display names in the same order. Use `TEAM_AREAS` in the same order for the five designations. The first email owns the Sheets connection and is always an admin. Add any other admins by email in `TEAM_ADMINS`. For a four-admin setup include the first four addresses, using the order in the table above. Only workspace admins can trigger manual sheet sync. The owner manages the Google connection. All members can read, edit and export all leads. Restart after changing membership. Review and reassign leads before removing a teammate. Disconnect Sheets before transferring admin ownership.
- Generate a private 32-byte key using `openssl rand -hex 32` and store it as `TOKEN_KEY`. Losing it requires reconnecting Google. OAuth refresh tokens use AES-256-GCM. Customer records are readable by anyone with database access.
- Create a web OAuth client in [Google Cloud](https://console.cloud.google.com/apis/credentials), configure the consent screen and allow the team under your chosen publishing status. Set the redirect URI to `https://YOUR-DOMAIN/auth/callback`. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Enable Gmail API and Google Sheets API. Check Google's production consent and verification requirements for the selected scopes before rolling out.
- Keep all three Meta values empty until ready to configure the webhook. Without them, live team sign-in and manual entry still work.

### 2. Start the server

```sh
npm ci
npm run build
npm start
```

Alternatively build the included container. Use runtime secrets and a named volume.

```sh
docker build -t leadloop .
docker run -d --name leadloop --restart unless-stopped --env-file .env \
  -e APP_MODE=live -e HOST=0.0.0.0 -e DATA_DIR=/data -e PORT=3000 \
  -v leadloop-data:/data -p 127.0.0.1:3000:3000 leadloop
```

Forward the domain to the process over a trusted reverse proxy. Preserve the original Origin header and raw webhook body. Omit query strings, request bodies and credentials from logs. Apply rate limits to sign-in routes and monitor failures. Team sessions expire after 12 hours or on a process restart.

### 3. Connect the WhatsApp Business number

1. In [Meta for Developers](https://developers.facebook.com/apps/), configure WhatsApp Cloud API for the business number used by the ads. Ensure the app is subscribed to the correct WhatsApp Business Account. Prefer a dedicated enquiries number because all incoming chats on the configured number are visible to the team.
2. Set `META_APP_SECRET` to the Meta app secret, `META_PHONE_NUMBER_ID` to the number ID, and `META_VERIFY_TOKEN` to a separate random value that you generate. Restart the server.
3. Set the callback to `https://YOUR-DOMAIN/webhooks/whatsapp`, enter the matching verify token and subscribe to the **messages** field. The server checks the raw POST signature and destination number. No sending token is required.
4. Set `INSTAGRAM_AD_IDS` to a comma-separated list of IDs for ads running exclusively on Instagram. Do not include mixed-placement ads. A referral URL on instagram.com or an explicitly mapped ID sets Instagram Ads. Other ad referrals stay under Meta Ads. Messages without attribution stay under WhatsApp. Update the mapping as ads change.
5. Test a real ad-to-WhatsApp conversation with a consenting tester. Send a follow-up and check the message history, ad label and phone number. The workspace refreshes every 15 seconds while open. Use **Integrations** to check the last received event.

### 4. Connect Google

- **Gmail** is per teammate. Sign in and choose **Integrations → Gmail → Connect** with the same account. Add an email to a lead and click the envelope to save an editable draft. Review the draft and send from Gmail yourself. The app requests `gmail.compose` for draft creation. It does not read inbound mail or send messages.
- **Google Sheets** is workspace-wide. From the workspace owner account, choose **Integrations → Google Sheets → Connect**. This uses `drive.file` to create a new spreadsheet. Changes are copied from Leadloop after connection and checked every 30 seconds. Failed updates remain pending and can be retried with **Sync now**. Use the spreadsheet as an output only. Its first tab, dimensions, formatting and filter are managed by the app. Use a separate workbook for manual reporting. Share only with authorized viewers.
- **Disconnect** removes the saved credential locally. Revoke access in your Google account to invalidate Google's grant as well. An existing spreadsheet remains in Drive. Reconnecting Sheets after disconnect creates a new one.

## Operating limits

- Capture begins when the WhatsApp webhook is active. No historical import, Instagram Direct messages, instant forms, ad clicks without messages or outbound chat sync. Media appears as a caption or type. No attachment downloads.
- Each WhatsApp message ID is accepted once. A new ad click ID opens a fresh enquiry, even for a returning phone. Without a click ID the same ad and phone may share a row. Ordinary replies attach to the latest relevant phone record. The team decides response status. It is never inferred from a button click.
- The date filter applies to creation dates. Due dates use India time. Notes are shared. When edits conflict the second editor must reopen the lead. CSV export includes the filtered set, across pages. It guards against spreadsheet formulas.
- Designed for small teams. The browser refreshes the full lead set and Sheets receives a full snapshot after changes. Plan pagination, retention and deletion procedures, backups and capacity tests before ingesting high volumes. No automatic data deletion. Set a retention policy for SQLite, exports and Sheets before production.

## Verification

`npm test` runs local tests with simulated providers, including signed webhooks over HTTP, duplicate delivery, unauthorized requests, team sign-in, conflict handling, spreadsheet and draft payloads. Live accounts require the smoke tests above.

[Design notes and reference index](docs/references.md)
