import { isTerminal } from "./transitions";
import type { Application, Snapshot } from "./types";

export function latestEvent(application: Application) {
  const event = application.events.at(-1);
  if (!event) throw new Error("An application requires a stage event.");
  return event;
}

export function deriveStage(application: Application) {
  return latestEvent(application).to;
}

export function selectUnread(snapshot: Snapshot) {
  return snapshot.notifications.filter(({ readAt }) => readAt === undefined);
}

export function selectActionNeeded(snapshot: Snapshot) {
  return snapshot.applications.filter(
    (application) =>
      !isTerminal(deriveStage(application)) &&
      application.actions.some(({ state }) => state === "open"),
  );
}
