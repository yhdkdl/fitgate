# FitGate — Progress

## Done

- Sprint 0: Scaffolding (`004825e2866605c2f87886c320aba6052d6bf30b`)
- Sprint 1: Core tenant models + subdomain middleware (`ac8d08c5eb567bfc8cdd667cbafd8c39ec5cbd8d`)
- Sprint 2: Custom User model + JWT auth + platform-level base class (`abc0efe2d55aa31d504d70df08cb6f965fe737dd`)
- Sprint 2a: Profile and password management (`107a05d9a0aa249376d9871d7346277fe4d9ed81`)
- Sprint 3: Password reset (`a616d5a5f08fa8e52f338e3cecdf675386009809`)
- Sprint 3a: Frontend shell and auth screens (`f44a10875c75ff33d0277df5003b145803975073`)
- Sprint 4: Super Admin "Create gym" (`d760b36`, PR #12)
- Sprint 4a: Demo requests (`199f1bb`, PR #13)
- Sprint 4b: File storage layer (`3fe54b0`, PR #14)
- Sprint 4c: Gym branding, entry page, first-run checklist (PR #15)
- Sprint 4d: Public platform landing page (`fa095ed`, tag sprint-4d-done)
- Sprint 5: RBAC framework (GATE) (`6e07935`)
- Sprint 6: Staff provisioning (`4d957da`)
- Sprint 7: Member registration (`c7c948cb4114442c53947884cc191c865f05116a`)
- Sprint 7b: Trainer-only body measurements (`fa06902`, tag sprint-7b-done)
- Sprint 8: QR check-in (GATE) (`da91b1546b18e3e0e147934771fce5467b3e0204`)
- Sprint 8b: Camera QR scanner (`fdc63bc`, tag sprint-8b-done)
- Sprint 8c: Entrance scanner page and live check-in list (`7d2120c`, tag sprint-8c-done)
- Sprint 9a: Audit log viewer
- Fix: Unified form validation across frontend and backend (`a99aaf648d4279ab161a273a62040ebed2ea2eba`, tag `fix-form-validation-done`)
- Fix: Member profile photo upload and role enforcement (`2cc9a6802b5f82b22cfdd8f6e858f7b182654e59`, tag `fix-member-photo-upload-done`)
- Fix: Cross-tab session synchronization (`e49b29ec95ccd55e4953526360cc3fef7ce4df23`, tag `fix-cross-tab-session-done`)
- Staging deploy prep: release packaging, cPanel deployment guide, UAPI client hardening, PG 13 compatibility, security settings (`2d981a8`, tag `staging-prep-done`)
- Fix: Private photo authentication, domain normalization, and deferred checklist (`001764e14ea58c33a1628ab19731859ba79cd31d`, tag `fix-private-photos-done`)
- Sprint 10: Membership plans & subscription lifecycle (STRICT) — unified check-in engine (`execute_check_in`), `Attendance.method` single source of truth (`qr`, `manual_override`) enforced via DB `CheckConstraint`, `MemberSubscription` status single source of truth with protected derived `Member.status` (direct write raises `ValueError` on instance save, queryset update, and bulk_update), 5th choice `pending` for new signups, plans CRUD (days/months with accurate month-end calculation), trainer warning on inclusive plans, price change immutability, tenant isolation, public plan listing, member suspend/reactivate actions, subscriptions bound strictly to payment confirmation (no unearned staff creation) (tag `sprint-10-done`).

- Sprint 11: Chapa payment integration (one account per gym) (GATE) — Notification record and shared storage helper, encrypted per-gym credentials, signed mocked webhooks (x-chapa-signature HMAC-SHA256, constant-time validation), member-only online checkout, Chapa payment verification, and atomic subscription extension (`sprint-11-done`).
- Sprint 12: Manual cash payment, payment history, and registration-to-payment flow (STRICT) — atomic cash payment recording and confirmation in single DB transaction, sequential immutable digital receipts (`REC-000001`, `REC-000002`) with PostgreSQL triggers (preventing UPDATE and DELETE), double-submit guard via client idempotency keys created on modal open and scoped per gym, plan price immutability, registration-to-payment staff flow (Owner, Manager, Reception), Super Admin denied on member payments/receipts/ledger, receipt notes validation (max 1000) and escaping, gym payment audit history with confirmed revenue total (Owner, Manager), and member self-service payment history (tag `sprint-12-done`).
- Sprint 12b: Bank transfer payments with reconciliation and reversal (STRICT) — atomic bank-transfer payment recording and confirmation in single DB transaction, sequential immutable digital receipts, client idempotency keys, case-insensitive bank reference uniqueness per gym FOREVER (enforced at DB level with constraint and trigger-protected reversals), unreconciled bank transfer listing and single/bulk statement reconciliation (Owner only), daily 7-day unreconciled flagging management command (flagged once, single summary notification to Owner, audit log naming confirming staff), Owner-only reversal restoring exact prior subscription state (pending with no active period for first purchase, previous end date and status for renewal) and refused after subsequent payment or freeze, member self-service history with reference and reversal status, Super Admin strictly denied on all endpoints (tag `sprint-12b-done`).

- Sprint 13: Freeze workflow (Growth/Pro gated, tracked against freeze days allowed) — Server-enforced gym freeze entitlement (`GymConfig.freeze_days_allowed` from DB; 0 days blocked on server), concurrency-protected allowance locking with `select_for_update` preventing allowance overruns across concurrent requests, single subscription extension on approval (approving twice never extends twice), member status derived strictly via shared `update_member_status()`, frozen members rejected at check-in (both manual override and QR token issuance refused with distinguishable `frozen` reason), 5-minute cron unfreeze management command (`process_unfreezes`) returning completed freezes to active status via shared function, rejection workflow saving required reason and keeping pass active, RBAC tenant isolation (Member requests and views own, Owner and Manager approve/reject, Super Admin and other gyms denied 403), audit logging, and in-app notifications (tag `sprint-13-done`).
- Followup fixes (Increment 2): Per-gym row-locked receipt counter (`GymReceiptCounter` locked via `select_for_update`) ensuring sequential gapless receipts under concurrency (`REC-000001`, `REC-000002`), and future start date freeze check-in verification with single end date extension (tag `fix-increment-2-followup-done`).
- Sprint 9b: Email safety (Brevo bounce protection & delivery safeguard) — Brevo webhook suppression recording (`hardBounce`, `blocked`, `spam`, `invalid`), suppression check prior to send, strict mode gate for reserved test domains and NXDOMAINs, disposable domain block on public registration with lenient front-desk entry, rate caps (100/hr per gym, 500/hr platform), confirmation of owner email on gym creation, 3-resend daily cap per recipient, tenant-isolated invitation delivery status, and unverified member cleanup command (tag `sprint-9b-done`).
- Sprint 14: Scheduled jobs (automated daily maintenance tasks) — Idempotent nightly sweep command (`daily_membership_sweep`), expiring past subscriptions strictly via shared `update_member_status()`, sending renewal reminders via `send_fitgate_email` based on gym reminder settings, tenant-isolated reminders with suspended and past-grace gyms sending nothing, unfreezing completed freezes via `process_unfreezes`, and flagging unresolved payments and unreconciled bank transfers (tag `sprint-14-done`).
- Sprint 15: Notification center UI (in-app screens) — Accessible header notification bell with live unread count badge, unread notices prioritized first, mark as read and mark all read endpoints, tenant isolation and platform alert isolation for Super Admin (tag `sprint-15-done`).
- Increment 2 Closeout: Database-backed email hourly rate caps without Redis dependency (`EmailRateCapCounter` with row-level locking), unverified member 7-day accounts marked `EXPIRED` (reactivated upon re-registration), Brevo documentation and silent invalid-secret rejection, consolidated Scheduled Cron Jobs summary table, and local Chapa testing support via ngrok (`DEV_TUNNEL_HOST` restricted exclusively to payment webhook endpoint with signature verification) (tag `fix-increment-2-closeout-done`).
- Increment 2 Complete: Sprints 10, 11, 12, 12b, 13, 9b, 14, 15, follow-up fixes, and closeout items all completed, verified, and documented with end-to-end testing script (`docs/INCREMENT_2_TEST.md`).
- Fix: Increment 2 user testing fixes (21 owner-reported bug fixes and feature additions across payments, memberships, freeze settings, and member profile lockdown) (tag `fix-increment-2-user-testing-done`).
- Fix: Increment 2 post-testing fixes round 3 (Chapa payload limits & test connection, receipt PDF dynamic import & single-page print, public gym entry page, Pro tier hidden, demo success screen, real role routing and navigation) (tag `fix-increment-2-fixes-3-done`).
- Fix: Member plan selection and reachable checkout on /membership (Home pending banner, public active plans listing without staff endpoints, verified/unverified/failure states, and status-based messaging) (tag `fix-member-plan-section-done`).
- Fix: Membership route collision in DashboardScreen where staff /members matched /membership leading to permission denied error (tag `fix-membership-route-collision-done`).
- Fix: Chapa checkout initialization character sanitization (customization description and title removing forbidden colons and special characters) (tag `fix-chapa-customization-desc-done`).
- Fix: Chapa return URL construction with port and scheme, dedicated member payment complete return page with 3s polling, and own-payment status endpoint with RBAC enforcement (tag `fix-chapa-return-flow-done`).
- Sprint 16: Trainer profile and capacity — `Trainer` model with 1:1 user link, default 20 capacity (range 1-200), derived active client count from `TrainerAssignment` rows, server-side `has_trainer_module` gating, automatic profile creation signal & data migration backfill, Owner/Manager capacity editing with under-capacity warnings and audit logging, Trainer self-profile endpoint, and Owner/Manager "Trainers" management page and navigation (tag `sprint-16-done`).
- Fix: Gym configuration settings and early freeze termination — Super Admin Configure Gym screen inputs for freeze cap (freeze_days_cap, 0-365, default 30), payment grace days (default 7), and subscription reminder days; Owner Gym Settings screen freeze days allowed up to cap and member reminder days (Starter tier blocked); member freeze request reflecting real gym allowance and remaining days; staff early unfreeze (Owner, Manager, Reception) with proportional subscription date adjustment, unused allowance return, immediate reactivation, future freeze cancellation, row-level locking, and full audit logging (branch fix/gym-config-and-early-freeze).
- Sprint 17: Trainer assignment (GATE) — automatic assignment (load-balance + least-recently-assigned tie-break, capacity limits, all-full notification), wired into subscription activation across all payment paths (online, cash, bank transfer, renewal) without blocking payment transactions, database-level conditional unique constraint preventing duplicate open assignments per member, candidate trainer row-locking (`select_for_update`) preventing concurrency overruns, manual reassignment with explicit over-capacity confirmation and audit logging, trainer deactivation client reassignment guard, RBAC tenant isolation (Trainer sees own clients, Member sees assigned trainer name, Owner/Manager see all, Reception sees assigned trainer read-only, Super Admin denied), and screens (Owner/Manager "Assignments" and unassigned members views, Trainer "My clients" view, Member "My trainer" card on Home and My membership), scoped client measurements, trainer photo upload, and measurement corrections (tag `sprint-17-done`).
- Sprint 20: FitnessProfile intake — entered exclusively by assigned trainer on client page, Owner/Manager view/edit, member read-only on dashboard, shared form validation across frontend and backend, automatic biometrics prefill from latest BodyMetrics, 403 server-enforced RBAC for unrelated trainers, Reception, Super Admin, and cross-tenants, and audit logging (`fitness_profile_saved`) (tag `sprint-20-done`).
- Sprint 21: Rules engine — phase derivation from elapsed active subscription proportion (foundation 0-33%, build 34-66%, peak 67-100%), pure Python rules engine with Strategy pattern for swappable intensity logic (`LinearPeriodizationStrategy` and `AdaptiveRecoveryStrategy` producing different outputs from identical input), equipment and injury limitation filtering (lower back, knees, shoulder impingement, dumbbell-only access), out-of-service / maintenance exclusions, gatekeeper eligibility checks, and zero-PII sanitization for prompt payload (tag `sprint-21-done`).
- Sprint 22: LiteLLM integration layer & plan generation flow (STRICT) — Mock AI provider, ordered model fallback chain via LiteLLM/OpenRouter with optional Google AI Studio (Gemini Flash), structured JSON workout schema with authentic Ethiopian nutrition guidance (shimbra chickpeas, fasting compliance, no numeric calorie precision), safety constraints with shoulder limitation exclusions (overhead pressing, lateral/front raises), date-of-birth validation, weekly 3-draft lifecycle with third-draft edit-and-approve requirement, gym-wide 20/hr rate limit with owner failure notification, and crash-resilient review UI (tag `sprint-22-done`).
- Sprint 23 & 24 (Trimmed): Trainer plan review, approval notification, and client overview tracking — Trainer plan review with draft status badges and AI source attribution line, plan editing (workout sessions, nutrition notes, weekly focus), plan rejection with mandatory checklist reasons and third-draft auto-lock requiring manual trainer edit, atomic plan approval with single in-app notification delivered exclusively to the member ("Your training plan for the week of <date> is ready."), Member Dashboard "Waiting for your trainer" state for active trainer-plan clients prior to plan approval (drafts strictly hidden across all member endpoints), and Trainer Overview "Clients with no approved plan this week" tracking card with count, client avatars, status tags ("No draft yet" vs "Draft waiting for your review"), and direct one-click navigation to the client's plan review screen (tag `sprint-23-24-done`).
- Sprint 12c: Plan upgrade with credit (STRICT) — Prorated server-authoritative credit calculation (remaining days / total days, rounded down to 2 decimals, capped at new plan price), upgrade restricted to higher-tier plans with friendly downgrade refusal message ("This plan costs less than your current one. It can start when your current plan ends on <date>."), ineligible states refused (frozen, pending freeze, suspended, pending), cash refund refusal (net <= 0), atomic single-transaction execution marking old subscription as superseded and creating new subscription starting today, sequential immutable digital receipts showing gross, credit, and net received, tenant isolation, reversal protection against bank transfer reversals, in-flight situation change flagged for owner resolution without losing money, online Chapa checkout charging exact net balance with amount-mismatch protection, check-in and attendance ignoring superseded subscriptions, queued future subscription preservation, and staff/member dashboard upgrade cards (tag `sprint-12c-done`).
- Fix: AI plan generation reliability, unified single shared choice lists, and lightweight failure accounting — Standardized client-server choice lists for weekly focus, health limitations, equipment access, dietary notes, and plan rejection reasons; lenient JSON parsing with strict safety enforcement; ordered AI model fallback chain with rate-limit retry; and lightweight atomic failure counters with 30-day auto-pruning (branch `fix/ai-reliability-and-focus-codes`, tag `fix-ai-reliability-done`).
- Fix: AI plan generation first-try failure resolution (Gemini Flash Lite priority), clean 503 error handling on rejection regeneration failures with draft status reversion, and multi-focus distribution support (branch `fix/rejection-error-and-multi-focus`, tag `fix-rejection-and-multi-focus-done`).
- Increment 4 Complete: Sprints 20, 21, 22, 23, and 24 completed, verified, merged to `develop`, and documented with end-to-end testing script (`docs/INCREMENT_4_TEST.md`).
- Sprint 25: Equipment management, issue reporting, maintenance logs, and rules engine integration (tag `sprint-25-done`).
- Sprint 27: Operational dashboard and revenue analytics for Owner and Manager, tier-gated revenue by plan, and sub-3s query performance (tag `sprint-27-done`).
- fix/plan-entitlements-and-member-plan-card: Upgrade entitlement matching (trainer-inclusive guard), renewal warning, and enhanced member subscription cards (tag `fix-plan-entitlements-done`).
- fix/equipment-registry-rules: Completeness setting, 3 AI plan modes, purchase price tracking, and member privacy (tag `fix-equipment-registry-done`).
- Sprint 28: Gym notice board and Telegram channel bridge (tag `sprint-28-done`).
- Sprint 29: CSV data export (members, payments, attendance) with Excel UTF-8 BOM, formula sanitization, date range cap, and audit logging (tag `sprint-29-done`).
- Sprint 29a: Expenses and financial reporting with immutable ledger, void audit trails, equipment price integration checkbox, net income calculation, and attendance summaries (tag `sprint-29a-done`).
- Telegram channel uniqueness across gyms and single platform bot architecture.
- Sprint 26: Lean Group Classes (ClassSession, ClassBooking, capacity locking with select_for_update, member 2-hour cancellation window, separate attendance without daily check-in rows, Growth/Pro tier gating via has_group_classes) (tag sprint-26-done).
- Increment 5 Complete: Sprints 25, 27, fix/plan-entitlements, fix/equipment-registry, 28, 29, 29a, and 26 completed, verified, merged to develop, and documented with end-to-end testing script (docs/INCREMENT_5_TEST.md).

- Fix: Owner switch for online (Chapa) payments (separate from keys, verified-first guard, all new checkout routes refused when off with front desk notice, in-flight payments complete, public payment status reports availability, role and tenant isolation) (tag fix-online-payments-switch-done).

- Sprint 12d: Bank receipt verification (merged to `develop`, tag `sprint-12d-done`).

## Order of Work (Increment 7)

Sprint 38 is NOT to be started at all. The order is:

1. Fix 1: `fix/reminder-days-form` (two-number inputs for reminder days on Owner and Super Admin screens)
2. Fix 2: `fix/autossl-trigger` (cPanel AutoSSL trigger and `check_pending_tls` management command)
3. Sprint 35: `feature/sprint-35-super-admin-dashboard` (Super Admin dashboard, notices, gym termination)
4. Sprint 36: `feature/sprint-36-flag-enforcement` (contract test, tier-gate regression, notices/expenses realignment, capabilities single source of truth, and frontend render gating)
5. Sprint 37a: Demo gym (archive-and-recreate, rich seed data)
6. Sprint 37: Offline-first PWA (service worker caching boundaries, check-in queue, 320px responsive)
7. Full pass of every `docs/INCREMENT_*_TEST.md`
8. Staging refresh by owner
9. Sprint 38 (cPanel production hardening, only when explicitly authorized)

- Sprint 35: Super Admin platform dashboard (role enable/disable per gym, tenant list with lapse flags, renewal endpoint/modal, suspension endpoint/modal, gym termination/reinstatement, reminder days inputs, platform notices, platform metrics) completed (tag `sprint-35-done`).
- Sprint 36: Tier feature-flag enforcement (contract test, tier-gate regression, notices/expenses realignment, capabilities single source of truth, and frontend render gating) completed (tag `sprint-36-done`).
- Sprint 37a: Demo gym environment (`feature/sprint-37a-demo-gym`) — Deterministic, realistic demo showcase on `demo` subdomain with archive-and-recreate reset mechanism (renaming previous demo gym to `demo-archive-N`, `.archived.N` email suffix, `terminated` status, carried-over `tls_confirmed_at`), `ALLOW_DEMO_SEED=True` execution guard, zero live external calls, comprehensive Growth tier seed data (90 members across active, frozen, expired, pending, expiring soon, queued, and upgraded states; equipment with prices and total investment; expenses with voided audit entry; group classes with bookings and attendances; bank receipts with pending review; training plans with approved AI workouts; pre-created role accounts at `@demo.local` with `DEMO_PASSWORD`), centralized platform revenue/count exclusion for demo gyms, and expandable click-to-fill Demo credentials login helper card on Login screen.

## Current

- `feature/dashboard-redesign-and-settings-nav`: Redesigned dashboard layout with light/dark mode toggle, preserved dynamic per-gym preferred accent color logic, collapsible dropdown sidebar groups (including split Settings sub-sections: Branding & Color, Landing Page, Operations & Alerts, Payments & Banks, Gym Details & Plan), visual Tier/Plan Revenue donut chart, 6-month revenue & 7-day check-in trend area chart, and real recent payments table.

- `fix/platform-communications`: Dedicated PlatformNotice model with targeting and withdrawal, two-way support inbox for Owner/Manager to Super Admin, central gym subscription payment revenue separation in Payment default manager, Owner "Your FitGate subscription" card, and Super Admin gym list filters with counts.

## Open manual steps

- Sprint 4: cPanel UAPI token & subdomain provisioning (to be verified at staging)
- Sprints 4, 6, 7: Production SMTP mailbox via Brevo (to be verified at staging)
- Sprint 9b: Brevo transactional webhook URL configuration and weekly unverified member cleanup cron (to be verified at staging)
- Sprints 4b, 7: File storage layer (skipped: local filesystem storage in /home/<user>/fitgate_media/ behind protected Django views)
- Sprint 8: QR asymmetric signing key pair (to be verified at staging)
- Sprint 8b/8c: Camera scanning on physical devices (to be verified at staging)
- Sprint 4d: Apex platform address wiring (to be verified at staging)
- Sprint 11: Chapa test keys & online payments (skipped for Increment 2 per preflight answer; mocked webhooks in use; marked not verified against real service; TENANT_CREDENTIALS_KEY generated via manage.py generate_tenant_credentials_key)
- Sprint 11: Abandoned online payments sweep cron job (to be verified at staging; cPanel cron running every 5 minutes calling manage.py sweep_unfinished_payments)

## Deviations

- (a) Stand-in `AuditLog` model in `apps.accounts` extended in Sprint 9 (migration 0006) with PostgreSQL immutability triggers (preventing UPDATE, DELETE, TRUNCATE), PROTECT on actor, compound indexing, secret redaction, and wired across Sprints 1–8 write operations. Sprint 9a added read-only paginated endpoints (/api/gym/audit-logs/ and /api/platform/audit-logs/) and dashboard audit viewer.
- (b) Stand-in `MemberSubscription` model in `apps.memberships` (migration 0002) introduced in Sprint 8 to track active/expired/frozen/suspended subscription states during check-in — to be extended/confirmed in Sprint 9 / Sprint 10, never recreated.
- (c) 30-day fallback period in `Member.get_subscription_period()` when no subscription exists — to be extended/confirmed in Sprint 10.
- (d) Owner and Manager may also use manual check-in override (SPEC §2 names Reception); accepted by owner.
- (e) Working rules updated: plain-language non-developer acceptance criteria in SPRINTS.md, plain-language sprint reports without diffs or code, new tests written only for security/money/tenancy or silently breakable logic, and clear bug-fix diagnoses.
- (f) Body measurements recorded by Trainers only; registration captures none. A gym with no trainer cannot record measurements, so BMI, body fat and AI plans show 'not measured yet'. Owner decided: no fallback for now.

From Sprint 10, check-in directly reads MemberSubscription and verifies valid plan, date ranges, and status (pending members refused with plain reason).

## Docs Note — Sprint 4 Strict Security & Path Coverage Report (for review at Sprint 5 Gate)

- **Sprint 4 Data Entities & Primary Write Paths:**
  - `GymTenant`, `GymConfig`, `User` (Owner), `Payment` (`payer_type='gym_subscription'`).
  - Primary path: `POST /api/platform/gyms/` executed via atomic `create_gym(...)` service.
  - Secondary paths: `POST /api/platform/gyms/<gym_id>/confirm-tls/` (TLS confirmation and 1-year subscription activation), `POST /api/auth/set-password/` (Owner invite token redemption).
- **Other Paths Reaching the Same Data:**
  - **Bulk operations:** No bulk create/update endpoints exist for gyms, configs, or owner provisioning. Database constraints (`GymTenant.subdomain` unique, `GymConfig.gym_id` 1:1 PK/FK) enforce integrity at the schema layer.
  - **Generators / Seeders:** No automated demo/test gym generators run outside test suites.
  - **Django Admin:** Restricted to platform superusers (`is_staff` / `is_superuser`); not accessible by tenant users or API tokens.
  - **Serializers:** `CreateGymRequestSerializer` strictly validates RFC 1123 DNS labels, reserved names (`admin`, `api`, `apex`, etc.), payment method (`bank_transfer` required, `chapa` rejected), and owner fields.
  - **Management commands:** `create_super_admin` creates platform superuser only; does not provision gyms or bypass tenant logic.
  - **Unscoped managers:** `User.all_objects` is used exclusively for platform user queries (email uniqueness, cross-tenant resolution). `GymTenant.objects` is inherently platform-level.
- **Tenant Isolation & Permission Tests:**
  - `IsSuperAdmin` and `RequirePasswordChanged` enforced on all `/api/platform/gyms/*` endpoints. Tested: Owner, Manager, Trainer, Reception, Member receive 403; unauthenticated receives 401.
  - Certificate safeguard: `TenantSubdomainMiddleware` checks `tls_confirmed_at`; unconfirmed subdomains return HTTP 503 `still_securing` for all `/api/` paths except `api/health/` and `api/public/gym-entry/` (tested).
  - Transaction atomicity: Provisioning failure with cPanel UAPI triggers complete database rollback of GymTenant, GymConfig, Payment, and User records (tested).

## Fix / Increment 5: Equipment Registry Rules & Pricing (November 2, 2026)

- **Branch:** `fix/equipment-registry-rules`
- **Scope:**
  - Owner setting `is_equipment_list_complete` (default false) in Gym Settings.
  - Three plan generation equipment modes (profile only, unusable removed, complete list intersection) with bodyweight allowed.
  - Training plan review screen indicates equipment source.
  - Equipment registry screen displays `Categories registered: x of y`.
  - Unit purchase price field with `Total investment` summary restricted to Owner/Manager, price audit logging.
  - Member equipment card privacy (no serial, notes, or prices; unavailable filtered when setting off).
- **Status:** In progress.

## Roadmap & Deferred Work

- **Increment 6 (Multi-branch management, Sprints 30–34):** Deferred to a future version (November 5, 2026). The single-gym core platform expanded in scope (classes, role enablement, receipt reviews, equipment investment, expenses, notices, CSV exports, demo gym archive-and-recreate, offline PWA) to the point where multi-branch scoping would bloat the surface; Pro tier remains unselectable and hidden.

## Fix: Platform Notice Overview Dismissal, Support Request Interoperability & Demo Login Credentials (November 7, 2026)

- **Scope:**
  - Owner Overview: "Messages from FitGate" card automatically dismissed once "View all messages" is clicked or when viewing the "FitGate messages" screen; persists via local storage until new notices arrive.
  - Support requests: Backend and frontend support request creation and reply payloads accept both `category`/`request_type` and `message`/`body` interchangeably; validation errors clearly displayed.
  - Demo gym credentials: Quick-fill demo credentials panel automatically available on the login screen for demo gyms.

## Fix: Gym Details, Public Contact Phone, Support Replies, and Front-Desk Contact Line (November 5, 2026)

- **Branch:** `fix/gym-details-and-support-replies`
- **Scope:**
  - Support replies thread fix: `SupportMessageSerializer` returns full text (`message`/`body`), sender role, sender name, `sender_type` (`platform` vs `gym`), and `sender_label` ("FitGate support" for Super Admin; staff name and role for gym staff) oldest first.
  - Support reply bell notifications: display request subject and 80-character snippet of the reply body.
  - Public contact phone: `GymTenant.public_contact_phone` separate from private `contact_phone`; required on Create Gym form; data migration copies existing phones.
  - Address validation: 3 to 200 characters, trimmed, labeled "Address (shown to members)".
  - Edit gym details: Gym Owner edits public phone and address in Gym Settings (Owner only; others refused 403). Super Admin edits name, address, public phone, and contact person details on Gym Management (subdomain and Owner email immutable). All edits audit-logged.
  - Contact line helper: single helper formatting `(Phone: ... · Address: ...)` omitting empty elements and placeholders, attached to gym entry page and front-desk member notices.
