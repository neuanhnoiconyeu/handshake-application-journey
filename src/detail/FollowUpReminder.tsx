import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useJourney } from "../app/store";
import { deriveStage } from "../domain/selectors";
import { isTerminal } from "../domain/transitions";
import type { Application } from "../domain/types";
import { Icon } from "../ui/Icon";
import styles from "./ApplicationDrawer.module.css";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function FollowUpReminder({
  application,
}: {
  application: Application;
}) {
  const { snapshot, dispatch, error } = useJourney();
  const [expanded, setExpanded] = useState(false);
  const [requestedDate, setRequestedDate] = useState<string>();
  const toggle = useRef<HTMLButtonElement>(null);
  const reminder = application.reminder;
  const closed = isTerminal(deriveStage(application));
  const scheduled = reminder?.state === "scheduled";
  const date = reminder?.dueAt.slice(0, 10);
  const today = snapshot.demoClock.slice(0, 10);
  const state =
    scheduled && date
      ? date < today
        ? "Overdue"
        : date === today
          ? "Due today"
          : "Scheduled"
      : reminder?.state === "completed"
        ? "Reminder completed"
        : reminder?.state === "dismissed"
          ? "Reminder cancelled"
          : "No reminder set";
  const saved =
    requestedDate !== undefined && scheduled && date === requestedDate;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const selected = String(values.get("reminder-date"));
    setRequestedDate(selected);
    dispatch({
      type: "scheduleReminder",
      applicationId: application.id,
      date: selected,
    });
  }

  function finish(state: "completed" | "dismissed") {
    setRequestedDate(undefined);
    toggle.current?.focus();
    dispatch({ type: "finishReminder", applicationId: application.id, state });
  }

  if (closed && !reminder) return null;

  return (
    <section className={styles.section} aria-labelledby="follow-up-heading">
      <h3 id="follow-up-heading" className="visuallyHidden">
        Follow-up reminder
      </h3>
      <button
        type="button"
        ref={toggle}
        className={styles.disclosureButton}
        aria-expanded={expanded}
        aria-controls="follow-up-fields"
        onClick={() => setExpanded(!expanded)}
      >
        <Icon name="clock" size={17} />
        <span>Follow-up reminder</span>
        <small>
          {scheduled
            ? state
            : reminder?.state === "completed"
              ? "Completed"
              : reminder?.state === "dismissed"
                ? "Cancelled"
                : ""}
        </small>
        <Icon name="chevron" size={16} />
      </button>
      <div
        id="follow-up-fields"
        className={styles.formReveal}
        data-expanded={expanded}
        inert={!expanded}
        aria-hidden={!expanded}
      >
        <div className={styles.formClip}>
          <div className={styles.form}>
            <p>
              Reminders appear in this prototype while it’s open. Dates use UTC.
            </p>
            <p aria-live="polite" aria-atomic="true">
              <strong>{state}</strong>
              {scheduled && reminder && (
                <>
                  {" "}
                  ·{" "}
                  <time dateTime={reminder.dueAt}>
                    {dateFormat.format(new Date(reminder.dueAt))}
                  </time>{" "}
                  UTC
                </>
              )}
              {saved && <> · Reminder saved</>}
            </p>
            {!closed && (
              <form className={styles.reminderForm} onSubmit={save}>
                <label>
                  Reminder date (UTC)
                  <input
                    key={date}
                    name="reminder-date"
                    type="date"
                    required
                    defaultValue={scheduled ? date : undefined}
                    aria-describedby={
                      requestedDate && !saved && error
                        ? "follow-up-error"
                        : undefined
                    }
                  />
                </label>
                <button className={styles.button} type="submit">
                  {scheduled ? "Save new date" : "Set reminder"}
                </button>
                {requestedDate && !saved && error && (
                  <p className={styles.error} role="alert" id="follow-up-error">
                    {error}
                  </p>
                )}
              </form>
            )}
            {scheduled && (
              <div className={styles.reminderActions}>
                <button
                  type="button"
                  className={styles.button}
                  onClick={() => finish("dismissed")}
                >
                  Cancel reminder
                </button>
                {date && date <= today && (
                  <button
                    type="button"
                    className={styles.button}
                    onClick={() => finish("completed")}
                  >
                    Mark reminder done
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
