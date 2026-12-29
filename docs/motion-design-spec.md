# Motion design

The tracker and P3.2 drawer establish the shared motion language. The P4 inbox uses the same CSS tokens and sampled critically damped response, with a cubic Bézier fallback. No animation owns domain state.

| Interaction | Implemented behavior |
|---|---|
| Unread badge | Stable node over the bell. Opacity uses 120 ms and scale uses 180 ms. Counts update immediately without a remount. |
| Notification arrival | A newly surfaced ID enters with a small offset and opacity over 180 ms where CSS starting styles are supported. Known IDs and restored snapshots keep their position without re-entering. |
| Category and read state | Filters use the existing pressed-surface pattern and update results immediately. A 180 ms background change and 120 ms marker fade show read state in All. Mark all updates together. |
| Notice to drawer | The tracker switches immediately, and the existing 250 ms drawer and 180 ms backdrop take over. Closing and reopening can reverse the transition from its current position. The browser controls focus and modal semantics independently of motion. |
| Tracker stage | The status chip interpolates colors. The reducer updates the stage, task, timeline and unread count in the same commit. |
| Follow-up form | The existing collapsible form styles reverse from the current visual state. Closed controls are inert. Record, cancel and complete update the snapshot immediately. |
| Reduced motion | Shared durations go to zero. The drawer and inbox bypass entry and exit transitions. Native controls remain usable. |

The [P4 walkthrough](evidence/p4/p4-walkthrough.webm) was recorded in local headless Chromium. A browser Long Tasks observer recorded zero entries of at least 50 ms during that single walkthrough. This is a spot check on one setup. Cross-browser motion and screen-reader checks remain open for P5.

## P4.1 — Shared motion and dropdowns

Motion for React owns spring movement, layout projection and short content entrances. CSS owns hover, press, focus, color, disclosure height and the native dialog's translation and backdrop. The app supplies `domMax` through `LazyMotion` and uses the user's motion preference in `MotionConfig`. The drawer's translation uses the existing sampled critically damped curve with a cubic Bézier fallback. The browser controls modal focus, dismissal and background blocking independently of the transitions.

| Preset | Stiffness | Damping | Mass | Usage |
|---|---:|---:|---:|---|
| Fast | 500 | 40 | 0.7 | Inbox indicator and task completion |
| Standard | 320 | 34 | 0.8 | Dropdown, tracker rows, notices and milestones |
| Emphasized | 260 | 32 | 1 | Drawer activity entrance |

The opacity easing is `cubic-bezier(0.22, 1, 0.36, 1)` over 120 ms. CSS retains the 120, 180 and 250 ms tokens for direct feedback. The owner approved these presets at `69c23aa`.

| Interaction | P4.1 behavior |
|---|---|
| Stage, sort and reporting dropdowns | The shared combobox uses a selected checkmark, 44 px option targets, focus on the trigger with an active descendant, and a viewport-bound top-layer popup. Arrow keys, Home, End and typeahead explore options. Enter, Space and Tab select, and Escape and outside clicks dismiss. Scale goes from 0.96 to 1 and the vertical offset goes from −6 px to zero with the standard spring. The popup reverses from its current position and becomes inert as soon as close is requested. Date and time fields use native inputs. |
| Tracker and inbox filters | Stable application IDs let persistent rows interpolate position when the order changes. Newly visible rows use a short fade. Removal and result counts are immediate. A shared element interpolates the inbox indicator's position and width as selection changes. |
| Navigation and drawer | Tracker and Notifications preserve their context and use a brief opacity transition. A notice opens its application immediately. In the drawer, translation and backdrop start together at 250 and 180 ms, with header feedback at entry, action content starting at 45 ms, and progress and activity at 85 ms. The offsets are at most 5 px. |
| Milestones and activity | New recorded IDs enter with a short fade and offset. The current stage updates immediately. Existing milestone positions interpolate where the layout supports continuity. Only recorded milestones contribute connectors. |
| Notifications | A newly surfaced notice enters with a 7 px offset and fade. Persistent IDs project position and read state uses background and marker transitions. Mark all updates together. The badge count updates immediately. |
| Action completion and disclosures | Completion feedback uses the fast spring. Reminder and report disclosures coordinate reversible height, opacity and chevron feedback. Closed controls are inert and drafts are retained. |
| Reduced motion | Movement, entry offsets and projection are disabled. Controls, modal semantics and domain updates remain immediate. |

The select interaction follows the [WAI select-only combobox reference](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/). Shared position changes use [Motion layout projection](https://motion.dev/docs/react-layout-animations). Cross-browser rendering, screen-reader announcements and physical touch-device performance remain open.

### P4.1 measurements

Playwright ran local Vite development previews on Windows x64 with Node 26.15.1 and headless Chromium 161.0.8219.4. The viewport was 1440 × 900 and video recording was enabled at 1280 × 800. Each walkthrough sampled `requestAnimationFrame` gaps and Long Tasks entries while exercising dropdowns, sorting, notification arrival and activation, completion, recruitment progress and a reminder. The native picker uses a platform popup that the baseline recording may omit.

| Measure | P4 baseline | P4.1 checkpoint |
|---|---:|---:|
| Frame gaps sampled | 476 | 537 |
| Median frame gap | 16.7 ms | 16.7 ms |
| 95th percentile frame gap | 16.7 ms | 16.7 ms |
| Longest gap | 16.8 ms | 33.3 ms |
| Gaps over 25 ms | 0 | 1 |
| Long Tasks entries at least 50 ms | 0 | 0 |

An earlier P4.1 development run reached an 83.4 ms frame gap and recorded one 92 ms Long Task during the same scripted walkthrough. These headless captures show variability and give limited evidence about physical-device performance.

| Production output | P4 baseline | P4.1 checkpoint | Change |
|---|---:|---:|---:|
| JavaScript | 360.31 kB | 516.71 kB | +156.40 kB |
| JavaScript, gzip | 109.40 kB | 165.22 kB | +55.82 kB |
| CSS | 34.82 kB | 35.28 kB | +0.46 kB |
| CSS, gzip | 6.76 kB | 6.83 kB | +0.07 kB |

Vite emits a separate 158.61 kB Motion chunk (56.05 kB gzip) so the library is cacheable independently. The initial page preloads that chunk. See the [baseline recording](evidence/p4-1/before-interactions.webm) and [P4.1 recording](evidence/p4-1/after-interactions.webm).

## P5 — Release regression checks

The P4.1 spring presets and drawer choreography remain approved. Motion components read the media-query preference on first render and subscribe while the app is open. Chromium, Firefox and Playwright WebKit confirmed that the popup and modal remained usable after switching to reduced motion during a session. Chromium also sampled the filter indicator's changing position and width during a normal transition and checked the settled state after rapid category changes.

The [P5 production measurements](release-readiness.md#performance-and-bundles) cover five runs with video disabled. The production preview preloads the same Motion feature set. The validation import accounts for the measurable bundle reduction.
