import { assessmentScenario } from "../data/scenarios";
import { createSeed } from "../data/seed";
import { deriveStage } from "./selectors";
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
      if (
        command.type === "readNotice" &&
        !snapshot.notifications.some(({ id }) => id === command.notificationId)
      ) {
        return rejected(state, "Notification unavailable.");
      }

      const notifications = snapshot.notifications.map((notice) => {
        const matches =
          command.type === "readAllNotices" ||
          notice.id === command.notificationId;
        return matches && notice.readAt === undefined
          ? { ...notice, readAt: snapshot.demoClock }
          : notice;
      });
      return updated(state, { ...snapshot, notifications });
    }
  }
}
