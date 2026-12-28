import { describe, expect, it } from "vitest";
import { readRoute } from "../src/app/routes";
import { createSeed } from "../src/data/seed";
import {
  loadSnapshot,
  persistSnapshot,
  STORAGE_KEY,
} from "../src/data/storage";
import { journeyReducer } from "../src/domain/reducer";
import type { JourneyState } from "../src/domain/reducer";
import {
  deriveStage,
  resolveApplication,
  selectDueReminders,
  selectNotifications,
  selectUnread,
} from "../src/domain/selectors";

function initialState(): JourneyState {
  return { snapshot: createSeed(), error: undefined, persistence: "save" };
}

describe("application notifications", () => {
  it("adds the event, action and notice atomically and deduplicates replay", () => {
    const initial = initialState();
    const simulated = journeyReducer(initial, { type: "simulateAssessment" });
    const [item] = selectNotifications(simulated.snapshot, "application");
    expect(item?.notice).toMatchObject({
      applicationId: "A1",
      eventId: "evt-demo-oa-1",
    });
    expect(item?.event?.to).toBe("ASSESSMENT");
    expect(item?.action).toMatchObject({
      relatedEventId: item?.event?.id,
      dueAt: "2027-01-08T17:00:00Z",
      state: "open",
    });
    expect(selectUnread(simulated.snapshot)).toHaveLength(1);
    expect(journeyReducer(simulated, { type: "simulateAssessment" })).toBe(
      simulated,
    );
    expect(initial.snapshot.notifications).toHaveLength(0);
  });

  it("marks one and then all without changing application data or removing read items", () => {
    const simulated = journeyReducer(initialState(), {
      type: "simulateAssessment",
    });
    const [notice] = simulated.snapshot.notifications;
    if (!notice) throw new Error("Missing simulated notice");
    const withSecond: JourneyState = {
      ...simulated,
      snapshot: {
        ...simulated.snapshot,
        notifications: [
          ...simulated.snapshot.notifications,
          { ...notice, id: "second" },
        ],
      },
    };
    const read = journeyReducer(withSecond, {
      type: "readNotice",
      notificationId: notice.id,
    });
    expect(selectUnread(read.snapshot).map(({ id }) => id)).toEqual(["second"]);
    expect(read.snapshot.notifications[0]?.readAt).toBe(
      read.snapshot.demoClock,
    );
    expect(read.snapshot.applications).toBe(withSecond.snapshot.applications);
    expect(selectNotifications(read.snapshot, "all")).toHaveLength(2);
    expect(selectNotifications(read.snapshot, "unread")).toHaveLength(1);
    const all = journeyReducer(read, { type: "readAllNotices" });
    expect(selectUnread(all.snapshot)).toEqual([]);
    expect(all.snapshot.applications).toBe(read.snapshot.applications);
    expect(journeyReducer(all, { type: "readAllNotices" })).toBe(all);
  });

  it("validates a deep link and leaves an unresolved notice unread", () => {
    const simulated = journeyReducer(initialState(), {
      type: "simulateAssessment",
    });
    const [notice] = simulated.snapshot.notifications;
    if (!notice) throw new Error("Missing simulated notice");
    const state = {
      ...simulated,
      snapshot: {
        ...simulated.snapshot,
        notifications: [{ ...notice, applicationId: "missing" }],
      },
    };
    expect(readRoute("#application/A1")).toEqual({
      screen: "tracker",
      applicationId: "A1",
    });
    expect(readRoute("#application/%")).toEqual({
      screen: "tracker",
      applicationId: "",
    });
    expect(readRoute("#notifications")).toEqual({ screen: "notifications" });
    expect(resolveApplication(state.snapshot, "missing")).toBeUndefined();
    expect(
      selectNotifications(state.snapshot, "all")[0]?.application,
    ).toBeUndefined();
    const rejected = journeyReducer(state, {
      type: "readNotice",
      notificationId: notice.id,
    });
    expect(rejected.snapshot).toBe(state.snapshot);
    expect(rejected.error).toMatch(/unavailable/);
  });
});

describe("local follow-up", () => {
  it("validates, edits, surfaces one due item across repeated reads, then completes it", () => {
    const initial = initialState();
    const schedule = (state: JourneyState, date: string) =>
      journeyReducer(state, {
        type: "scheduleReminder",
        applicationId: "A1",
        date,
      });
    const invalid = schedule(initial, "2027-01-05");
    expect(invalid.snapshot).toBe(initial.snapshot);
    expect(invalid.error).toMatch(/after the current/);
    const scheduled = schedule(initial, "2027-01-07");
    const edited = schedule(scheduled, "2027-01-06");
    expect(scheduled.snapshot.applications[0]?.reminder?.id).toBe(
      edited.snapshot.applications[0]?.reminder?.id,
    );
    expect(schedule(edited, "2027-01-06").snapshot).toBe(edited.snapshot);
    expect(selectDueReminders(edited.snapshot)).toHaveLength(0);
    const due = journeyReducer(edited, { type: "advanceDemoDay" });
    expect(selectDueReminders(due.snapshot)).toMatchObject([
      { overdue: false },
    ]);
    const overdue = journeyReducer(due, { type: "advanceDemoDay" });
    expect(selectDueReminders(overdue.snapshot)).toMatchObject([
      { overdue: true },
    ]);
    expect(selectDueReminders(overdue.snapshot)).toEqual(
      selectDueReminders(overdue.snapshot),
    );
    expect(overdue.snapshot.notifications).toHaveLength(0);
    const done = journeyReducer(overdue, {
      type: "finishReminder",
      applicationId: "A1",
      state: "completed",
    });
    expect(selectDueReminders(done.snapshot)).toHaveLength(0);
    const application = resolveApplication(done.snapshot, "A1");
    expect(application?.reminder?.state).toBe("completed");
    expect(application && deriveStage(application)).toBe("REVIEW");
    expect(application?.events).toBe(
      scheduled.snapshot.applications[0]?.events,
    );
  });

  it("persists a read notice and reminder cancellation, then resets only the prototype key", () => {
    const storage = new Map<string, string>([["unrelated", "keep"]]);
    const adapter = {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
    };
    const initial = initialState();
    const commands = [
      { type: "simulateAssessment" },
      { type: "readAllNotices" },
      { type: "scheduleReminder", applicationId: "A1", date: "2027-01-07" },
      { type: "finishReminder", applicationId: "A1", state: "dismissed" },
    ] as const;
    const updated = commands.reduce(
      (state, command) => journeyReducer(state, command),
      initial,
    );
    expect(
      persistSnapshot(adapter, updated.snapshot, updated.persistence),
    ).toBe(true);
    const loaded = loadSnapshot(adapter);
    expect(loaded.status).toBe("ready");
    expect(selectUnread(loaded.snapshot)).toHaveLength(0);
    expect(resolveApplication(loaded.snapshot, "A1")?.reminder?.state).toBe(
      "dismissed",
    );
    const reset = journeyReducer(updated, { type: "reset" });
    expect(persistSnapshot(adapter, reset.snapshot, reset.persistence)).toBe(
      true,
    );
    expect(storage.has(STORAGE_KEY)).toBe(false);
    expect(storage.get("unrelated")).toBe("keep");
    expect(loadSnapshot(adapter).snapshot).toEqual(initial.snapshot);
  });
});
