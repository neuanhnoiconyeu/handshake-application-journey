# Application Journey

Application Journey is an unofficial, student-side Handshake feature prototype for tracking internship applications after submission. It brings recorded progress, application updates, deadlines, and next actions into one workflow. **Prototype with made-up data.**

## Live demo

[Open the live prototype](https://neuanhnoiconyeu.github.io/handshake-application-journey/) · [Watch the 18-second walkthrough](docs/evidence/p5/release-walkthrough.webm)

![Job Tracker with Northstar Labs' assessment, deadline, recorded milestones, and the made-up data disclosure](docs/evidence/submission-cover.png)

## Why post-application tracking

The project owner repeatedly checked internship applications for status changes and had limited visibility into how far each application had progressed. Post-application tracking directly addressed that experience and gave the prototype one focused workflow. The discovery phase also considered saved-job organization, eligibility filters, and recruiting messages. Those areas involve different student tasks or broader integrations, so the owner kept the scope on understanding and acting on submitted applications. Comprehensive Handshake recruitment-stage notification coverage remains unverified. [Product discovery](docs/product-discovery.md)

## Features

- **Job Tracker** shows eight fictional opportunities with search, sort, stage filters, an Action needed filter, and derived counts.
- **Application drawer** shows recorded recruitment milestones, chronological history, event sources, deadlines, and tasks. Student-reported stages and simulated employer events have distinct labels. Skipped stages remain absent from the timeline.
- **Notifications and simulation** let a reviewer trigger a deterministic assessment invitation and open the relevant application directly. Completing the assessment leaves the recruitment stage unchanged, and repeating the simulation preserves one event, task, and notice.
- **Follow-up reminders** can be scheduled, edited, or cancelled for individual applications. Due reminders appear while the prototype is open.

## Try the assessment workflow

1. In Tracker, open **Prototype controls** and choose **Simulate assessment update**. Northstar Labs moves from Under Review to Assessment.
2. Open **Notifications → Applications** and choose the assessment invitation.
3. Inspect the drawer’s milestone timeline, event source, deadline, and next action.
4. Select **Mark complete**. The application remains at Assessment.
5. Optionally set a **Follow-up reminder** for January 6, 2027 UTC. Reload to check that changes persist.
6. Choose **Reset demo** under Prototype controls to restore the initial fixtures.

## Technical architecture

React and TypeScript render the tracker, drawer, and notification center. Vite builds a static site with relative assets and hash routes. CSS Modules provide the shared design tokens and responsive layout. Motion for React handles layout and interaction transitions and responds to the system’s reduced-motion preference.

The `src/domain/` reducer validates recruitment transitions and applies related updates together. The tracker and drawer derive the current stage from the latest recorded event. Runtime Zod validation checks the versioned snapshot before restoring it from `localStorage`. Invalid snapshots recover to the eight deterministic fixtures, and storage failures fall back to memory. Reset clears only the prototype’s storage key.

```text
Under Review → recorded assessment event → Assessment in tracker and drawer
                         └─ assessment task with deadline + unread notice
```

### Engineering decision

The event history is the source of truth for stage and provenance. A pure reducer can apply and test the assessment event, task, and notice as one change. Independent stage values in the tracker, drawer, and inbox would each need synchronization. Reconstructing the current stage from events requires validating chronology and transitions when restoring state. The browser-local model also leaves cross-device synchronization and corrections outside the scope of the prototype.

## Run locally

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

`npm run preview` serves the production build. For the existing GitHub repository, a push to `main` builds and tests the exact commit before deploying `dist/` to GitHub Pages. The deployed `release-commit.txt` identifies the source revision.

## AI tools and workflow

OpenAI Codex assisted with implementation, testing, and documentation. UI/UX Pro Max, Design System, and UI Styling skills guided the design and interaction reviews.

The workflow used approved phase boundaries, local checkpoint commits, and owner review before advancing. Engineering gates required executed tests and builds. Separate experience gates required browser inspection and owner approval of the interface and motion. Public evidence used fictional data, private references stayed local, and publishing required explicit authorization.

The first application drawer passed its functional checks, but the owner found it looked like structured documentation. P3.2 introduced a compact header, structured next-action cards, visible recruitment milestones, a human-readable activity feed, and shorter timestamps. That made the current stage and next action easier to find while retaining the approved behavior. [Before](docs/evidence/p3-2/before-assessment.png) · [After](docs/evidence/p3-2/after-assessment.png) · [P3.2 checkpoint](https://github.com/neuanhnoiconyeu/handshake-application-journey/commit/6ca0e81)

## Testing and limitations

The release passed local checks and hosted CI, including 47 Vitest tests and 36 Playwright executions across Chromium, Firefox, and Playwright WebKit. P5 measured 91.6% domain branch coverage. Checks covered the keyboard-only demo, reduced motion, storage recovery, 320–1920 CSS pixel layouts, and Chromium zoom. Five local headless production runs measured 16.7–16.8 ms p95 frame gaps and zero Long Tasks in those samples. The public deployment passed the assessment walkthrough in four fresh browser contexts. [Release verification](docs/release-readiness.md)

All data is fictional. This prototype has no real Handshake integration or employer communication. State stays in the browser, and follow-up reminders require the app to be open. Usability targets with students, real screen-reader behavior, native Safari, and physical touch devices remain unverified. [Scope](docs/mvp-scope.md) · [Phase status](docs/phase-status.md)

[Submission package](docs/submission.md) · [Current deployment’s source SHA](https://neuanhnoiconyeu.github.io/handshake-application-journey/release-commit.txt)
