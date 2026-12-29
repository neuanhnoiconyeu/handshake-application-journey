# Phase status

## P0 — COMPLETE

The owner approved the MVP and UX direction and authorized P1. All 15 pages of the local PRD and Technical Development Plan were reviewed, including the five written screenshot observations. The baseline was `main` at `d82f1db` with only `README.md` tracked.

| Criterion | Status | Evidence |
|---|---|---|
| PRD, technical plan and five documented screenshot observations reviewed | PASS | [Product discovery](product-discovery.md) records S1–S5 and the limits of written capture descriptions. |
| Existing Handshake functionality and novelty investigated | PASS | Discovery compares all seven proposed capabilities with public sources. |
| Unverified behavior acknowledged | PASS | The owner confirmed that the absence of comprehensive recruitment-stage notifications across Handshake remains unverified. |
| Confirmed pain points and evidence standard | PASS | The owner confirmed repeated status checking and insufficient visibility into detailed recruitment progress. This replaces the plan’s original three-firsthand-pain-point criterion with two confirmed points and explicit evidence labels for additional candidates. |
| Scope, non-goals, stories and demonstration approved | PASS | [MVP scope](mvp-scope.md) traces FR-01 through FR-08 and retains the assessment-first demo. |
| Initial UX direction approved | PASS | [UX direction](ux-direction.md) covers hierarchy, states, responsive layout and accessibility. |
| Four deliverables reviewed and P0 remained documentation-only | PASS | P0 ended before scaffolding. The owner authorized P1 separately. |

## P1 — COMPLETE and owner-approved

The foundation follows the PRD’s static architecture. TypeScript domain models and Zod snapshot schemas share the same shape. The event list is the source for current stage and stage update time, with Saved derived from the same stage. A pure reducer commits updates, actions and notices in a single state change. React Context wraps the reducer, and localStorage stores a versioned snapshot. A fixed clock makes the demo repeatable.

The P1 entry point displayed the identity and disclosure. CI was configured for verification without deployment. Owner-approved checkpoint `68455d0` authorized P2.

### Acceptance and verification

Verified locally on Windows with Node 26.15.1 and npm 11.21.3. CI targets Node 24 on Linux.

| Check | Status | Actual result |
|---|---|---|
| Repository foundation and static entry | PASS | React, TypeScript, Vite and CSS Modules ready. The local Vite dev server started. |
| Typed contracts, transition policy, fixtures and reducer | PASS | All ten transition rows checked. Eight PRD fixtures have independent histories. Tests verify duplicate scenario replay, recorded provenance, and action completion without a stage change. |
| Versioned persistence | PASS | Tests cover reload data, reset key isolation, schema/corruption fallback, broken references, duplicate IDs and inaccessible storage. |
| `npm ci` | PASS | Installed 246 packages. npm reported zero vulnerabilities and an advisory about an unapproved esbuild postinstall script. The installed build tooling ran successfully. |
| `npm run lint` and `npm run format:check` | PASS | ESLint and Prettier exited successfully. |
| `npm run typecheck` | PASS | TypeScript exited successfully. |
| `npm test` | PASS | 24 tests passed in 3 files. |
| `npm run build` | PASS | Vite emitted `dist/` with relative asset URLs. Rollup removed two unrecognized annotation comments from the Zod dependency. |
| `npm run test:e2e` | PASS | One Chromium test passed against the built Vite preview. It verified the disclosure, no page errors, and same-origin requests only. |
| GitHub Actions configuration | PASS | Workflow includes install, lint, formatting, types, tests, build and Chromium smoke. Hosted execution is pending until an authorized push. |

The PRD’s domain branch-coverage target belongs to the later quality gate. This phase did not measure coverage. Reminder types and storage are defined for later use. The assessment journey has domain tests, while its visual end-to-end test depends on future feature screens.

## P2 — Implementation complete, layout approved

The tracker uses the P1 store, immutable snapshot data, and the existing event and action-needed selectors. The view derives totals and keeps filters, search and sort in React view state. The shell provides active Tracker navigation, disabled Jobs and Notifications entries and a disclosure that remains visible while scrolling. The tablet puts location beneath the company name. Below 768 CSS px, the same records reflow as cards.

