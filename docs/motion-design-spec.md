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
