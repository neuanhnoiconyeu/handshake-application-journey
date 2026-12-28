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

export type NoticeFilter = "all" | "application" | "unread";

export function resolveApplication(snapshot: Snapshot, applicationId: string) {
  return snapshot.applications.find(({ id }) => id === applicationId);
}

export function selectNotifications(snapshot: Snapshot, filter: NoticeFilter) {
  return snapshot.notifications
    .filter(
      (notice) =>
        filter === "all" ||
        (filter === "unread"
          ? notice.readAt === undefined
          : notice.category === filter),
    )
    .sort(
      (first, second) =>
        Date.parse(second.createdAt) - Date.parse(first.createdAt),
    )
    .map((notice) => {
      const application = resolveApplication(snapshot, notice.applicationId);
      return {
        notice,
        application,
        employer: snapshot.employers.find(
          ({ id }) => id === application?.employerId,
        ),
        event: application?.events.find(({ id }) => id === notice.eventId),
        action: application?.actions.find(
          ({ relatedEventId }) => relatedEventId === notice.eventId,
        ),
      };
    });
}

export function selectDueReminders(snapshot: Snapshot) {
  return snapshot.applications
    .flatMap((application) => {
      const reminder = application.reminder;
      if (
        reminder?.state !== "scheduled" ||
        Date.parse(reminder.dueAt) > Date.parse(snapshot.demoClock)
      )
        return [];
      return [
        {
          application,
          reminder,
          employer: snapshot.employers.find(
            ({ id }) => id === application.employerId,
          ),
          overdue:
            reminder.dueAt.slice(0, 10) < snapshot.demoClock.slice(0, 10),
        },
      ];
    })
    .sort(
      (first, second) =>
        Date.parse(first.reminder.dueAt) - Date.parse(second.reminder.dueAt),
    );
}

export function selectActionNeeded(snapshot: Snapshot) {
  return snapshot.applications.filter(
    (application) =>
      !isTerminal(deriveStage(application)) &&
      application.actions.some(({ state }) => state === "open"),
  );
}
