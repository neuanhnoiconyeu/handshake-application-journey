import type { Application, Stage, StageEvent } from "../domain/types";
import { Icon } from "../ui/Icon";
import { stageLabels } from "../tracker/trackerView";
import styles from "./ApplicationDrawer.module.css";

const day = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});
const deadlineDay = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});
const clock = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

export const sourceLabels: Record<StageEvent["source"], string> = {
  system: "System",
  simulated_employer: "Simulated employer update",
  self_reported: "Self-reported student update",
};

export function DateLabel({
  value,
  deadline = false,
}: {
  value: string;
  deadline?: boolean;
}) {
  const date = new Date(value);
  return (
    <time dateTime={value}>
      {deadline
        ? `${deadlineDay.format(date)} · ${clock.format(date)}`
        : day.format(date)}
    </time>
  );
}

const stageIcons = {
  SAVED: "bookmark",
  APPLIED: "journey",
  REVIEW: "search",
  ASSESSMENT: "documents",
  INTERVIEW: "interview",
  OFFER: "offer",
  HIRED: "check",
  REJECTED: "close",
  WITHDRAWN: "close",
  OFFER_DECLINED: "close",
} as const satisfies Record<Stage, string>;

const eventTitles = {
  SAVED: "Saved the opportunity",
  APPLIED: "Application submitted",
  REVIEW: "Application moved to review",
  ASSESSMENT: "Moved to assessment",
  INTERVIEW: "Moved to interview",
  OFFER: "Offer recorded",
  HIRED: "Hired",
  REJECTED: "Application rejected",
  WITHDRAWN: "Application withdrawn",
  OFFER_DECLINED: "Offer declined",
} satisfies Record<Stage, string>;

const actionIcons = {
  assessment: "documents",
  interview: "interview",
  offer: "offer",
  follow_up: "clock",
} as const;

export function ActionCards({
  actions,
  onComplete,
  closed,
}: {
  actions: Application["actions"];
  onComplete: (id: string) => void;
  closed: boolean;
}) {
  if (actions.length === 0) {
    return (
      <div className={styles.emptyAction}>
        <span className={styles.actionIcon}>
          <Icon name="clock" size={18} />
        </span>
        <div>
          <strong>
            {closed ? "No further action" : "No action recorded."}
          </strong>
          <p>
            {closed
              ? "This application is closed."
              : "New tasks will appear here."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <ul className={styles.actions} role="list">
      {actions.map((action) => (
        <li
          className={styles.actionCard}
          data-state={action.state}
          key={action.id}
        >
          <span className={styles.actionIcon}>
            <Icon
              name={
                action.state === "completed"
                  ? "check"
                  : actionIcons[action.kind]
              }
              size={19}
            />
          </span>
          <div className={styles.actionCopy}>
            <strong>{action.title}</strong>
            {action.dueAt && (
              <p className={styles.deadline}>
                Due <DateLabel value={action.dueAt} deadline />
              </p>
            )}
            <p>{sourceLabels[action.source]}</p>
            {action.state !== "open" && (
              <p className={styles.actionState} key={action.state}>
                {action.state === "completed" ? "Completed" : "Cancelled"}
                {action.completedAt && (
                  <>
                    {" "}
                    · <DateLabel value={action.completedAt} />
                  </>
                )}
              </p>
            )}
          </div>
          {action.state === "open" && (
            <button
              type="button"
              className={styles.primary}
              onClick={() => onComplete(action.id)}
            >
              Mark complete
              <span className="visuallyHidden">: {action.title}</span>
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Milestones({ events }: { events: Application["events"] }) {
  return (
    <ol
      role="list"
      className={styles.milestones}
      data-compact={events.length <= 3}
    >
      {events.map((event, index) => {
        const current = index === events.length - 1;
        return (
          <li key={event.id} aria-current={current ? "step" : undefined}>
            <span className={styles.node} key={String(current)}>
              <Icon name={current ? stageIcons[event.to] : "check"} size={14} />
            </span>
            <span className={styles.milestoneName}>
              {event.to === "INTERVIEW"
                ? `Interview · Round ${event.round ?? 1}`
                : stageLabels[event.to]}
            </span>
            <DateLabel value={event.occurredAt} />
            <span className="visuallyHidden">
              {current ? "Current" : "Recorded"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function ActivityFeed({ events }: { events: Application["events"] }) {
  return (
    <ol role="list" className={styles.history}>
      {events.map((event) => (
        <li key={event.id}>
          <span className={styles.historyIcon}>
            <Icon name={stageIcons[event.to]} size={15} />
          </span>
          <div>
            <strong>
              {event.to === "INTERVIEW"
                ? `${event.from === "INTERVIEW" ? "Advanced to" : "Entered"} interview round ${event.round ?? 1}`
                : eventTitles[event.to]}
            </strong>
            <p>
              <DateLabel value={event.occurredAt} /> ·{" "}
              {sourceLabels[event.source]}
            </p>
            {event.note && <p>{event.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
