# Backend Integration Status

This document tracks what the Press Trust Scholarship Management System web app
(`web/`) integrates against the real backend (documented in `swagger.js`, base URL
in `web/src/.env` as `NEXT_PUBLIC_API_URL`), and what still relies on local/mocked
data. It should be kept up to date as more endpoints get wired up.

## How the integration works

- **API client** — `web/src/lib/api/client.ts` is a thin `fetch` wrapper: reads the
  base URL from `NEXT_PUBLIC_API_URL`, attaches the `Authorization: Bearer` header,
  transparently refreshes the access token on a `401` via `POST /auth/refresh` and
  retries once, normalizes error bodies into an `ApiError`, and supports paginated
  list endpoints (`fetchAllPages`).
- **API modules** — one file per resource under `web/src/lib/api/` (`auth`,
  `programs`, `beneficiaries`, `awards`, `disbursements`, `schools`, `master-data`,
  `documents`, `me`, `reports`, `users`). Each exports typed `*Wire` interfaces that
  mirror the backend's `snake_case` JSON responses.
- **Adapters** — `web/src/lib/api/adapters.ts` converts backend `*Wire` shapes into
  the frontend's existing `camelCase` domain types (`web/src/types/index.ts`), so
  the bulk of the UI code (built against those types) didn't need to change.
- **Stores** — `web/src/store/session-store.ts` (auth/session) and
  `web/src/store/app-store.ts` (everything else) now call the API modules instead of
  reading from `web/src/data/seed.ts`. `app-store.bootstrap()` fetches all core
  resources in parallel and is triggered once from `AppLayout` after login;
  `session-store.bootstrap()` restores/validates a persisted session on app load
  (see `App.tsx`).

## Fully integrated

