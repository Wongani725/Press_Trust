# Backend Requests — Endpoints Needed to Fully Integrate

This is a punch-list for the backend team, derived from integrating the Press
Trust SMS frontend (`web/`) against the current `swagger.js`. Everything below is
either **completely missing**, **missing fields on an existing endpoint**, or
**ambiguous enough that we need a decision/confirmation** before wiring it up.
Anything not listed here (auth, users/roles CRUD, programs, beneficiaries,
onboarding, awards, disbursements, schools, M&E, notifications, imports, audit
log, system config, reports) already has a working endpoint — see
`INTEGRATION.md` for what's live vs. still using local mock data on our side.

---

## P1 — Missing endpoints



### 2. At-Risk "Issue Warning" + Beneficiary "Recommend Termination"

Our M&E → Continuation Workflow screen has a decision flow that isn't modeled on
the backend at all right now: after a beneficiary is flagged at-risk
(`POST /admin/me/at-risk` already exists), an M&E officer can **issue a formal
warning**, and later either **clear the flag** (already supported via
`POST /admin/me/at-risk/{id}/resolve`) or **recommend termination**, which then
needs to surface on the beneficiary record for an Operations approver to action.
Right now we fake both of these client-side (not persisted, lost on refresh).

Requested — extend the at-risk flag with a warning sub-state:

```
POST /admin/me/at-risk/{id}/warn
```
```json
// request
{ "reason": "Performance did not improve after re-check period" }
```
```json
// response
{
  "status": "success",
  "data": {
    "id": "e5f6a7b8-...",
    "beneficiary": { "id", "first_name", "last_name", "beneficiary_identifier" },
    "reason": "Average score 42% — below 50% continuation threshold",
    "flagged_by": { "id", "name" },
    "resolved": false,
    "warning_issued": true,
    "warning_reason": "Performance did not improve after re-check period",
    "warning_at": "2026-07-23T10:00:00.000Z",
    "created_at": "2026-06-01T08:00:00.000Z"
  },
  "message": "Warning issued"
}
```
(also add `warning_issued` / `warning_reason` / `warning_at` to the
`GET /admin/me/at-risk` list/detail response so we can render it without a
separate call)

And a termination-recommendation resource on the beneficiary:

```
POST /admin/beneficiaries/{id}/termination-recommendation
```
```json
// request
{ "reason": "Repeated academic failure despite formal warning" }
```
```json
// response
{
  "status": "success",
  "data": {
    "beneficiary_id": "6b1f3b8e-...",
    "reason": "Repeated academic failure despite formal warning",
    "recommended_by": { "id", "name" },
    "recommended_at": "2026-07-23T10:05:00.000Z"
  },
  "message": "Termination recommendation logged"
}
```
```
DELETE /admin/beneficiaries/{id}/termination-recommendation
```
```json
// response (dismiss without terminating)
{ "status": "success", "data": null, "message": "Termination recommendation dismissed" }
```
Please also include `termination_recommendation: { reason, recommended_by, recommended_at } | null`
on `GET /admin/beneficiaries/{id}` so it can show up on the beneficiary profile,
and clear it automatically when the beneficiary's status is changed to `Closed`.

### 3. Bank account number reveal (with audit trail)

Admin → Roles & Permissions has a "Can Unmask Bank Account Numbers" toggle, and
School detail has an eye-icon to reveal the full account number — but per
`GET /admin/schools/{schoolId}/bank-accounts/{id}`, the account number in the
response already appears to be masked for everyone, with no endpoint to reveal
it. We need a real, server-enforced reveal action rather than doing it in the
browser (which defeats the purpose — if the full number were ever sent to the
client, masking client-side isn't a real control), and it should be audited
since "Unmasking is always logged" is a stated requirement.

```
POST /admin/schools/{schoolId}/bank-accounts/{id}/reveal
```
```json
// response — 200 if caller's role is permitted, 403 otherwise
{
  "status": "success",
  "data": {
    "id": "b1c2d3e4-...",
    "account_number": "1234567890123",
    "revealed_by": { "id", "name" },
    "revealed_at": "2026-07-23T10:10:00.000Z"
  },
  "message": "Bank account number revealed"
}
```
```json
// 403 if role isn't permitted
{ "status": "error", "data": null, "message": "You do not have permission to view unmasked bank account numbers." }
```
Please also confirm/fix: `GET /admin/schools/{schoolId}/bank-accounts` (list) and
`GET .../bank-accounts/{id}` (single) currently look inconsistent in the docs —
list example shows an unmasked-looking number, single-item example shows it
masked. Both should mask by default; only the `/reveal` endpoint above should
return the real number.

---

## P2 — Existing endpoints, missing fields

### 4. Program funding sources & required documents

`POST/PUT /admin/programs` doesn't accept (and `GET` doesn't return) which
funding sources fund a program, or which documents are required for onboarding
into it — both are shown in our Program form but currently can't be saved.

```
POST /admin/programs
```
```json
// request — please add these two optional fields
{
  "name": "Press Trust Secondary Scholarship 2026",
  "description": "...",
  "application_open_date": "2026-01-01",
  "application_close_date": "2026-03-01",
  "budget_ceiling": 50000000,
  "award_types": ["renewable"],
  "funding_source_ids": ["3fa85f64-5717-4562-b3fc-2c963f66afa6"],
  "required_documents": ["Birth Certificate", "National ID", "Latest Report Card"]
}
```
```json
// GET /admin/programs/{id} — please include these in the response too
{
  "id": "...", "name": "...",
  "funding_sources": [{ "id": "3fa85f64-...", "name": "USAID Grant" }],
  "required_documents": ["Birth Certificate", "National ID", "Latest Report Card"]
}
```

