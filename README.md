# Application Journey

Application Journey is an unofficial student-side prototype for following internship applications after submission. The owner confirmed repeated status checks and limited visibility into detailed recruitment progress. The proposed workflow brings dated changes, next actions, and deadlines together. Handshake’s broader recruitment-stage notification coverage remains unverified.

**Prototype with made-up data.** The repository is at the P1 foundation. The static entry displays the project name and disclosure. The tracker experience starts in P2 after owner review.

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
- `src/app/` connects the reducer to React Context and persists accepted snapshots. Future view state such as selected filters and drawer position belongs to the UI layer.
- `test/` covers transition rules, reducer behavior, persistence and React wiring. `e2e/` verifies that Chromium can load the static build.

The build needs no backend, account, external API, or credentials. Local state is specific to a browser profile and origin. All fixtures and mutations are fictional.

## Project evidence

- [Product discovery](docs/product-discovery.md)
- [Approved MVP scope](docs/mvp-scope.md)
- [Approved UX direction](docs/ux-direction.md)
- [Phase status and verification](docs/phase-status.md)
