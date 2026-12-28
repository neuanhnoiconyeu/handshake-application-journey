import { DEMO_CLOCK } from "./seed";
import type { ApplicationAction, StageEvent } from "../domain/types";

export const assessmentScenario = {
  key: "northstar-oa",
  event: {
    id: "evt-demo-oa-1",
    applicationId: "A1",
    from: "REVIEW",
    to: "ASSESSMENT",
    occurredAt: DEMO_CLOCK,
    source: "simulated_employer",
    scenarioKey: "northstar-oa",
  } satisfies StageEvent,
  action: {
    id: "action-demo-oa-1",
    applicationId: "A1",
    relatedEventId: "evt-demo-oa-1",
    kind: "assessment",
    title: "Complete online assessment",
    dueAt: "2027-01-08T17:00:00Z",
    state: "open",
    source: "simulated_employer",
  } satisfies ApplicationAction,
  notice: {
    id: "notice-demo-oa-1",
    title: "Assessment invitation received",
    detail:
      "Northstar Labs invited you to complete an assessment (simulated employer update).",
  },
} as const;
