# Application Journey

Application Journey is an unofficial student-side prototype for following internship applications after submission. The owner confirmed repeated status checks and limited visibility into detailed recruitment progress. The proposed workflow brings dated changes, next actions, and deadlines together. Handshake’s broader recruitment-stage notification coverage remains unverified.

**Prototype with made-up data.** Track eight fictional opportunities. Search by role or company, combine stage and Action needed filters, or sort by last update. Open an application for its recorded milestones, history, tasks and follow-up reminder. The Notification Center connects simulated updates to the same application drawer.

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
```

After building, run `npx playwright install chromium firefox webkit` and then `npm run test:e2e`. The full browser suite runs in Chromium, with release journeys in Firefox and Playwright WebKit. Use `npm run preview` to serve `dist/`. GitHub Actions runs verification on pushes and pull requests.

## Try the assessment workflow

1. From Tracker, open **Prototype controls** and choose **Simulate assessment update**. Northstar Labs moves from Under Review to Assessment, with one task and one unread notice.
2. Open **Notifications** and choose the assessment invitation. The tracker opens Northstar's drawer and marks only that notice read.
3. Check the deadline and history, then mark the assessment task complete. The application stays at Assessment. Close the drawer and reload to verify persistence. Replaying the simulation leaves the same event, task and notice.
4. Choose **Reset demo** in Prototype controls to restore the original data. [Watch the release candidate walkthrough](docs/evidence/p5/release-walkthrough.webm).

To try follow-up, set a reminder date (UTC) in an application drawer. Use **Advance demo one day** until it appears in **Notifications → All**. Reminders appear only in the open prototype and are independent of unread updates.

## Architecture

- `src/domain/` holds the recruitment transition contract, commands, reducer, and selectors. The latest appended stage event supplies the current stage and provenance. The assessment simulation commits its stage event, deadline task, and notice together and ignores a repeated scenario key.
- `src/data/` contains the eight approved fictional fixtures, the assessment scenario, and localStorage snapshot validation. The demo clock starts at January 5, 2027 at 15:00 UTC and advances only through the prototype control. The adapter uses only `application-journey:v1`. Invalid snapshots fall back to the fixtures, and unavailable storage keeps changes in memory. Reset removes only the project key.
- `src/app/` connects the reducer to React Context, persists accepted snapshots, and renders the navigation and prototype disclosure.
- `src/tracker/` derives rows and counts from the snapshot. Search, filters and sorting are presentation state. `src/ui/` holds semantic design tokens and shared icons.
- `src/notifications/` renders event, application and action data through domain selectors. Notices link to the existing drawer by application ID. Read state and follow-up reminders use the same reducer and snapshot as the tracker.
- `test/` covers the domain, persistence, React wiring and list interactions. `e2e/` checks the static build, responsive layout, keyboard flow, axe accessibility and state recovery.

The build needs no backend, account, external API, or credentials. Local state is specific to a browser profile and origin. All fixtures and mutations are fictional.

A single event list supplies both the stage and its provenance. Keeping stage and history as separately editable fields would require synchronizing tracker, drawer and inbox updates across multiple writes. The reducer commits the event, task and notice together. Skipped milestones stay absent, and completing a task leaves the application stage intact.

## AI assistance

Codex assisted with implementation, test development and documentation. The owner approved scope and design at each phase. Changes were verified locally using source review, automated tests and browser evidence with fictional data. In P5, Codex kept Motion's synchronous layout preset after reviewing its lighter options. The measurable size reduction came from switching the existing validation package to Zod Mini while keeping the schema contract and verifying storage recovery. [Release verification](docs/release-readiness.md).

## Project evidence

- [Product discovery](docs/product-discovery.md)
- [Approved MVP scope](docs/mvp-scope.md)
- [Approved UX direction](docs/ux-direction.md)
- [Phase status and verification](docs/phase-status.md)
- [Release readiness and release-candidate evidence](docs/release-readiness.md)
- Tracker screenshots for [desktop](docs/evidence/tracker-1440.png), [tablet](docs/evidence/tracker-768.png) and [mobile](docs/evidence/tracker-390.png)
