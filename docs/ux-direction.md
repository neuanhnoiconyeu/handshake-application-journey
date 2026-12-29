# Initial UX direction

**Owner-approved P0 direction.** Based on PRD pages 5–6 and technical accessibility checks on page 13. See [scope and stories](mvp-scope.md).

## Structure and hierarchy

- **Tracker.** Start on Tracker with a visible “Prototype with made-up data” disclosure. Use Jobs, Tracker and Notifications context, with Jobs clearly identified as outside interactive scope. Show Total applied, Active and Action needed totals above search, sort and filters. Use a semantic table with company, role, location, last update, status and next step from 1024 px. Hide a secondary column if needed at 768–1023 px and use cards below 768 px. Provide a named detail control.
- **Application detail.** Use a right-side modal drawer on wide screens and a full-height dialog on narrow screens. Order content as role and employer, disclosure, current status with source and time, next action with deadline, recruitment progress and history. Use one prominent action per state. Support Close, Escape and backdrop dismissal.
- **Progress and history.** Use a milestone list and a chronological event history. Clearly distinguish recorded stages, the current stage, missing events and closed outcomes. Show repeated interview rounds separately. Show date and time zone where the student needs to respond.
- **Updates and reminders.** Offer All and Applications views with unread counts and Mark all as read. Give each notice a readable change summary, application identity and timestamp. Selecting it opens the matching detail and marks that notice read. Use plain provenance copy such as “Employer update (simulated),” “Reported by you” and “Your follow-up reminder.” Distinguish unread from action needed.
- **Interaction states.** Specify default, hover, focus and pressed states for controls. Define unread and read updates, empty filters, unknown or partial history, no deadline, due and completed actions, valid and invalid reminder dates, and reminder cancellation feedback. Keep essential information visible after a confirmation message disappears.

## Visual direction

**Superseded in P6.2.** The current identity is Inter Variable, white and neutral gray surfaces, ink #102729, green-black #142b25 primary controls and restrained lime #d0fa48 accents, defined in [tokens.css](../src/ui/tokens.css). Inter is bundled under the SIL OFL 1.1 ([license](../public/licenses/inter-ofl.txt)). The paragraph below records the P0 proposal.

Use the PRD’s proposed light, flat workspace with soft neutral #F5F7F6, dark ink #18333B, teal #147D78 and white panels. Measure actual color pairings before use. Apply semantic roles for text, surfaces, borders, focus, action, attention and completion, and use component aliases where a component needs its own role. Pair status color with readable labels. Use a system sans-serif, a 16 px body baseline, 1.5 body line height, 8/12/16/24/32 px spacing and 8–12 px corner radii. Use original typography, layout and icon treatment without Handshake branding.

The `ui-ux-pro-max` productivity dashboard search returned flat design guidance relevant to the tracker. The initial search returned landing-page and OLED suggestions with a poor fit for the task. The focused modal search supported visible focus. The design-system and ui-styling skills informed semantic token roles, adaptable layout and component states.

Show “Awaiting update” for an unknown stage and “No reminder” if none is scheduled. Provide recovery copy for a missing application link, a no-match filter, an empty tracker, unavailable storage and invalid transitions. Show “You’re caught up” in an empty notifications view.

## P3.2 drawer presentation

The sticky identity header groups the fictional initials avatar, 24 px role title, company, location, current stage and compact date. Initial focus goes to the named Close icon button. Keyboard focus retains the shared visible indicator.

The next-action card leads with the task, deadline and completion control, with explicit source attribution. The milestone rail shows recorded events with dates and a distinct current node. It switches to a vertical path when space is tight or more than three milestones are recorded. The activity feed uses plain-language event titles and keeps source attribution. Deadlines show local time and zone, while history uses calendar dates and retains full timestamps in markup.

The stage-update form starts collapsed. Collapsing it retains the draft while making the controls inert, and reopening reverses any in-progress reveal. Drawer, backdrop and local feedback reuse the existing motion tokens and critically damped curve. Reduced motion bypasses the transitions.

## P4 Notification Center

The inbox inherits the tracker and drawer type scale, surfaces, focus indicators and spacing. It uses short scan lines for employer, event and role, then shows the related action, deadline, source and read state. The entire notification opens the application, with a visible arrow and a desktop text affordance. Unread state uses a label and a marker. Mark all changes read state in place.

All includes application updates and due local reminders. Applications shows recruitment updates, and Unread keeps the read workflow focused. A notice opens the matching drawer in the existing tracker view, with its filters, sort and scroll preserved. On close, focus goes to the tracker heading when the originating notification is in the other view. The notification heading receives focus on ordinary navigation. The prototype controls stay available from the disclosure bar.

## Accessibility requirements and future checks

| Area | Acceptance target |
|---|---|
| Structure | Provide a skip link, meaningful headings and landmark regions. Use semantic lists or table headers and specific control names such as “View application for [role]”. Give decorative icons no accessible name and label meaningful icon controls. |
| Modal behavior | Name the dialog from its heading. Move focus to the heading or another logical starting point. Keep Tab and Shift+Tab within the open modal and make the background inert. Provide visible Close and Escape. On dismissal restore the invoking control, or the stable Updates control if the originating notification is no longer shown. Preserve tracker context. |
| Contrast and focus | Target WCAG 2.2 AA. Verify 4.5:1 normal text, 3:1 large text and required non-text UI contrast. Use an obvious visible focus indicator. Keep it clear of sticky controls. Use words for status and urgency. |
| Reflow and tap | Verify 390/768/1440 CSS px as specified in the plan, plus 320 CSS px reflow, 200% text zoom and small-screen landscape. Keep core content free of horizontal scrolling. Aim for 44 × 44 CSS px primary touch targets. Standard AA minimum and exceptions apply to other controls. |
| Forms and feedback | Use a visible reminder date label, show localized date guidance, attach inline errors to the field, and announce a saved reminder or completed action in a polite status region without stealing focus. |
| Motion and verification | Respect reduced motion and provide visible controls for every action. Rehearse the complete path with keyboard, screen reader, reduced motion and narrow layout. Record actual results after a prototype exists. |

References for the accessibility checks are [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and the [WAI modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

## P5 release adjustments

Below 30 rem of viewport height the drawer header scrolls with the content so a long title and employer can fit alongside keyboard access to forms. At typical heights the drawer retains its sticky header. A rejected terminal update leaves focus on its submit control. An accepted terminal update removes the form and focuses the visible Application history heading. The Notifications link keeps the count in its accessible name and preserves the visual placement of the bell.

The [release audit](release-readiness.md#experience-and-accessibility) records the measured reflow, zoom, keyboard and axe checks and the remaining manual assistive technology review.
