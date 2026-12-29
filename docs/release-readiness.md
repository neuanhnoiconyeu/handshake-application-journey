# P5 release readiness

Application Journey is an unofficial student-side prototype. The owner approved P4 and P4.1 at `69c23aa`. P5 kept the tracker, inbox, drawer, fixtures, transition policy, localStorage contract and spring presets within the approved scope. The owner approved the P5 candidate at `caee7c6`. [Live prototype](https://neuanhnoiconyeu.github.io/handshake-application-journey/)

## Acceptance gates

| Gate | Status | Evidence |
|---|---|---|
| Engineering | PASS locally | Primary and alternate lifecycle paths, persistence and recovery, all automated checks, static build, three-engine release smoke checks and local privacy audit. |
| Experience | Owner approved at `caee7c6` | Responsive, keyboard, contrast, reduced-motion and motion-interruption checks passed for the sampled paths. Real screen-reader speech and physical-device behavior remain open. |
| Release | PASS | GitHub Pages is public. Hosted verification and deployment succeeded, and the assessment journey passed anonymously. The submission package is ready for the owner. |

## Scope and defect fixes

| MVP scope | Verification |
|---|---|
| Tracker, detail, timeline and history | All eight seeded applications, stage and Action needed filters, sort, empty recovery, dated events, skipped stages and repeated interview rounds. Unit tests exercise the full transition matrix. Browser scenarios exercise self-reported Interview, Withdrawn and Offer Declined, with closed, rejected and hired fixtures available. |
| Assessment simulation, notifications and task | The tracker moves Northstar from Under Review to Assessment. One event, task and notice are committed together. The notification opens the right application, marks only that notice read, and preserves the deadline. Task completion leaves the stage unchanged. Replaying the simulation preserves the same artifacts. |
| Follow-up, persistence and reset | Schedule and edit a UTC date, reload it, surface due and overdue reminders, complete or cancel the reminder, and reset only the prototype key. Reminders appear in the open prototype. |
| Provenance and prototype disclosure | Simulated employer updates, system events and self-reports remain labeled. The phrase “Prototype with made-up data” is visible in the shell and drawer. |

| Finding | P5 correction |
|---|---|
| The visible badge count preceded the Notifications text in DOM order, which triggered an axe label-in-name violation. | The readable name and count now follow the same source order, with the approved bell placement retained in CSS. |
| Motion continued when the OS preference changed after page load. | Motion components subscribe to the media query, including changes while the tab stays open. |
| At 320 × 256, a long role and company name could leave the drawer's focused reminder field behind the sticky header. | The header scrolls with the drawer below 30 rem of viewport height. The keyboard regression reaches the date field and submit control. |
| Submitting an invalid terminal report moved focus to a hidden heading. A successful terminal transition also removed the report controls. | Invalid reports leave focus at submission. Accepted terminal updates move focus to the visible history heading and retain feedback. Closed fixtures expose no empty reporting region. |
| Public documentation linked to the owner-only PRD. | Public documents refer to the reviewed local PRD. Git ignores the owner PDF and the original motion reference directory. |

## Verification matrix

Windows 11 x64, Node 26.15.1, npm 11.21.3, Playwright 1.66.1. Browser tests used the Vite production preview. Coverage used Vitest's V8 provider.

| Command | Result |
|---|---|
| `npm ci` | PASS. Lockfile install succeeded. npm reported the existing esbuild install-script advisory. |
| `npm run lint`, `npm run format:check`, `npm run typecheck` | PASS. |
| `npm test` | PASS. 47 tests in five files, including all 38 baseline tests. |
| `npm run test:coverage` | PASS. Domain branch coverage 91.60%, reducer 91.95%, transitions 90.90%. |
| `npm run build` | PASS. Relative assets built to `dist/`. Rollup removed two non-fatal Zod core annotation comments. |
| `npm run test:e2e` | PASS. 36 browser executions, including all 24 baseline Chromium tests. |

| Engine | Executions | Scope |
|---|---:|---|
| Chromium 161.0.8219.4 | 32 | Full regression, keyboard-only path, storage faults, focus and axe checks. |
| Firefox 162.0.1 | 2 | Assessment, deadline, completion, reminder, reload, replay, reset, keyboard dropdown and reduced-motion drawer. |
| Playwright WebKit 27.2 | 2 | Same release flows. Native Safari remains open. |

The production assessment journey collected requests, response failures, console errors and unhandled exceptions in all three engines. The run detected only same-origin traffic and zero browser or asset errors. A local static server also served the build at `/application-journey/` and verified asset resolution and a refreshed `#application/A1` at that prefix. Each engine supported the Popover API and CSS `linear()` easing. Forcing the fallback stylesheet verified the cubic Bézier path and dialog dismissal. Older engines without top-layer popovers remain unverified. [Playwright browser coverage](https://playwright.dev/docs/browsers).

### Storage and recovery

- Fresh state, multi-update reload, duplicate replay and reset passed in the browser. The quota test injected `QuotaExceededError`, verified the visible fallback notice and completed a task in memory. Reload recovered the last saved state. Reset and fault tests preserved an unrelated key.
- Storage tests covered invalid JSON, invalid shape, a complete unsupported-version snapshot, missing application or employer references, duplicate and empty IDs, wrong event ownership, and read/write/remove exceptions. The browser checked the recovery message, an empty tracker and reset after corrupted storage.
- Tests preserve event order and authority, independent read/task/reminder mutations, stale or unsupported updates, terminal results and completion without stage advancement.

## Experience and accessibility

Reviewed tracker, inbox, drawer, timelines, chips, next-action density, form labels and focus affordances at 1920, 1440, 1280, 1024, 768, 390 and 320 CSS px. The sampled layouts had zero horizontal overflow. The drawer remained scrollable at 844 × 390 and 320 × 256, including a long fictional title and employer. Chromium's browser-level 200% and 400% zoom produced 640 × 512 and 320 × 256 CSS viewports from a 1280 × 1024 viewport. The zoom check exercised the stage menu and keyboard access to the reminder. The approved component hierarchy, colors, spacing and typography remain in use.

The Chromium run used Tab, Shift+Tab, Enter, Escape and native date-field keystrokes for every app control through simulation, notification activation, task completion, reminder entry, replay and reset. Playwright performed the browser reload. Cross-engine smoke tests covered keyboard stage selection, Escape, focus restoration, disclosure fields, visible popup bounds and reduced-motion changes during a session. The browser also sampled the normal-motion filter indicator moving between categories and settling after rapid changes. Baseline tests verify stable tracker row identity, interrupted drawer movement, report draft retention and isolated mark-all updates.

Axe reported zero violations in the six automated states under the WCAG A/AA tags exercised in the test. The walkthroughs covered tracker, filter, inbox, drawer, reminder validation and reporting select. Exploratory scans flagged some contrast checks as incomplete during animated or overlaid states. Direct light-theme samples measured 7.14:1 for the selected option, 6.03:1 for the unread label, 7.59:1 for the assessment deadline, 7.17:1 for the reminder error and 6.16:1 for the stage focus outline against its adjacent white surface. The sampled combobox and option rows were 44 CSS px tall. ARIA snapshots and Chromium's accessibility tree confirmed table headings, the combobox value and selected option, the unread count and drawer heading structure. [Playwright accessibility testing](https://playwright.dev/docs/accessibility-testing) · [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow).

**Real screen reader — BLOCKED in this session.** Windows Narrator was present, but the session could not observe its speech. Owner verification remains open for tracker navigation, both selectors, recorded milestones, notice arrival and read state, reminder and report feedback, and focus restoration in a real screen reader. Physical touch and native Safari are separate manual checks.

## Performance and bundles

Run `npm run build`, start `npm run preview -- --host localhost --port 5173`, then run `node scripts/measure-demo.mjs`. The [measurement script](../scripts/measure-demo.mjs) starts five fresh 1440 × 900 headless Chromium contexts against the production preview on the local Windows machine, with no throttling and video disabled. It measures page load and paint, then samples frame gaps and completes rapid filter and sort, arrival, notice activation, action completion, reporting and reminder interactions.

| Run | Load event | First contentful paint | Frame gaps | p95 frame gap | Longest frame gap | Long Tasks | Max reported event duration |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | 59.6 ms | 164 ms | 120 | 16.7 ms | 16.8 ms | 0 | 56 ms |
| 2 | 41.8 ms | 116 ms | 116 | 16.8 ms | 16.8 ms | 0 | 40 ms |
| 3 | 42.5 ms | 120 ms | 114 | 16.8 ms | 16.8 ms | 0 | 40 ms |
| 4 | 42.6 ms | 120 ms | 114 | 16.7 ms | 16.8 ms | 0 | 40 ms |
| 5 | 40.6 ms | 112 ms | 116 | 16.8 ms | 16.8 ms | 0 | 40 ms |

Across 580 sampled gaps there were zero gaps above 25 ms. The sum of layout shifts without recent input was zero in these runs. Event Timing durations are coarse, and the short headless localhost runs have limited hardware and interaction coverage. P4.1's recorded development walkthrough had a 33.3 ms longest gap, and an earlier run logged a 92 ms Long Task. These conditions differ from P5's production samples. React rendering was inspected through stable row, notice and drawer identities and immediate state checks. Component-level React Profiler timings remain unmeasured.

| Output | Approved P4.1 | P5 candidate | Change |
|---|---:|---:|---:|
| JavaScript | 516.71 kB | 451.12 kB | −65.59 kB |
| JavaScript, gzip | 165.22 kB | 147.44 kB | −17.78 kB |
| CSS | 35.28 kB | 35.41 kB | +0.13 kB |
| CSS, gzip | 6.83 kB | 6.85 kB | +0.02 kB |

The bulk of the reduction came from importing `zod/mini` from the installed Zod package. A controlled pre/post build with the same preliminary P5 changes reduced gzip JavaScript from 165.28 kB to 147.47 kB. Zod still validates the same shape and dates. Motion already used selective `m` components and `LazyMotion` with `domMax`. The smaller `domAnimation` feature set lacks the layout animation used by the tracker and inbox. Async-loading `domMax` would defer those features on the first interaction. The candidate retains the preloaded Motion chunk at 158.53 kB (56.02 kB gzip). [Zod Mini](https://zod.dev/packages/mini) · [Motion bundle guidance](https://motion.dev/docs/react-reduce-bundle-size).

## Privacy review

The audit reviewed tracked source and evidence, the working tree, dependency manifests, the generated `dist/`, and the nine commits reachable from the approved baseline. A filename review and credential-pattern scan found zero matches requiring remediation. The author metadata used service or GitHub-provided no-reply addresses. The browser and output audits found fictional fixtures and local assets only. npm's registry audit reported zero advisories for the lockfile in this run.

The UI has structured stage, interview round and date inputs and a local search box. No user records or account data are copied into fixtures or sent by the prototype. Screenshots and recordings show the fictional app without browser chrome. The owner PRD and original motion-reference material are kept local and excluded by Git. Public docs no longer depend on the private PDF path.

## One-minute reviewer walkthrough

1. Find Northstar Labs at **Under Review** and scan the tracker’s **Action needed** count.
2. Open **Prototype controls** and choose **Simulate assessment update**. Northstar moves to **Assessment** and Notifications shows one unread update.
3. Open **Notifications → Applications** and select the assessment invitation. Review the recorded progress, source and deadline, then choose **Mark complete**. The stage stays at **Assessment**.
4. For a persistence check, set a **Follow-up reminder** for January 6 UTC, close and reload. Replay the simulation to see the existing update message, then choose **Reset demo**. The [18-second scripted walkthrough](evidence/p5/release-walkthrough.webm) includes this extended path.

The PRD's five-participant usability targets remain unmeasured. Broad Handshake notification coverage remains unverified.

## Release candidate evidence

| State | Screenshot |
|---|---|
| Job Tracker | [Desktop](evidence/p5/desktop-tracker.png) · [Mobile](evidence/p5/mobile-tracker.png) |
| Drawer | [Assessment](evidence/p5/assessment-drawer.png) · [Interview](evidence/p5/interview-drawer.png) · [Offer](evidence/p5/offer-drawer.png) · [Closed](evidence/p5/closed-drawer.png) |
| Notification Center | [Unread update and category](evidence/p5/notification-center.png) |
| Controls and recovery | [Custom dropdown](evidence/p5/custom-dropdown.png) · [Follow-up reminder](evidence/p5/follow-up-reminder.png) · [Empty tracker](evidence/p5/empty-tracker.png) |

## P6 production release

The owner approved checkpoint `caee7c6` and authorized publication to [the existing public GitHub repository](https://github.com/neuanhnoiconyeu/handshake-application-journey). The first verified production release was [`bb95d03299ed8ce03b9847e56402ee1263c4febf`](https://github.com/neuanhnoiconyeu/handshake-application-journey/commit/bb95d03299ed8ce03b9847e56402ee1263c4febf). Both GitHub Actions jobs passed for that source, including the Pages artifact upload and deployment. The [deployed source marker](https://neuanhnoiconyeu.github.io/handshake-application-journey/release-commit.txt) reports the exact commit served by the live environment. [Hosted run](https://github.com/neuanhnoiconyeu/handshake-application-journey/actions/runs/52425218434) · [Latest main-branch runs](https://github.com/neuanhnoiconyeu/handshake-application-journey/actions/workflows/ci.yml?query=branch%3Amain)

- **Local verification.** A clean install, lint, format check, typecheck, 47 Vitest tests, 36 Playwright tests, and build passed. A fresh anonymous public clone built successfully. A local static server also passed the assessment journey under `/handshake-application-journey/`, the GitHub Pages project path.
- **Public verification.** The [Pages site](https://neuanhnoiconyeu.github.io/handshake-application-journey/) returned HTTP 200. Fresh Chromium contexts at 1440 × 900 and 390 × 844, Firefox at 1280 × 800, and Playwright WebKit at 390 × 844 each completed the assessment flow, drawer deep-link reload, reminder persistence, and reset. Each run loaded three same-origin app assets and recorded zero console errors, failed requests, or horizontal overflow.
- **UI and motion.** Desktop and mobile review preserved the approved layout, shared dropdowns, sorting and filter feedback, notice navigation, drawer, and reminder disclosure. Chromium’s 390 px reduced-motion run checked dropdown transform and drawer duration. P6 changed release configuration and documentation while keeping the app source and tests at the approved baseline.
- **Privacy.** P6 repeated the checks on the working tree, staged paths, reachable history, static build, and fixture data, and visually reviewed 42 screenshots and samples of four recordings. The source and evidence contain fictional app data. Local owner references remain ignored, and the Pages artifact contains only the static app and the source marker.
- **Cover and submission.** The unedited 1440 × 900 [cover](evidence/submission-cover.png) shows the tracker, assessment drawer, deadline, and fictional-data disclosure. The [submission package](submission.md) has the verified links and the 366-character description.

The workflow deploys only verified pushes to the existing repository’s `main` branch. Vite's relative base preserves assets under the project path, and hash navigation supports direct links and reloads. [GitHub Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Vite deployment guide](https://vite.dev/guide/static-deploy.html)

### Manual follow-up

- In NVDA, Narrator, or VoiceOver, follow the demo by keyboard and listen for dropdown selections, the unread announcement, drawer focus and restoration, and task and reminder feedback. Narrator was present on the Windows verification machine, but speech could not be observed in this session.
- On a physical phone and in native Safari, open the live site in a fresh session, exercise touch dropdowns, drawer scrolling, and reload persistence, and repeat the flow with the system’s reduced-motion preference enabled. P6 used viewport and touch emulation and Playwright WebKit.

## P6.3 presentation synchronization

Released. The live site served [`102dcd1`](https://github.com/neuanhnoiconyeu/handshake-application-journey/commit/102dcd16e77ea1dc0545d06d1af38924b221e59d) from [this verified run](https://github.com/neuanhnoiconyeu/handshake-application-journey/actions/runs/52434003579); the [source marker](https://neuanhnoiconyeu.github.io/handshake-application-journey/release-commit.txt) reports the current commit. App source and tests match checkpoint `0994df1`, and the capture build's asset hashes match the approved build.

- **Assets.** Banner, 1440 × 900 [submission cover](evidence/submission-cover.png), [screenshots and 17-second walkthrough](evidence/p6-3/), and README motion GIF. Cover and screenshots come from the running app with fictional data. Earlier evidence is unchanged.
- **Checks.** Lint, format check, typecheck, 47 Vitest tests (91.6% domain branch coverage), build, and 36 Playwright executions passed.
- **README.** Rendered locally with marked, Mermaid 11.12.2 and GitHub's markdown CSS at 1440, 768, 390 and 320 px: both diagrams rendered, with no horizontal overflow, broken image or missing alt text. Relative links resolve and 18 external links returned HTTP 200. This approximates GitHub's renderer.
- **Production.** Deployed asset hashes matched the approved build. Six release test executions against the public URL (Chromium, Firefox, Playwright WebKit) passed. Inter and the new colors applied, with no console errors, failed requests or horizontal overflow at 1440, 768, 390 and 320 px. Nine retaken screenshots, including the cover, matched the committed files pixel for pixel.
- **Privacy.** The added text and new media contain fictional data only. Commit identity is the GitHub no-reply address.