| Area | Backend endpoints | Notes |
|---|---|---|
| **Authentication** | `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/session` | Real credential check and JWT session. **Two-Factor Verification stays mocked by design**: the login call is real, but the `/mfa` screen accepts the hardcoded `123456` client-side rather than calling `POST /auth/mfa/verify` (per product decision — real MFA setup/verify endpoints exist on the backend but are intentionally not used here). |
| **Roles & Users** | `GET/POST/PUT /admin/users`, `.../status`, `.../unlock`, `GET/POST/PUT /admin/roles`, `.../status` | Admin → Users and Admin → Roles pages list/create/activate/deactivate/unlock against the real API. |
| **Programs** | `GET/POST/PUT /admin/programs` | Create/edit/archive. |
| **Beneficiaries & Onboarding** | `GET/POST/PUT /admin/beneficiaries`, `.../status`, `POST /admin/onboarding/{id}/validate\|approve\|exception\|resolve` | Full CRUD + onboarding workflow (validate → approve, exception flag/resolve). Maker-checker (a user can't validate and approve the same record) is enforced **server-side** — the UI always shows both actions and surfaces the resulting `409` as a toast rather than hiding buttons client-side. |
| **Awards** | `GET/POST /admin/awards`, `.../status`, `.../letter` | Create, activate/suspend/close/reinstate, renew, and generate award letters (PDF stream). |
| **Disbursements** | `GET/POST /admin/disbursements`, `.../approve`, `.../status`, `.../reconcile`, `.../return` | Full request → approve → pay → reconcile lifecycle, plus fund-return with reason. |
| **Schools & Bank Accounts** | `GET/POST/PUT /admin/schools`, bank account sub-resources | Create/edit schools; bank account masking follows role (`SuperAdmin`/`Operations` can unmask). |
| **M&E** | `GET/POST /admin/me/performance`, `/at-risk`, `/interventions`, `/monitoring-visits` | Academic performance entry, at-risk flag/clear, intervention case log, monitoring visits all hit the backend. |
| **Funding sources** | `GET /admin/funding-sources` | Used to populate the Award and Program funding-source dropdowns (`app-store.fundingSourceOptions`). |
| **Districts / Academic Periods** | *(derived, not a dedicated endpoint)* | Computed client-side from the schools/beneficiaries/disbursements/performance the backend returns, since there's no standalone reference-data list for these in the API. |

## Partially integrated / hybrid

| Area | Status |
|---|---|
| **Reports (`/reports`)** | The tables shown (Beneficiary Register, Awards, Disbursements, Budget Utilization, School-level Payments, M&E Outcomes) are computed client-side from the same **real, live data** used elsewhere in the app (`app-store`), so the figures are accurate — but the dedicated backend report endpoints (`GET /admin/reports/beneficiaries\|awards\|disbursements\|budget\|payments-by-school\|me-outcomes\|reconciliation`, `GET /admin/dashboard`) are not called directly. An API module (`web/src/lib/api/reports.ts`) already exists for these and is ready to wire up. |
| **Export (CSV/Excel/PDF)** | The Export button on the Reports page (`web/src/components/shared/export-button.tsx`) only logs an export entry locally — it does not call a backend export endpoint or produce a real file. `reports.ts` exposes authenticated binary-download helpers for this once the UI is wired to real per-report export routes. |
| **Program funding sources / required documents** | The Program form lets you pick funding sources (from the real `/admin/funding-sources` list) and add required onboarding documents, but the backend's Program model doesn't currently expose fields for either, so neither is sent on create/update — they're kept in local form state only. |
| **Roles & Permissions matrix** | Admin → Roles & Permissions lists real roles from `GET /admin/roles`, but the module/field access checkboxes are a **local-only preview**: the backend's `permissions` field is an opaque, undocumented shape (every seeded role returns `permissions: {}`), so toggles aren't persisted via `PUT /admin/roles/{id}/permissions` until that schema is defined. |
| **Reference Data (Operations)** | Districts and Academic Periods are real (derived from live data). Item Categories and Program/Award Types are still static local lists — there's no reference-data endpoint dedicated to categories/types found in `swagger.js`. |

## Not integrated (mocked / local-only)

These currently have **no corresponding call wired up**, either because there's no
backend endpoint at all, or because wiring them up was out of scope for this pass.
They're kept working against `web/src/data/seed.ts` / local Zustand state so the UI
doesn't break, clearly commented in `app-store.ts` as "local-only — see
INTEGRATION.md".

| Area | Backend endpoints that exist | Why it's still mocked |
|---|---|---|
| **Password reset ("Forgot password")** | none found — only `POST /auth/password/change` (requires an existing session) | No backend "forgot password" flow to call; `session-store.resetPassword` fakes a reset token. |
| **Notification templates & log** | `GET /admin/notifications`, `.../read`, `.../unread-count` | These are user-facing notification *inbox* endpoints, not a template-management/log API — no CRUD for templates/log entries was found, so Admin → Notification Templates and the notification log stay local. |
| **SMTP Settings** | none found | No SMTP/mail-config endpoint in the spec. |
| **Audit Log (Admin & Auditor views)** | `GET /admin/audit-logs`, `GET /admin/audit-logs/{id}`, `GET /admin/audit-logs/export` | Real endpoints exist but weren't wired in this pass — `auditLog` is still generated/appended locally (e.g. when logging an import). Swapping this to `admin/audit-logs` is a good next step. |
| **Import Batches (beneficiary bulk import)** | `POST /admin/imports/beneficiaries`, `GET /admin/imports`, `GET /admin/imports/{id}`, template endpoints | The Import Wizard still simulates parsing/validation/commit locally instead of uploading to `/admin/imports/beneficiaries`. |
| **System Config** | `GET/PUT /admin/system-config`, `.../{key}`, `.../categories` | Admin → System Config edits `app-store.systemConfig` locally rather than persisting through the real settings endpoints. Backend responses use `camelCase` (`isOverridden`, `updatedAt`), unlike almost everything else in the API. |
| **Admin → Reference Data page** | `GET /admin/reference-data` (generic) exists per `master-data.ts`, but the Admin Reference Data page wasn't repointed to it in this pass. |
| **Custom Report Builder** | `GET/POST/PUT/DELETE /admin/report-definitions`, `.../sources`, `.../{id}/execute`, plus scheduling via `/admin/scheduled-reports` (+ `.../run-now`, `.../runs`) and `/admin/report-runs` history | Reports → Report Builder (`report-builder.tsx`) still saves/deletes report templates in local Zustand state only. The backend supports a full equivalent: named report definitions over a fixed set of `source`s (`beneficiaries`, `awards`, `disbursements`, `budget`, `payments_by_school`, `me_outcomes`, `reconciliation`), on-demand execution as csv/pdf/xlsx, and cron-based email scheduling — none of that is wired up. |
| **Export log** | *(none — see Reports export above)* | Local-only, logged for UI feedback purposes only. |

## Known model/behavior differences vs. the old mock data

- **Roles collapsed from 8 → 6**: the old frontend had `admin`, `ops_officer`,
  `ops_approver`, `finance_maker`, `finance_checker`, `me_officer`, `management`,
  `auditor`. The backend only has `SuperAdmin`, `Operations`, `Finance`, `ME`,
  `Auditor`, `Sponsor`. `web/src/config/roles.ts` documents the mapping and
  `resolvePortalRole()` defaults anything unrecognized to `Sponsor`.
- **Continuation workflow "Issue Warning" / "Recommend Termination"**
  (`web/src/pages/me/continuation-workflow.tsx`) has no backend equivalent — the
  at-risk model on the server has no warning/termination sub-state — so
  `issueWarning`/`recommendTermination`/`clearTerminationRecommendation` remain
  local-only mutations on the already-fetched beneficiary list (they won't survive
  a page refresh/re-bootstrap).
- **Maker-checker enforcement moved server-side**: previously the UI hid the
  "Approve" button if you were the same user who validated. Now both actions are
  always shown and a same-user conflict comes back as an HTTP `409`, surfaced as a
  toast.
