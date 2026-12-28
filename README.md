# Application Journey

Application Journey is an unofficial student-side prototype for following internship applications after submission. The owner confirmed repeated status checks and limited visibility into detailed recruitment progress. The proposed workflow brings dated changes, next actions, and deadlines together. Handshake’s broader recruitment-stage notification coverage remains unverified.

**Prototype with made-up data.** The P2 tracker presents eight fictional opportunities with current stages, next actions and deadlines. Search by role or company, combine stage and Action needed filters, or change the last-updated sort. The detail and notification workflows are scheduled for later phases.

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
npm run build
```

To run the Chromium smoke test after building, run `npx playwright install chromium` and then `npm run test:e2e`. Use `npm run preview` to serve the local `dist/` build. GitHub Actions runs verification on pushes and pull requests.

## Architecture

- `src/domain/` holds the recruitment transition contract, commands, reducer, and selectors. The latest appended stage event supplies the current stage and provenance. The assessment simulation commits its stage event, deadline task, and notice together and ignores a repeated scenario key.
- `src/data/` contains the eight approved fictional fixtures, the assessment scenario, and localStorage snapshot validation. The fixed demo clock uses January 5, 2027 at 15:00 UTC. The adapter uses only `application-journey:v1`. Invalid snapshots fall back to the fixtures, and unavailable storage keeps changes in memory. Reset removes only the project key.
- `src/app/` connects the reducer to React Context, persists accepted snapshots, and renders the navigation and prototype disclosure.
- `src/tracker/` derives rows and counts from the snapshot. Search, filters and sorting are presentation state. `src/ui/` holds semantic design tokens and shared icons.
- `test/` covers the domain, persistence, React wiring and list interactions. `e2e/` checks the static build, responsive layout, keyboard flow and rendered contrast in Chromium.

The build needs no backend, account, external API, or credentials. Local state is specific to a browser profile and origin. All fixtures and mutations are fictional.

## Project evidence

- [Product discovery](docs/product-discovery.md)
- [Approved MVP scope](docs/mvp-scope.md)
- [Approved UX direction](docs/ux-direction.md)
- [Phase status and verification](docs/phase-status.md)
- Tracker screenshots for [desktop](docs/evidence/tracker-1440.png), [tablet](docs/evidence/tracker-768.png) and [mobile](docs/evidence/tracker-390.png)
