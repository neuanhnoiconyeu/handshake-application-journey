import { describe, expect, it } from "vitest";
import { createSeed, DEMO_CLOCK } from "../src/data/seed";
import { journeyReducer } from "../src/domain/reducer";
import type { JourneyState } from "../src/domain/reducer";
import {
  deriveStage,
  selectActionNeeded,
  selectUnread,
} from "../src/domain/selectors";
import { transitionProblem } from "../src/domain/transitions";
import { stageSchema } from "../src/domain/types";
import type { Stage, StageEvent } from "../src/domain/types";

function initialState(): JourneyState {
  return { snapshot: createSeed(), error: undefined, persistence: "save" };
}

function application(state: JourneyState, id: string) {
  const result = state.snapshot.applications.find((item) => item.id === id);
  if (!result) throw new Error(`Missing fixture ${id}`);
  return result;
}

const allowed: Record<Stage, Stage[]> = {
  SAVED: ["APPLIED"],
  APPLIED: [
    "REVIEW",
    "ASSESSMENT",
    "INTERVIEW",
    "OFFER",
    "REJECTED",
    "WITHDRAWN",
  ],
  REVIEW: ["ASSESSMENT", "INTERVIEW", "OFFER", "REJECTED", "WITHDRAWN"],
  ASSESSMENT: ["ASSESSMENT", "INTERVIEW", "OFFER", "REJECTED", "WITHDRAWN"],
  INTERVIEW: ["INTERVIEW", "ASSESSMENT", "OFFER", "REJECTED", "WITHDRAWN"],
  OFFER: ["HIRED", "OFFER_DECLINED", "WITHDRAWN", "REJECTED"],
  HIRED: [],
  REJECTED: [],
  OFFER_DECLINED: [],
  WITHDRAWN: [],
};

describe("recruitment transition contract", () => {
  it("rejects duplicate event IDs and histories with a non-system origin", () => {
    const prior = createSeed().applications[0]?.events[0];
    if (!prior) throw new Error("Missing fixture event");
    expect(transitionProblem([prior], prior)).toMatch(/already exists/);
    expect(
      transitionProblem([], { ...prior, source: "self_reported" }),
    ).toMatch(/system event/);
  });

  it("rejects round annotations on other stages and fractional interview rounds", () => {
    const prior = createSeed().applications[0]?.events.at(-1);
    if (!prior) throw new Error("Missing fixture event");
    const event: StageEvent = {
      ...prior,
      id: "test-event",
      from: prior.to,
      to: "ASSESSMENT",
      occurredAt: DEMO_CLOCK,
      round: 1,
    };
    expect(transitionProblem([prior], event)).toMatch(/positive integer/);
    expect(
      transitionProblem([prior], { ...event, to: "INTERVIEW", round: 1.5 }),
    ).toMatch(/positive integer/);
  });

  it.each(stageSchema.options)(
    "enforces the PRD transition row for %s",
    (from) => {
      const prior: StageEvent = {
        id: "event-prior",
        applicationId: "test-app",
        to: from,
        source: "simulated_employer",
        occurredAt: "2027-01-04T15:00:00Z",
        round: from === "INTERVIEW" ? 1 : undefined,
      };

      for (const to of stageSchema.options) {
        const problem = transitionProblem([prior], {
          id: "event-next",
          applicationId: prior.applicationId,
          from,
          to,
          source: "simulated_employer",
          occurredAt: DEMO_CLOCK,
          round: to === "INTERVIEW" ? 2 : undefined,
        });
        expect(problem === undefined, `${from} to ${to}`).toBe(
          allowed[from].includes(to),
        );
      }
    },
  );

  it("allows an employer to confirm a self-reported stage without advancing the round", () => {
    const report: StageEvent = {
      id: "student-event",
      applicationId: "test-app",
      to: "INTERVIEW",
      source: "self_reported",
      round: 2,
      occurredAt: "2027-01-04T15:00:00Z",
    };
    const confirmation: StageEvent = {
      ...report,
      id: "employer-event",
      from: report.to,
      source: "simulated_employer",
      occurredAt: DEMO_CLOCK,
    };
    expect(transitionProblem([report], confirmation)).toBeUndefined();
    expect(
      transitionProblem([report], { ...confirmation, source: "self_reported" }),
    ).toMatch(/round must advance/);
  });
});

