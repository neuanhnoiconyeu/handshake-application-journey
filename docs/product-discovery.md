# Product discovery

**P0 discovery approved by the owner.** Based on the owner brief, the [approved PRD and Technical Development Plan](Handshake_Application_Journey_PRD_and_Development_Plan.pdf), and public documentation reviewed December 28, 2026.

## Evidence and its limits

- **Owner-confirmed experience.** The owner repeatedly checked application statuses and had insufficient visibility into detailed recruitment progress. This is firsthand evidence from one person. Frequency across students, actual missed updates, and the impact on outcomes remain unknown.
- **Verified in public documentation.** Handshake documents current-status tracking, application confirmations, and interview-specific notifications, timelines, and reminders. Ordinary job posting rejection has a documented notification limitation. The comparison below specifies where each claim applies.
- **Assumptions to test.** Students can act faster when a notification opens the exact application and shows the change, history, deadline, and action together. A student-owned reminder may reduce checking when an application is quiet. Neither behavioral hypothesis has been tested.
- **Unknowns.** Exact signed-in layouts and behavior across devices, institutions, rollouts, employer workflows, and external applications. Public-document research establishes documented behavior. Account-specific behavior and actual notification delivery were outside the research method.

### Five PRD screenshot observations

The PRD records these five captures from December 28, 2026 (page 2). The PDF contains written descriptions. This review verified the descriptions against the PRD and used public sources for corroboration where available.

| Capture | Documented observation and limit |
|---|---|
| S1 · Job Tracker, 16:38:32 | Jobs / Saved context. All, Saved, Applied, Interviewing, Hired and Declined tabs. Company, role, date updated, location and status columns. Review, assessment and offer states are outside the capture evidence. Public docs corroborate the visible tracker structure. [My Jobs guide][tracker] |
| S2 · Job detail, 16:38:55 | Applied confirmation banner, withdrawal control and standard job-detail actions. The history of recruitment events is outside the visible evidence. Public docs corroborate the confirmation banner. [Apply guide][apply] |
| S3 · Notifications, 16:39:18 | All, Jobs and Social filters, unread dots, recommendations and an application-sent confirmation. A dedicated Applications category and broader status-alert behavior remain unverified. |
| S4 · Job search, 16:39:37 | Filters, shortcuts including sponsorship, results and a detail pane. This is a pre-application surface. |
| S5 · Inbox, 16:39:56 | All, Unread and Archived lists and a conversation area with recruiting messages. Application-stage linking remains unverified. |

## Feature overlap and potential differentiation

| Proposed feature | Verified overlap or limitation | P0 conclusion |
|---|---|---|
| Enhanced Job Tracker | My Jobs combines saved jobs and applications, with stage views, status, last-updated date, sorting, search and filters. [My Jobs guide][tracker], [November student release][release] | Existing tracker. Show actionable context per submitted application as the proposed enhancement. |
| Application Detail Drawer | Job details show submission confirmation. On-campus interview records open a detail page. [Apply guide][apply], [On-campus interviews][campus] | Detail access exists. A general tracker-side drawer and its contents remain unverified. |
| Recruitment Progress Timeline | On-campus interview details include a timeline with status and key dates. My Jobs documents an Interviewing stage. [On-campus interviews][campus], [My Jobs guide][tracker] | Timeline overlap is verified in a specific flow. General per-application milestones and their breadth remain unverified. |
| Application Status History | My Jobs documents the latest update date. The status definition allows Applied to cover both awaiting review and already reviewed. [My Jobs guide][tracker], [Status definitions][status] | A dated list of prior student-visible application changes is unverified. A label alone may not tell a student whether review occurred. |
| Actionable Application Notifications | Submission confirmation exists. Open on-campus interviews can send in-app or email updates depending on settings, and selection notices can link to slot signup. Help Center says ordinary job posting declines do not produce an automatic decision notification and describes a separate interview case. [Notification preferences][preferences], [Open interview notifications][interviews], [Decline behavior][declines] | Actionable notifications already exist in some flows. Ordinary application alert coverage and destination behavior beyond the documented cases remain unverified. |
| Next Actions and Deadlines | On-campus interview details show key dates and selection notices can link to signup. [On-campus interviews][campus], [Open interview notifications][interviews] | Existing workflow-specific overlap. A unified next action and deadline beside general application history remains unverified. |
| Follow-up Reminders | Handshake documents reminders for expiring, viewed or saved jobs and interviews. My Jobs directs students to contact the employer or career center to follow up. [Notification preferences][preferences], [My Jobs guide][tracker] | Student-set reminders tied to an already-submitted application remain unverified. Existing reminder categories serve related tasks. |

