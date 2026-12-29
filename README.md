# Application Journey

![Application Journey wordmark and a three-step progress motif in green-black with a lime accent](docs/assets/application-journey-banner.png)

An unofficial student-side Handshake prototype that brings recorded recruitment progress, actionable updates, and deadlines into one view. **Prototype with made-up data.**

**[Open the live demo](https://neuanhnoiconyeu.github.io/handshake-application-journey/)** · [Watch the 17-second walkthrough](docs/evidence/p6-3/release-walkthrough.webm)

[![Hosted Verify and deploy workflow status](https://github.com/neuanhnoiconyeu/handshake-application-journey/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/neuanhnoiconyeu/handshake-application-journey/actions/workflows/ci.yml?query=branch%3Amain)

**83 passing automated checks** (47 Vitest tests and 36 Playwright test executions) · **91.6%** domain branch coverage

## Product preview

Screenshots and recordings on this page show the final visual identity on `main`. Images under `docs/evidence/p3*`, `p4*`, `p5` and `tracker-*` are historical development records.

[![Job Tracker and the Northstar Labs assessment drawer, showing the deadline, recorded recruitment milestones, and made-up-data disclosure](docs/evidence/submission-cover.png)](docs/evidence/submission-cover.png)

The assessment drawer connects the latest update to its source, timeline, deadline, and next action.

<details>
<summary>More product screens</summary>
<table>
  <tr>
    <td width="50%" valign="top"><a href="docs/evidence/p6-3/tracker.png"><img width="400" src="docs/evidence/p6-3/tracker.png" alt="Job Tracker table with application counts, search, stage filter, and next actions"></a><br><strong>Job Tracker</strong><br>Counts, filters, and next actions in one view.</td>
    <td width="50%" valign="top"><a href="docs/evidence/p6-3/custom-dropdown.png"><img width="400" src="docs/evidence/p6-3/custom-dropdown.png" alt="Open recruitment stage dropdown listing all stage filters"></a><br><strong>Stage dropdown</strong><br>A keyboard-operable stage filter.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/evidence/p6-3/notification-center.png"><img width="400" src="docs/evidence/p6-3/notification-center.png" alt="Notification Center with an unread Northstar Labs assessment invitation"></a><br><strong>Assessment notification</strong><br>An unread invitation opens the matching application.</td>
    <td width="50%" valign="top"><a href="docs/evidence/p6-3/recruitment-timeline.png"><img width="400" src="docs/evidence/p6-3/recruitment-timeline.png" alt="Recruitment timeline and activity feed for two recorded interview rounds"></a><br><strong>Recruitment timeline</strong><br>Recorded interview rounds appear separately.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/evidence/p6-3/follow-up-reminder.png"><img width="400" src="docs/evidence/p6-3/follow-up-reminder.png" alt="Application drawer with a scheduled follow-up reminder and a UTC date field"></a><br><strong>Follow-up reminder</strong><br>A saved UTC date stays with the application.</td>
    <td width="50%" valign="top"><a href="docs/evidence/p6-3/mobile-tracker.png"><img width="400" src="docs/evidence/p6-3/mobile-tracker.png" alt="Job Tracker on a narrow viewport with search, filters, and stacked application cards"></a><br><strong>Mobile tracker</strong><br>Filters and application cards reflow on a 390 px screen.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/evidence/p6-3/mobile-drawer.png"><img width="400" src="docs/evidence/p6-3/mobile-drawer.png" alt="Full-width application drawer on a phone with the assessment deadline and vertical progress"></a><br><strong>Mobile drawer</strong><br>Progress stacks vertically on a narrow screen.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>
</details>

The [motion walkthrough](docs/evidence/p6-3/release-walkthrough.webm) shows the custom dropdown, filtering and sorting, notification arrival, and the handoff from the inbox into the application drawer.

<details>
<summary>Show the 3-second motion preview</summary>

![The tracker moves into Notifications, then the assessment invitation opens the Northstar Labs drawer](docs/assets/notification-to-drawer.gif)

</details>

## Visual identity

Inter Variable type, neutral gray surfaces, green-black primary controls, and restrained lime accents. The identity is original to this prototype and does not use Handshake branding. Inter is bundled with the app under the SIL Open Font License 1.1; the [license text](public/licenses/inter-ofl.txt) ships with every build.

## Why post-application tracking

The project owner repeatedly checked internship applications for updates and had limited visibility into detailed recruitment progress. Post-application tracking addressed both problems in one workflow. Saved-job organization, eligibility filters, and recruiting messages involve different tasks or broader integrations. The prototype focuses on helping students understand a recorded update and act on it. Comprehensive Handshake recruitment-stage notification coverage remains unverified. [Product discovery](docs/product-discovery.md)

## Features

- **Enhanced Job Tracker** combines search, sorting, stage filters, and an Action needed view across eight fictional opportunities.
- **Application Detail Drawer** brings together the current stage, chronological history, source attribution, deadlines, and task completion.
- **Recruitment Lifecycle and Status Reporting** support skipped stages, advancing interview rounds, and validated student-reported updates alongside distinctly labeled simulated employer events.
- **Actionable Notifications** use a deterministic assessment scenario to create one event, one task, and one unread notice. Opening the notice leads directly to the application.
- **Follow-up Reminders** let students set, edit, or cancel an application-specific date. Due reminders surface in the open prototype.
- **Responsive and Accessible Interactions** include keyboard-operable dropdowns, modal focus restoration, and system reduced-motion support.

## Try the assessment workflow

1. In Tracker, open **Prototype controls** and choose **Simulate assessment update**.
2. Open **Notifications → Applications** and choose Northstar Labs’ assessment invitation.
3. Inspect the drawer’s timeline, source, and deadline. Select **Mark complete**. The task changes to completed while the application remains at Assessment.
4. Optionally schedule a **Follow-up reminder** for January 6, 2027 UTC. Reload to check persistence.
5. Choose **Reset demo** under Prototype controls to restore the initial fixtures.

## System architecture

```mermaid
flowchart TB
    accTitle: Application Journey data flow
    accDescr: The React UI dispatches commands through JourneyProvider. The reducer validates stage changes and updates a snapshot used by selectors and the LocalStorage adapter.
    UI["React UI"] -->|Commands| Store["JourneyProvider store"]
    Store --> Reducer["Reducer"]
    Mock["Mock assessment"] --> Reducer
    Reducer -->|Checks| Policy["Transition policy"]
    Reducer -->|Commits| Snapshot["Snapshot<br/>Event history<br/>Notification state"]
    Snapshot --> Selectors["Derived selectors"]
    Selectors --> UI
    Snapshot --> Storage["LocalStorage adapter"]
    Storage -.->|Startup| Store
```

**Engineering decision.** The latest accepted event determines an application’s stage and provenance. The reducer commits the assessment event, task, and notice together, so the tracker and drawer read the same update. This makes consistency and duplicate-replay tests possible without a browser or server. At startup, the LocalStorage adapter validates the snapshot’s shape with Zod Mini and checks event order and references. Invalid snapshots restore the fixtures, and storage failures fall back to memory. [Transition policy](src/domain/transitions.ts) · [Storage adapter](src/data/storage.ts)

### Recruitment lifecycle

```mermaid
stateDiagram-v2
    accTitle: Allowed recruitment stage transitions
    accDescr: Applications can start Saved or Applied, skip stages, repeat assessments, or advance interview rounds. Hired, Rejected, Withdrawn, and Offer Declined are terminal.
    state "Saved" as SAVED
    state "Applied" as APPLIED
    state "Under Review" as REVIEW
    state "Assessment" as ASSESSMENT
    state "Interview" as INTERVIEW
    state "Offer" as OFFER
    state "Hired" as HIRED
    state "Rejected" as REJECTED
    state "Withdrawn" as WITHDRAWN
    state "Offer Declined" as OFFER_DECLINED
    state Close <<choice>>

    [*] --> SAVED
    [*] --> APPLIED
    SAVED --> APPLIED
    APPLIED --> REVIEW
    APPLIED --> ASSESSMENT
    APPLIED --> INTERVIEW
    APPLIED --> OFFER
    APPLIED --> Close
    REVIEW --> ASSESSMENT
    REVIEW --> INTERVIEW
    REVIEW --> OFFER
    REVIEW --> Close
    ASSESSMENT --> ASSESSMENT: Repeat assessment
    ASSESSMENT --> INTERVIEW
    ASSESSMENT --> OFFER
    ASSESSMENT --> Close
    INTERVIEW --> INTERVIEW: Advance round
    INTERVIEW --> ASSESSMENT
    INTERVIEW --> OFFER
    INTERVIEW --> Close
    OFFER --> HIRED
    OFFER --> OFFER_DECLINED
    OFFER --> Close
    Close --> REJECTED
    Close --> WITHDRAWN
```

An application can jump from Applied straight to Interview or Offer. A return to Interview still requires a round number above the last recorded round. The diamond groups the Rejected and Withdrawn transitions shared by submitted, nonterminal applications. Hired, Rejected, Withdrawn, and Offer Declined are terminal. The validator also allows a simulated employer event to confirm a matching prior self-report at a nonterminal stage, including a matching interview round.

## Stack and engineering quality

- **Interface and build** · React, TypeScript, Vite, CSS Modules, and Motion for React.
- **State and persistence** · React reducer and Context, Zod Mini runtime validation, and browser LocalStorage. Static hosting on GitHub Pages.
- **Verification** · Vitest, Playwright, and GitHub Actions. The release passed its production build and hosted workflow. Browser coverage included Chromium, Firefox, and Playwright WebKit, with responsive checks from 320 to 1920 CSS px and keyboard and reduced-motion flows. Five local headless production runs measured 16.7–16.8 ms p95 frame gaps. [Verified release run](https://github.com/neuanhnoiconyeu/handshake-application-journey/actions/runs/52425869817) · [Release verification and performance](docs/release-readiness.md)

## Quick start

Use Node.js 24 LTS or later and npm.

```sh
npm ci
npm run dev
```

```sh
npm run lint
npm run format:check
npm run typecheck
npm test
npm run test:coverage
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
```

`npm run preview` serves the production build. GitHub Actions verifies and builds pushes to `main` before publishing `dist/`. [Current deployment’s source SHA](https://neuanhnoiconyeu.github.io/handshake-application-journey/release-commit.txt)

## AI collaboration

OpenAI Codex assisted with product implementation, testing, and documentation. Claude Code completed the final presentation refresh (P6.3). UI/UX Pro Max, Design System, and UI Styling guided interface reviews. The repository presentation also used the Design and Banner Design skills.

The owner set phase boundaries and reviewed local checkpoints. Engineering gates required executed tests and builds. Visual and motion gates required browser inspection and owner approval. Verification claims relied on recorded results, evidence used fictional data, private references stayed local, and publication required explicit authorization.

**A design the owner changed.** The first drawer passed its functional checks, but the owner said it read like structured documentation. In P3.2 they asked for a compact header, an actionable task card, a visible milestone timeline, a readable activity feed, and shorter timestamps. Codex implemented that direction to make the current stage and next action easier to find. [Before](docs/evidence/p3-2/before-assessment.png) · [After](docs/evidence/p3-2/after-assessment.png) · [P3.2 checkpoint](https://github.com/neuanhnoiconyeu/handshake-application-journey/commit/6ca0e81)

## Limitations and privacy

All opportunities and events are fictional. The prototype has no real account integration, production backend, or employer communication. Changes stay in the local browser, and follow-up reminders require the app to be open. The demo clock and employer scenario are deterministic. Usability targets with students, real screen-reader behavior, native Safari, and physical touch devices remain unverified. [Scope](docs/mvp-scope.md) · [Phase status](docs/phase-status.md) · [Submission package](docs/submission.md)
