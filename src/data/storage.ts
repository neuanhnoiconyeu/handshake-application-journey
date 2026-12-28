import { isTerminal, transitionProblem } from "../domain/transitions";
import { snapshotSchema } from "../domain/types";
import type { Snapshot, StageEvent } from "../domain/types";
import { createSeed } from "./seed";

export const STORAGE_KEY = "application-journey:v1";

export type SnapshotStorage = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;
export type StorageStatus = "ready" | "invalid" | "unavailable";

export function getBrowserStorage(): SnapshotStorage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

function hasValidReferences(snapshot: Snapshot): boolean {
  const ids = new Set<string>();
  const eventOwners = new Map<string, string>();
  const scenarioKeys = new Set<string>();
  const notifiedEvents = new Set<string>();
  const employerIds = new Set(snapshot.employers.map(({ id }) => id));
  const clock = Date.parse(snapshot.demoClock);

  function register(id: string): boolean {
    if (ids.has(id)) return false;
    ids.add(id);
    return true;
  }

  if (!snapshot.employers.every(({ id }) => register(id))) return false;

  for (const application of snapshot.applications) {
    if (!register(application.id) || !employerIds.has(application.employerId))
      return false;

    const history: StageEvent[] = [];
    for (const event of application.events) {
      const time = Date.parse(event.occurredAt);
      if (
        !register(event.id) ||
        event.applicationId !== application.id ||
        time < Date.parse(application.createdAt) ||
        time > clock ||
        transitionProblem(history, event)
      ) {
        return false;
      }
      if (event.scenarioKey) {
        if (
          scenarioKeys.has(event.scenarioKey) ||
          event.source !== "simulated_employer"
        ) {
          return false;
        }
        scenarioKeys.add(event.scenarioKey);
      }
      eventOwners.set(event.id, application.id);
      history.push(event);
    }

    const latest = history.at(-1);
    for (const action of application.actions) {
      if (
        !register(action.id) ||
        action.applicationId !== application.id ||
        eventOwners.get(action.relatedEventId) !== application.id ||
        (latest && isTerminal(latest.to) && action.state === "open") ||
        (action.state === "completed") !== (action.completedAt !== undefined)
      ) {
        return false;
      }
    }

    const reminder = application.reminder;
    if (
      reminder &&
      (!register(reminder.id) || reminder.applicationId !== application.id)
    ) {
      return false;
    }
  }

  for (const notice of snapshot.notifications) {
    if (
      !register(notice.id) ||
      eventOwners.get(notice.eventId) !== notice.applicationId ||
      notifiedEvents.has(notice.eventId)
    ) {
      return false;
    }
    notifiedEvents.add(notice.eventId);
  }

  const processed = new Set(snapshot.processedScenarioKeys);
  return (
    processed.size === snapshot.processedScenarioKeys.length &&
    processed.size === scenarioKeys.size &&
    [...processed].every((key) => scenarioKeys.has(key))
  );
}

export function loadSnapshot(storage: SnapshotStorage | undefined): {
  snapshot: Snapshot;
  status: StorageStatus;
} {
  if (!storage) return { snapshot: createSeed(), status: "unavailable" };

  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { snapshot: createSeed(), status: "unavailable" };
  }
  if (raw === null) return { snapshot: createSeed(), status: "ready" };

  try {
    const candidate = snapshotSchema.safeParse(JSON.parse(raw));
    if (candidate.success && hasValidReferences(candidate.data)) {
      return { snapshot: candidate.data, status: "ready" };
    }
  } catch {
    // Malformed JSON falls back to the seed without overwriting the original value.
  }
  return { snapshot: createSeed(), status: "invalid" };
}

export function persistSnapshot(
  storage: SnapshotStorage | undefined,
  snapshot: Snapshot,
  mode: "save" | "reset",
): boolean {
  if (!storage) return false;
  try {
    if (mode === "reset") storage.removeItem(STORAGE_KEY);
    else storage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}
