import { assessmentScenario } from "../data/scenarios";
import { createSeed } from "../data/seed";
import { deriveStage, resolveApplication } from "./selectors";
import { isTerminal, transitionProblem } from "./transitions";
import { stageSchema, timestampSchema } from "./types";
import type { Application, Snapshot, Stage, StageEvent } from "./types";

export type JourneyCommand =
  | { type: "simulateAssessment" }
  | {
      type: "reportStage";
      applicationId: string;
      stage: Stage;
      occurredAt: string;
      round?: number;
    }
  | { type: "completeAction"; applicationId: string; actionId: string }
  | { type: "readNotice"; notificationId: string }
  | { type: "readAllNotices" }
  | { type: "scheduleReminder"; applicationId: string; date: string }
  | {
      type: "finishReminder";
      applicationId: string;
      state: "dismissed" | "completed";
    }
  | { type: "advanceDemoDay" }
  | { type: "reset" };

export type JourneyState = {
  snapshot: Snapshot;
  error: string | undefined;
  persistence: "save" | "reset";
};

function updated(state: JourneyState, snapshot: Snapshot): JourneyState {
  return { ...state, snapshot, error: undefined, persistence: "save" };
}

function rejected(state: JourneyState, error: string): JourneyState {
  return { ...state, error };
}

function replaceApplication(
  snapshot: Snapshot,
  application: Application,
): Snapshot {
  return {
    ...snapshot,
    applications: snapshot.applications.map((item) =>
      item.id === application.id ? application : item,
    ),
  };
}

function appendStage(application: Application, event: StageEvent): Application {
  return {
    ...application,
    events: [...application.events, event],
    actions: application.actions.map((action) =>
      action.state === "open" && isTerminal(event.to)
        ? { ...action, state: "cancelled" }
        : action,
    ),
  };
}

export function journeyReducer(
  state: JourneyState,
  command: JourneyCommand,
): JourneyState {
  const { snapshot } = state;

  switch (command.type) {
    case "reset":
      return { snapshot: createSeed(), error: undefined, persistence: "reset" };

    case "simulateAssessment": {
      const { key, event, action, notice } = assessmentScenario;
      if (snapshot.processedScenarioKeys.includes(key)) return state;

      const application = snapshot.applications.find(
        ({ id }) => id === event.applicationId,
      );
      if (!application) return rejected(state, "Application unavailable.");
      const problem = transitionProblem(application.events, event);
      if (problem) return rejected(state, problem);

      return updated(state, {
        ...replaceApplication(snapshot, {
          ...appendStage(application, event),
          actions: [...application.actions, { ...action }],
        }),
        processedScenarioKeys: [...snapshot.processedScenarioKeys, key],
        notifications: [
          ...snapshot.notifications,
          {
            ...notice,
            category: "application",
            applicationId: application.id,
            eventId: event.id,
            createdAt: event.occurredAt,
          },
        ],
      });
    }

    case "reportStage": {
      const application = snapshot.applications.find(
        ({ id }) => id === command.applicationId,
      );
      if (!application) return rejected(state, "Application unavailable.");
      if (
        !stageSchema.safeParse(command.stage).success ||
        !timestampSchema.safeParse(command.occurredAt).success ||
        Date.parse(command.occurredAt) > Date.parse(snapshot.demoClock)
      ) {
        return rejected(
          state,
          "Choose a valid stage and a time on or before the demo clock.",
        );
      }

      const event: StageEvent = {
        id: `report-${application.id}-${application.events.length}`,
        applicationId: application.id,
        from: deriveStage(application),
        to: command.stage,
        source: "self_reported",
        round: command.round ?? (command.stage === "INTERVIEW" ? 1 : undefined),
        occurredAt: command.occurredAt,
      };
      const problem = transitionProblem(application.events, event);
      if (problem) return rejected(state, problem);

      if (
        application.events.some(
          (prior) =>
            prior.source === event.source &&
            prior.to === event.to &&
            prior.round === event.round &&
            Date.parse(prior.occurredAt) === Date.parse(event.occurredAt),
        )
      ) {
        return rejected(
          state,
          "This self-reported update is already recorded.",
        );
      }

      return updated(
        state,
        replaceApplication(snapshot, appendStage(application, event)),
      );
    }

    case "completeAction": {
      const application = snapshot.applications.find(
        ({ id }) => id === command.applicationId,
      );
      const action = application?.actions.find(
        ({ id }) => id === command.actionId,
      );
      if (!application || !action || action.state !== "open") {
        return rejected(state, "This action is unavailable.");
      }

      return updated(
        state,
        replaceApplication(snapshot, {
          ...application,
          actions: application.actions.map((item) =>
            item.id === action.id
              ? { ...item, state: "completed", completedAt: snapshot.demoClock }
              : item,
          ),
        }),
      );
    }

    case "readNotice":
    case "readAllNotices": {
      if (command.type === "readNotice") {
        const notice = snapshot.notifications.find(
          ({ id }) => id === command.notificationId,
        );
        if (!notice || !resolveApplication(snapshot, notice.applicationId)) {
          return rejected(
            state,
            "The application for this notification is unavailable.",
          );
        }
      }

      const notifications = snapshot.notifications.map((notice) => {
        const matches =
          command.type === "readAllNotices" ||
          notice.id === command.notificationId;
        return matches && notice.readAt === undefined
          ? { ...notice, readAt: snapshot.demoClock }
          : notice;
      });
      return notifications.every(
        (notice, index) => notice === snapshot.notifications[index],
      )
        ? state
        : updated(state, { ...snapshot, notifications });
    }

    case "scheduleReminder": {
      const application = resolveApplication(snapshot, command.applicationId);
      if (!application || isTerminal(deriveStage(application))) {
        return rejected(
          state,
          "A reminder cannot be scheduled for this application.",
        );
      }
      const dueAt = `${command.date}T00:00:00Z`;
      if (
        !timestampSchema.safeParse(dueAt).success ||
        Date.parse(dueAt) <= Date.parse(snapshot.demoClock)
      ) {
        return rejected(
          state,
          "Choose a date after the current demo date (UTC).",
        );
      }
      const reminder = application.reminder;
      if (reminder?.state === "scheduled" && reminder.dueAt === dueAt) {
        return updated(state, snapshot);
      }
      return updated(
        state,
        replaceApplication(snapshot, {
          ...application,
          reminder: {
            id: reminder?.id ?? `reminder-${application.id}`,
            applicationId: application.id,
            dueAt,
            createdAt:
              reminder?.state === "scheduled"
                ? reminder.createdAt
                : snapshot.demoClock,
            source: "self_reported",
            state: "scheduled",
          },
        }),
      );
    }

    case "finishReminder": {
      const application = resolveApplication(snapshot, command.applicationId);
      if (!application || application.reminder?.state !== "scheduled") {
        return rejected(
          state,
          "There is no scheduled reminder for this application.",
        );
      }
      return updated(
        state,
        replaceApplication(snapshot, {
          ...application,
          reminder: { ...application.reminder, state: command.state },
        }),
      );
    }

    case "advanceDemoDay": {
      const next = new Date(Date.parse(snapshot.demoClock) + 86_400_000);
      const demoClock = Number.isFinite(next.getTime())
        ? next.toISOString()
        : undefined;
      if (!demoClock || !timestampSchema.safeParse(demoClock).success) {
        return rejected(state, "The demo clock cannot advance further.");
      }
      return updated(state, { ...snapshot, demoClock });
    }
  }
}