describe("demo reducer", () => {
  it("seeds the eight PRD fixtures and derives action-needed rows", () => {
    const seed = createSeed();
    expect(seed).toEqual(createSeed());
    expect(seed.applications.map(deriveStage)).toEqual([
      "REVIEW",
      "ASSESSMENT",
      "INTERVIEW",
      "OFFER",
      "APPLIED",
      "REJECTED",
      "SAVED",
      "HIRED",
    ]);
    expect(selectActionNeeded(seed).map(({ id }) => id)).toEqual([
      "A2",
      "A3",
      "A4",
    ]);
  });

  it("applies the assessment scenario atomically, rejects replays, and completes without advancing", () => {
    const initial = initialState();
    const updated = journeyReducer(initial, { type: "simulateAssessment" });
    const northstar = application(updated, "A1");
    expect(deriveStage(application(initial, "A1"))).toBe("REVIEW");
    expect(northstar.events).toHaveLength(3);
    expect(deriveStage(northstar)).toBe("ASSESSMENT");
    expect(northstar.actions).toMatchObject([
      { id: "action-demo-oa-1", dueAt: "2027-01-08T17:00:00Z", state: "open" },
    ]);
    expect(selectUnread(updated.snapshot)).toMatchObject([
      { applicationId: "A1", eventId: "evt-demo-oa-1" },
    ]);
    expect(journeyReducer(updated, { type: "simulateAssessment" })).toBe(
      updated,
    );

    const completed = journeyReducer(updated, {
      type: "completeAction",
      applicationId: "A1",
      actionId: "action-demo-oa-1",
    });
    expect(application(completed, "A1").actions).toMatchObject([
      { state: "completed", completedAt: DEMO_CLOCK },
    ]);
    expect(deriveStage(application(completed, "A1"))).toBe("ASSESSMENT");
    expect(selectActionNeeded(completed.snapshot)).not.toContain(
      application(completed, "A1"),
    );
    expect(journeyReducer(completed, { type: "reset" }).snapshot).toEqual(
      initial.snapshot,
    );
  });

  it("records a valid external stage and rejects stale and repeated interview rounds", () => {
    const report = {
      type: "reportStage",
      applicationId: "A5",
      stage: "INTERVIEW",
      occurredAt: DEMO_CLOCK,
    } as const;
    const initial = initialState();
    const stale = journeyReducer(initial, {
      ...report,
      occurredAt: "2027-01-01T15:00:00Z",
    });
    expect(stale.error).toMatch(/conflict/);
    expect(stale.snapshot).toBe(initial.snapshot);

    const updated = journeyReducer(initial, report);
    expect(application(updated, "A5").events.map(({ to }) => to)).toEqual([
      "APPLIED",
      "INTERVIEW",
    ]);
    expect(application(updated, "A5").events.at(-1)).toMatchObject({
      source: "self_reported",
      round: 1,
    });
    const repeat = journeyReducer(updated, report);
    expect(repeat.snapshot).toBe(updated.snapshot);
    expect(repeat.error).toMatch(/round must advance/);
    const next = journeyReducer(updated, { ...report, round: 2 });
    expect(application(next, "A5").events.at(-1)?.round).toBe(2);
  });

  it("closes outstanding actions on terminal transitions", () => {
    const closed = journeyReducer(initialState(), {
      type: "reportStage",
      applicationId: "A2",
      stage: "REJECTED",
      occurredAt: DEMO_CLOCK,
    });
    expect(deriveStage(application(closed, "A2"))).toBe("REJECTED");
    expect(application(closed, "A2").actions).toMatchObject([
      { state: "cancelled" },
    ]);
  });

  it("preserves the snapshot when a closed application receives a stale task or reminder command", () => {
    const initial = initialState();
    const offer = application(initial, "A4");
    const action = offer.actions[0];
    if (!action) throw new Error("Missing offer action");
    const closed = journeyReducer(initial, {
      type: "reportStage",
      applicationId: offer.id,
      stage: "OFFER_DECLINED",
      occurredAt: DEMO_CLOCK,
    });
    expect(deriveStage(application(closed, offer.id))).toBe("OFFER_DECLINED");
    const lateTask = journeyReducer(closed, {
      type: "completeAction",
      applicationId: offer.id,
      actionId: action.id,
    });
    expect(lateTask.snapshot).toBe(closed.snapshot);
    expect(lateTask.error).toMatch(/unavailable/);
    const lateReminder = journeyReducer(closed, {
      type: "scheduleReminder",
      applicationId: offer.id,
      date: "2027-01-07",
    });
    expect(lateReminder.snapshot).toBe(closed.snapshot);
    expect(lateReminder.error).toMatch(/cannot be scheduled/);
  });

  it("rejects invalid or future reports and preserves a conflicting employer simulation", () => {
    const initial = initialState();
    const report = {
      type: "reportStage",
      applicationId: "A1",
      stage: "INTERVIEW",
    } as const;
    for (const occurredAt of ["not a date", "2027-01-06T15:00:00Z"]) {
      const invalid = journeyReducer(initial, { ...report, occurredAt });
      expect(invalid.snapshot).toBe(initial.snapshot);
      expect(invalid.error).toMatch(/on or before/);
    }
    const advanced = journeyReducer(initial, {
      ...report,
      occurredAt: DEMO_CLOCK,
    });
    const rejected = journeyReducer(advanced, { type: "simulateAssessment" });
    expect(rejected.snapshot).toBe(advanced.snapshot);
    expect(rejected.error).toMatch(/conflicts/);
    expect(selectUnread(rejected.snapshot)).toEqual([]);
  });

  it("rejects duplicate reports while accepting a later assessment event", () => {
    const command = {
      type: "reportStage",
      applicationId: "A5",
      stage: "ASSESSMENT",
      occurredAt: "2027-01-04T15:00:00Z",
    } as const;
    const first = journeyReducer(initialState(), command);
    const duplicate = journeyReducer(first, {
      ...command,
      occurredAt: "2027-01-04T15:00:00.000Z",
    });
    expect(duplicate.snapshot).toBe(first.snapshot);
    expect(duplicate.error).toMatch(/already recorded/);
    const second = journeyReducer(first, {
      ...command,
      occurredAt: DEMO_CLOCK,
    });
    expect(second.error).toBeUndefined();
    expect(application(second, "A5").events).toHaveLength(3);
  });

  it("marks a specific notice read and handles an unknown notice", () => {
    const updated = journeyReducer(initialState(), {
      type: "simulateAssessment",
    });
    const read = journeyReducer(updated, {
      type: "readNotice",
      notificationId: "notice-demo-oa-1",
    });
    expect(read.snapshot.notifications[0]?.readAt).toBe(DEMO_CLOCK);
    expect(selectUnread(read.snapshot)).toEqual([]);
    expect(read.snapshot.applications).toBe(updated.snapshot.applications);
    expect(
      journeyReducer(updated, { type: "readAllNotices" }).snapshot,
    ).toEqual(read.snapshot);
    const invalid = journeyReducer(updated, {
      type: "readNotice",
      notificationId: "missing",
    });
    expect(invalid.snapshot).toBe(updated.snapshot);
    expect(invalid.error).toMatch(/unavailable/);
  });
});