The `ui-ux-pro-max` searches informed the flat layout and table reflow. `design-system` guided semantic color, spacing, typography, borders, corners, status, and focus tokens. `ui-styling` guided mobile controls, native inputs and width-specific layout in CSS Modules. The stage dropdown keeps the approved filter groups available at every width and uses less space than a tab strip.

| P2 check | Status | Actual evidence |
|---|---|---|
| P1 architecture and tests preserved | PASS | Domain, store, fixtures, storage and existing tests are unchanged. |
| Tracker data, counts and list controls | PASS | Eight fictional records, 7 applied, 5 active, 3 action needed. Search, stage and action filters, sorting, clearing and empty recovery tested. |
| Responsive visual verification | PASS | Inspected Chromium screenshots at 1440, 768 and 390 CSS px. All eight records render with no horizontal overflow. Browser checks also cover 320 px and a manual text-spacing override check at that width. |
| Accessibility and privacy | PASS | Browser checks covered keyboard focus and recovery, label and status visibility, same-origin requests, and contrast for status and deadline text, control border and focus indicator. Screen-reader testing remains a later quality check. |
| Lint, format, types, unit, browser and build | PASS | 32 Vitest tests in four files and seven Chromium tests. Vite emitted the production build. Existing Zod annotation warnings did not prevent the build. |
| P2 scope boundary | PASS | The tracker presents application data. Row activation, detail and timeline implementation are scheduled for P3. Notifications remain disabled until P4. |
| Owner reviews tracker layout | PASS | The owner approved the layout and visual direction and requested interaction polish in P2.1. |