### 5. Roles & Permissions — canonical resource/action keys

`PUT /admin/roles/{id}/permissions` accepts an arbitrary
`{ [resource: string]: string[] }` map (example shows
`{"beneficiaries": ["read","create","update"], "disbursements": ["read"]}`), but
every seeded role currently returns `permissions: {}`, and there's no documented
list of valid resource keys or action verbs. We'd like to build a real
module-level access matrix (Programs, Beneficiary Import, Onboarding,
Beneficiary Registry, Awards, Schools, Bank Accounts (incl. an `unmask` action),
Disbursements, Reconciliation, M&E Records, Reports, Admin Settings, Users,
Roles) but need to know the exact keys the backend actually enforces —
otherwise we're just writing decoration that doesn't affect real access control.

Please confirm (or send us) the canonical list, e.g.:

```json
{
  "permissions": {
    "programs": ["read", "create", "update"],
    "beneficiaries": ["read", "create", "update"],
    "onboarding": ["read", "update"],
    "awards": ["read", "create", "update"],
    "schools": ["read", "create", "update"],
    "bank_accounts": ["read", "unmask"],
    "disbursements": ["read", "create", "approve"],
    "me": ["read", "create"],
    "reports": ["read"],
    "admin_settings": ["read", "update"],
    "users": ["read", "create", "update"],
    "roles": ["read", "update"]
  }
}
```

Also: `PATCH /admin/roles/{id}/status` references a `RoleStatusUpdate` schema
that isn't defined under `components.schemas` in `swagger.js` — please add it
(inferred from the 422 example: `{ "status": "active" | "inactive" }`, required).

### 6. Reference data — confirm/seed `type` values

`GET/POST/PUT /admin/reference-data/{type}` takes a free-text `type` path
segment with no enum documented. We'd like to move our Operations → Reference
Data screen (districts, item categories, program/award types, academic
periods) off hardcoded lists and onto this endpoint, but need to know which
`type` values are actually seeded/supported, or have them seeded if not:

- `district`
- `school_type`
- `relationship`
- `document_type`
- `disbursement_category` (should match: Fees, Boarding, Exam Fees, Uniform, Books, Transport, Shoes, Other)
- `program_type` (should match `award_types` enum: `one_off`, `recurring`, `renewable`)
- `academic_period` — this one's used as a **free-text string** on
  `POST /admin/disbursements`, `POST /admin/me/performance`, `POST /admin/me/visits`
  filters, and `GET /admin/imports/templates/beneficiary/metadata` already
  returns a `sample_academic_periods` array (e.g. `"2026-T1"`) — please confirm
  whether `academic_period` should be validated against `reference-data` items
  of this type, or stays freeform.

Example of what we expect back once seeded:
```json
// GET /admin/reference-data/disbursement_category
{
  "status": "success",
  "data": { "items": [
    { "id": 1, "type": "disbursement_category", "code": "fees", "name": "Fees", "status": "active" },
    { "id": 2, "type": "disbursement_category", "code": "boarding", "name": "Boarding", "status": "active" }
  ]},
  "message": "Reference data retrieved successfully"
}
```

---

## P3 — Clarifications (no new endpoint needed, just need an answer)

### 7. `POST /admin/disbursements/{id}/reject` vs `PATCH .../status` with `Failed`

Both look like they can move a disbursement to a "not going ahead" state, and
`reject`'s response example shows `status` + `failure_reason` — the same fields
the `Failed` status transition sets. Which one is meant for the
`Requested → (not approved)` stage vs. the `Approved → Failed` stage? We want to
show the right action button at each stage rather than guessing.

### 8. `POST /admin/disbursements/batch` item shape

The `items` field in `DisbursementBatchCreate` is typed as `array of object`
with no per-item properties defined in the schema. Can you confirm each item
mirrors `DisbursementCreate` (`award_id`, `amount`, `category`,
`academic_period`, `payee_type`, `payee_name`, optional `payee_id` /
`payee_bank_account`)?

### 9. Districts & Academic Periods as first-class lists

We currently derive the district list from whatever districts appear on
existing schools, and the academic period list from whatever periods appear on
existing beneficiaries/disbursements/performance records — so a district with
no schools yet, or a newly-opened academic period with no records yet, won't
show up anywhere in dropdowns. If `reference-data` (item #6 above) is the
intended source of truth for these, we'll switch to it; otherwise let us know if
there's a more appropriate dedicated endpoint.

---

## Reference: what already works and doesn't need any backend changes

For completeness — these have full, working endpoints already and any gaps on
our side are pure frontend wiring (tracked in `INTEGRATION.md`), not something
we need from the backend:

- Notification templates/triggers/logs (`/admin/notification-templates`,
  `/admin/notification-triggers`, `/admin/notification-logs`)
- Audit log (`/admin/audit-logs`, incl. `/export`)
- Beneficiary bulk import (`POST /admin/imports/beneficiaries`, synchronous,
  returns row-level errors + `error_log_csv` directly)
- System configuration (`/admin/system-config`)
- Custom report builder + scheduling (`/admin/report-definitions`,
  `/admin/scheduled-reports`, `/admin/report-runs`)
- Award renewal/reinstatement (`POST /admin/awards/{id}/renew`,
  `.../reinstate`) — now wired up on our side
