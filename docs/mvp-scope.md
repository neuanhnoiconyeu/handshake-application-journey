# MVP scope

The owner approved this scope at the P0 review. The baseline is the [approved PRD and Technical Development Plan](Handshake_Application_Journey_PRD_and_Development_Plan.pdf), especially pages 4–10 and 13. See [product discovery](product-discovery.md) for the evidence and limits on novelty claims.

## Goal and constraints

Help a student applying to several internships understand the latest recorded stage, its source, and what to do by when. Use an original student-side web interface, fictional fixtures, structured fictional entry only, and a visible “Prototype with made-up data” disclosure on every view. All interactions are local and simulated.

## User stories and future acceptance checks

| PRD | Student story | Observable acceptance check |
|---|---|---|
| FR-01 · Must | I want to see and prioritize tracked opportunities. | Show employer, role, location, stage, latest update and next step for the eight PRD fixtures. Search by company or role, sort by updated date, and filter by status or Action needed. Derive Total applied, Active and Action needed counts from the data. Exclude Saved from Total applied. Clearing a no-match filter restores the expected results. |
| FR-02 · Must | I want to know how my application reached its current stage. | Every row opens the matching detail with stage, source, timestamp, recorded milestones, chronological history and next action. Repeated rounds appear separately. Skipped stages remain unrecorded and closed outcomes read as closed. Closing restores tracker context and focus. |
| FR-03 · Must | I want to act on an application update in one click. | Notifications has All and Applications views with timestamps and unread counts. Selecting a notice marks only that notice read and opens its application drawer. Mark all as read clears the count without changing any application stage. A missing application link shows a recovery path to Tracker. |
| FR-04 · Must | I want to see how a new update changes the tracker. | Simulate update advances A1 from In review to Assessment and creates one event, one deadline action and one unread notice atomically. Replaying the same scenario creates no duplicates. |
| FR-05 · Must | I want to record a stage I learned elsewhere and complete a task. | Confirm a valid fictional stage, round and date and see the self-reported attribution in history. An invalid, stale or contradictory transition leaves state intact with an explanation. Completing the assessment records completion and leaves the stage at Assessment. A terminal transition closes irrelevant tasks. |
| FR-06 · Should | I want to remember when to follow up on an application. | Set, edit and cancel a dated local reminder. When the app is open and the demo clock reaches the date, show one due indication in the in-app list. A cancelled reminder does not appear as due. No email, push or background delivery. Explicitly defer if time threatens a Must requirement. |
| FR-07 · Must | I want to resume or reset the same demo. | Reload preserves supported mock mutations. Reset restores the seed without touching unrelated data. Corrupt snapshots recover to the seed, unavailable storage falls back to in-memory mode with a notice, and empty and narrow-screen states remain usable. |
| FR-08 · Must | I want to know this is an unofficial demo. | Show the exact disclosure on Tracker, Notifications and within the detail experience, including at 390 CSS px. Verify using a network and fixture audit that interactions send no outbound application data and use no real identifiers. |

The full stage set and allowed transitions are defined on PRD page 9. Scope includes Saved context, Applied, In review, Assessment, Interview, Offer and terminal outcomes. Closed is a filter grouping. Keep provenance attached to confirmed student reports and simulated employer events.

## Primary demonstration

1. Open the seeded tracker and locate Northstar Labs, In review. Point out the prototype disclosure.
2. Select **Simulate update**. Northstar moves to Assessment, its online assessment action shows a deadline of January 8, 2027 at 17:00 UTC rendered in local time with zone, and the unread count increases by one.
3. In Notifications → Applications, activate the assessment notice. It opens Northstar’s drawer and marks the notice read. Inspect the source, progress, dated history and deadline.
4. Mark the assessment task complete. Verify the recorded action completion and the application’s Assessment stage.
5. Reload to verify persistence and use **Reset demo** to restore the original state. Exercise structured self-reporting and the Should-level reminder in separate checks so the primary path stays repeatable.

## Success measures

Use the PRD’s proposed five consenting participants with invented data. Target at least four of five identifying the stage and next action within five seconds, at least four of five opening the correct application from a notice in one click, and at least four of five completing the assessment task. Record aggregate time, completion and confusion. Compare with a sanitized baseline where practical. These are future targets.

## Non-goals

Real account linking, Handshake or ATS integration, job submission, employer or school workflows, mail parsing, payment, calendar APIs, AI classification, analytics backend, production backend or authentication, outbound or background delivery, real job search and sponsorship discovery, and recreating the full Handshake product. No real student or recruiter data.