Verified development preview is [localhost on port 5173](http://localhost:5173/). See the full-page captures for [1440 px](evidence/tracker-1440.png), [768 px](evidence/tracker-768.png) and [390 px](evidence/tracker-390.png). Deadline examples in the captures use US Eastern time. The running app uses the browser’s local time zone.

**P3 plan after approval.** Use the existing application ID to open details from a named row action. Preserve tracker filters, scroll and focus. Reuse the event and action state to show provenance, milestone and round history, and transaction feedback. Test keyboard dismissal and focus restoration, valid and rejected stage changes, and action completion with stage preserved. Stop before P4 notifications.

## P2.1 — Motion and interaction polish

The owner approved the P2 layout and visual direction at `f4d9ead` and requested a motion pass. The tracker keeps its existing layout, fixtures and domain behavior. Chromium baseline inspection showed immediate color changes, no distinct held feedback on the action filter, and no feedback on row hover or result changes.

CSS Modules use 120 ms for press, row hover and result-count feedback, 180 ms for control and navigation transitions and picker affordances, and 250 ms for the empty-state icon. Keyboard focus and result updates are immediate. Pointer hover is limited to hover-capable fine pointers. Reduced motion sets the durations to zero and removes scale and chevron rotation. The platform controls the animation of the native picker itself. No animation dependency was added.

Verified at [localhost port 5173](http://localhost:5173/) in Chromium at 1440, 768 and 390 CSS px. Lint, formatting, typecheck and production build passed. All 32 Vitest tests and 10 Playwright tests passed, including three new interaction and reduced-motion checks.

## P3 — Application detail and lifecycle

The owner approved P2 and P2.1 at `97f4860`. The tracker now opens a native modal using the application ID and the invoking control. The drawer reads the current stage, provenance, history and tasks from the same snapshot as the tracker. It records only actual stage events, including repeated interview rounds and distinct closed outcomes. Action completion and structured self-reports use the existing reducer and versioned storage. Exact duplicate reports are rejected alongside invalid, stale and terminal updates.

Native modal behavior makes the underlying tracker inert. The drawer focuses its heading, supports keyboard-only use, restores focus on close and uses a stable tracker heading as the fallback when a filter removes the original trigger. The existing 250 ms and 180 ms tokens drive the slide and backdrop, with motion disabled on request. The UTC report input avoids ambiguity against the fixed demo clock. Displayed dates use the browser’s local time zone.

Inspected Chromium at 1440, 768 and 390 CSS px. Evidence includes the tracker and [assessment drawer](evidence/p3-assessment.png), [interview rounds](evidence/p3-interview.png), [tablet offer](evidence/p3-offer.png), [closed outcome](evidence/p3-closed.png) and [mobile drawer](evidence/p3-mobile.png). Local preview is [localhost port 5173](http://localhost:5173/).

**Verification PASS.** Lint, formatting, typecheck and production build passed. All 33 Vitest tests and 14 Chromium tests passed. The build retains the existing non-fatal Zod annotation warnings. Screen-reader and cross-browser verification remain open.

**P4 integration after approval.** Reuse the application-ID entry point from the Notifications list, retain the invoking element for focus restoration, and mark only the selected notice read after resolving its application. Exercise missing IDs, unread counts and the deterministic mock employer update through the existing reducer.

### P3 motion follow-up

The motion reference informed a normalized, sampled critically damped response for drawer travel, backdrop opacity and control transforms. The browser interpolates those values over the approved durations and reverses interrupted transitions from their current values. The dialog opens and closes through native semantics independently of animation completion. Reduced-motion behavior remains immediate. Browsers without CSS `linear()` easing use the existing cubic Bézier curve.

### P3.2 drawer redesign

The owner requested a visual revision of the P3 drawer. The new view uses a sticky identity header, compact action card, responsive milestone path, activity feed and a collapsed-by-default reporting form. The existing reducer, persistence, modal dismissal and focus restoration remain in place. Initial focus now goes to the named Close icon.

| Scenario | Viewport | Before | After |
|---|---:|---|---|
| Assessment | 1440 × 900 | [Before](evidence/p3-2/before-assessment.png) | [After](evidence/p3-2/after-assessment.png) |
| Interview | 1440 × 900 | [Before](evidence/p3-2/before-interview.png) | [After](evidence/p3-2/after-interview.png) |
| Offer | 768 × 900 | [Before](evidence/p3-2/before-offer.png) | [After](evidence/p3-2/after-offer.png) |
| Rejected | 390 × 844 | [Before](evidence/p3-2/before-rejected.png) | [After](evidence/p3-2/after-rejected.png) |

[Mobile assessment](evidence/p3-2/after-mobile-action.png) also shows the vertical milestones and action card. The local preview remains [localhost port 5173](http://localhost:5173/).

**Verification PASS.** Lint, formatting, typecheck and the production build passed. All 33 Vitest and 16 Chromium tests passed, including the reporting disclosure, draft retention, focus trap and rapid drawer reversal. The collapsed comparison views fit their tested viewports without horizontal overflow. The expanded form remained scrollable at 320 px portrait and 844 × 390 landscape. Screen-reader and cross-browser checks remain open.

The owner approved P3.2 at `6ca0e81`, which authorized P4.

## P4 — Notifications and follow-up

Northstar's existing deterministic assessment event now runs from the prototype controls. The reducer commits the recruitment event, assessment task, deadline and notice together. Replaying the scenario leaves all four records intact. The inbox derives All, Applications and Unread views from the snapshot. Opening a notice validates its application ID, navigates to the existing tracker drawer and reads only the selected notice. Mark all changes only read timestamps. Direct links accept `#application/<id>` and show recoverable feedback for missing applications. Reading a notice and completing its task leave recruitment stage and history intact.

The follow-up form supports scheduling, editing, cancellation and completion. A single scheduled record per application becomes due or overdue in All as the demo date advances. It stays separate from the employer notice count. The local demo clock starts January 5, 2027, and only advances through Prototype controls. Dates entered for reminders are UTC calendar dates. State, clock, read timestamps and processed scenarios use the existing versioned localStorage adapter. Reset restores the initial seed and leaves unrelated keys intact.

The [UX direction](ux-direction.md) records the inbox layout and keyboard behavior. The [motion specification](motion-design-spec.md) records badge, notice entry, read-state and drawer choreography. The existing typography, CSS Modules, critically damped tokens and reduced-motion media query were reused. The motion reference and owner-provided PDF remain local and outside the checkpoint.

### Engineering gate

**PASS.** Baseline `6ca0e81` passed all 33 Vitest and 16 Chromium tests. The P4 build passed `npm ci`, lint, formatting, typecheck, 38 Vitest tests, 21 Chromium tests and production build. The prior non-fatal Zod annotation warnings remain. npm reported zero vulnerabilities and the existing esbuild postinstall advisory. Automated coverage includes atomic simulation and replay, read-state isolation, invalid links, reduced motion, reminder validation and reload/reset.

### Experience gate

**PENDING owner visual approval.** Inspected Chromium at 1440, 768, 390 and 320 CSS px. No horizontal overflow occurred in the examined inbox views. The main keyboard flow left focus on the simulation control when the notice arrived, moved focus to the drawer when opened, and returned focus to the tracker heading when opened from a notice. In the sampled mobile unread card, title contrast was 12.20:1 and unread label contrast was 6.03:1 against the card background. The measured mobile item was 173 CSS px tall. The sampled flow made same-origin requests only. The video recorded zero Chromium Long Tasks entries during one run. Frame rate was not measured.

| Evidence | Link |
|---|---|
| Inbox with unread badge and the newly received assessment | [Desktop](evidence/p4/desktop-notification.png) · [Tablet](evidence/p4/tablet-notification.png) · [Mobile](evidence/p4/mobile-notification.png) |
| Filters and caught-up state | [Applications filter](evidence/p4/application-category.png) · [Caught up](evidence/p4/caught-up.png) |
| Notice destination, deadline and completion | [Assessment drawer](evidence/p4/assessment-drawer.png) · [Completed assessment](evidence/p4/completed-assessment.png) |
| Local follow-up | [Reminder editor](evidence/p4/reminder-editor.png) · [Due reminder](evidence/p4/reminder-due.png) |
| Interaction recording | [P4 walkthrough](evidence/p4/p4-walkthrough.webm) |

Verified development preview is [localhost port 5173](http://localhost:5173/). The absence of comprehensive recruitment-stage notification coverage across Handshake remains unverified.

**P5 after approval.** Run screen-reader and cross-browser checks for inbox, focus restoration, drawer and reminders. Audit storage recovery and privacy, test the full keyboard and small-screen journeys, and measure rendering on representative hardware before making any smoothness claims. Keep P5 and release work behind their approval gates.

The owner requested P4.1 at the P4 visual review.

## P4.1 — Interaction and motion revision

The owner requested a motion revision at baseline `3893070`. The tracker, Notifications and the approved P3.2 drawer use one shared select for stage filtering, sort and stage reporting. The current application snapshot, recruitment transitions, fixtures and storage are preserved. Motion for React handles spring movement and layout. CSS supports immediate control feedback, native dialog translation and reversible disclosure transitions. The [motion specification](motion-design-spec.md#p41--shared-motion-and-dropdowns) records the interaction timings, production bundle comparison and Chromium frame samples.

### Engineering gate

**PASS.** Lint, formatting, typecheck and the production build passed. All 38 Vitest and 24 Chromium tests passed, including the prior 21 browser scenarios and three new checks for select keyboard behavior, rapid sorting and reduced-motion drawer placement and dismissal. Existing scenarios verify notification read-state isolation, drawer reversal and focus restoration, reminder editing, and task and history consistency. The build retains two non-fatal Zod annotation warnings.

### Experience gate

**PENDING owner visual approval.** Reviewed the tracker, inbox and drawer at 1440, 768, 390 and 320 CSS px in Chromium. Browser checks covered keyboard selection, focus, viewport-bound popups, drawer dismissal, touch emulation, rapid category changes and reduced motion. The checkpoint walkthrough measured a 16.7 ms median and p95 frame gap, with one 33.3 ms gap and no Long Tasks. The measured gzip JavaScript increased by 55.82 kB. Review on physical devices, in additional browsers and with screen readers remains open.

| Evidence | Link |
|---|---|
| Comparable interaction walkthroughs | [Before](evidence/p4-1/before-interactions.webm) · [After](evidence/p4-1/after-interactions.webm) |
| Tracker selects | [1440 px stage](evidence/p4-1/desktop-stage.png) · [768 px sort](evidence/p4-1/tablet-sort.png) |
| Drawer select and reflow | [390 px](evidence/p4-1/mobile-drawer.png) · [320 px](evidence/p4-1/reflow-drawer.png) |
| Inbox | [Selected category and unread notice](evidence/p4-1/inbox-filter.png) |

The owner approved P4 and P4.1 at `69c23aa` and authorized P5.

## P5 — Release candidate verified locally

P5 reviewed the 15-page local PRD, the approved design and motion documentation, and the source, tests and evidence at `69c23aa`. The release candidate fixes the Notifications label order, live reduced-motion changes, a short-viewport drawer focus obstruction, and focus after rejected or accepted terminal stage reports. The existing Zod dependency's Mini entry point reduced the production payload while retaining validation. The public documentation and ignore rules keep owner references local.

**Engineering PASS.** Lockfile install, lint, formatting, typecheck, production build, 47 Vitest tests and 36 Playwright executions passed. The browser matrix has 32 Chromium, two Firefox and two WebKit executions. Coverage was 91.60% for domain branches. Browser checks exercised corruption, reset and quota failure, and detected zero production console, request or asset failures in the critical journey. The local privacy review found no release blocker.

**Experience approved by the owner at `caee7c6`.** The candidate was checked at 1920, 1440, 1280, 1024, 768, 390 and 320 CSS px and at 200% and 400% Chromium zoom. The keyboard-only demonstration and axe scans passed. Manual screen-reader speech verification remains blocked in this session. Native Safari and physical devices remain open.

See the [release readiness report](release-readiness.md) for the exact matrix, defects, performance measurements, privacy audit, recommended P6 checks and evidence. The [local production preview](http://localhost:5173/) is ready for review.

## P6 — Production release verified

The owner approved the P5 candidate and authorized publication. Product code remains at the approved baseline. Local install, lint, formatting, typecheck, 47 Vitest tests, 36 Playwright tests, and production build passed. GitHub Actions verified and deployed the release. The assessment workflow, application deep link, reminder persistence, and reset passed anonymously in Chromium, Firefox, and Playwright WebKit. [First verified release](https://github.com/neuanhnoiconyeu/handshake-application-journey/commit/bb95d03299ed8ce03b9847e56402ee1263c4febf) · [Hosted verification and deployment](https://github.com/neuanhnoiconyeu/handshake-application-journey/actions/runs/52425218434)

The [public demo](https://neuanhnoiconyeu.github.io/handshake-application-journey/) exposes its [deployed source SHA](https://neuanhnoiconyeu.github.io/handshake-application-journey/release-commit.txt). See the [release report](release-readiness.md#p6-production-release) and [submission package](submission.md). Real screen-reader, native Safari, and physical-device checks remain documented. The owner handles the challenge submission.

## P6.2 — Visual refinement, owner-approved

Checkpoint `0994df1` moved the app to Inter, neutral surfaces, green-black controls and lime accents. The owner approved it and requested P6.3. It was released with P6.3.

## P6.3 — Presentation synchronization — COMPLETE

The banner, submission cover, README screenshots, motion GIF and walkthrough were recaptured from a production build of `0994df1` whose asset hashes match the approved build. New captures are in [evidence/p6-3](evidence/p6-3/); earlier evidence is unchanged. App source and tests are unchanged.

The owner approved the release. `102dcd1` passed hosted verification and deployment ([run](https://github.com/neuanhnoiconyeu/handshake-application-journey/actions/runs/52434003579)). On the public site, asset hashes matched the approved build, the release tests passed in Chromium, Firefox and Playwright WebKit, navigation checks passed at 1440, 768, 390 and 320 px, and retaken screenshots matched the committed ones pixel for pixel.