The proposed value is faster orientation and follow-through on one submitted application. Treat novelty as a hypothesis about the combined workflow. The owner confirmed that the absence of comprehensive recruitment-stage notifications across Handshake remains unverified. Search scope covered public student release notes, job tracker and status articles, application submission, notification settings, declines, and interview workflows.

### Stage and notification coverage

- Employer-side review and a student-facing review message in on-campus interview schedules are documented. A distinct review stage or notification in the general student tracker remains unverified. [Employer applicant status][employer], [On-campus interviews][campus], [Status definitions][status]
- Dedicated online assessment and offer stages, actions and alerts in the general student tracker remain unverified. The documented Hired stage is an outcome distinct from an offer. [My Jobs guide][tracker]
- Interviewing and on-campus interview selection alerts are documented. Individual interview rounds in general application history and alerts remain unverified. [My Jobs guide][tracker], [Open interview notifications][interviews]
- Declined is documented in the tracker. The ordinary job decline and on-campus interview notification cases differ. Employers can also send customized responses based on application status. [My Jobs guide][tracker], [Decline behavior][declines], [Open interview notifications][interviews], [Application confirmation][confirmation]

## Student pain points in priority order

| Priority | Pain | Basis and consequence |
|---|---|---|
| 1 | The owner repeatedly checked application statuses. | Confirmed firsthand. A proactive, actionable update is a design hypothesis for reducing this burden. |
| 2 | The owner had insufficient visibility into detailed recruitment progress. | Confirmed firsthand. The public tracker lists current status and latest update, and Applied can span different review states. Surface dated evidence and explicit unknowns. |
| 3 | Recruiting messages may require students to carry context back to the tracker. | Hypothesis informed by S5’s recruiting conversations. The PRD defers integration and uses structured self-reporting. |
| 4 | A quiet application leaves the student to remember when to check back. | Public follow-up guidance directs students elsewhere. The value of a personal reminder is a hypothesis, and the feature is Should. |

The owner revised the technical plan’s P0 exit criterion to require the two confirmed firsthand pain points, with any additional pain points identified as screenshot observations or hypotheses unless independently confirmed. The PRD also defers visa eligibility and saved-job organization to keep the prototype focused on post-application work.

## Product and technical risks

| Risk | Proposed response |
|---|---|
| Challenge pitch overstates novelty or treats one account as representative. | Tie each claim to the evidence above. Ask the owner for the dated, redacted captures and confirm the intended comparison surface. |
| Students mistake silence, an unrecorded stage, or a personal reminder for employer activity. | Use distinct labels for simulated employer updates, student reminders, and missing information. Keep progress tied to recorded events. |
| Tracker, drawer and alert disagree. | Use the plan’s event-based state, stable IDs and atomic reducer. Validate all three surfaces against the same fixture. |
| A scripted deadline expires or shifts across time zones. | Propose a fixed demo clock and an explicit display time zone. Verify deadline labels and due reminder transitions at the boundary. |
| Reminder implies delivery or leaks personal data. | Use fictional fixtures, an on-screen reminder, and no free-text personal details in the proposed flow. Keep the prototype disclosure visible. |
| Drawer interrupts keyboard or small-screen use. | Make focus entry, dismissal, restoration, and narrow-layout reflow release checks in the [UX direction](ux-direction.md). |

[tracker]: https://support.joinhandshake.com/hc/en-us/articles/360004149954-Job-Application-Status-in-Handshake
[release]: https://updates.joinhandshake.com/announcements/handshake-student-product-updates-november-6-2026
[apply]: https://support.joinhandshake.com/hc/en-us/articles/218693418-Apply-for-a-Job-in-Handshake
[campus]: https://support.joinhandshake.com/hc/en-us/articles/218693438-On-Campus-Interviews-Overview
[status]: https://support.joinhandshake.com/hc/en-us/articles/115000757708-Definitions-Application-Statuses
[preferences]: https://support.joinhandshake.com/hc/en-us/articles/232231528-Default-Notification-Preferences-Students
[interviews]: https://support.joinhandshake.com/hc/en-us/articles/219133417-Notifications-for-Open-Interview-Schedules-students
[declines]: https://support.joinhandshake.com/hc/en-us/articles/115012236388-What-happens-when-I-decline-applicants
[employer]: https://support.joinhandshake.com/hc/en-us/articles/227951067-Managing-Applicant-Status
[confirmation]: https://support.joinhandshake.com/hc/en-us/articles/360000940347-Application-Submitted-Email-Confirmation
