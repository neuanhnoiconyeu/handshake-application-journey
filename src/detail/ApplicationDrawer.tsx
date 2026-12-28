import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { useJourney } from "../app/store";
import { latestEvent } from "../domain/selectors";
import { isTerminal } from "../domain/transitions";
import { stageSchema } from "../domain/types";
import type { Application, StageEvent } from "../domain/types";
import { StatusChip } from "../tracker/Tracker";
import { stageLabels } from "../tracker/trackerView";
import styles from "./ApplicationDrawer.module.css";

const timestamp = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "long",
});
const sourceLabels: Record<StageEvent["source"], string> = {
  system: "System",
  simulated_employer: "Simulated employer update",
  self_reported: "Self-reported student update",
};

function Time({ value }: { value: string }) {
  return <time dateTime={value}>{timestamp.format(new Date(value))}</time>;
}

function milestone(event: StageEvent) {
  return event.to === "INTERVIEW"
    ? `Interview · Round ${event.round ?? 1}`
    : stageLabels[event.to];
}

function ReportForm({ application }: { application: Application }) {
  const { dispatch, error, snapshot } = useJourney();
  const [stage, setStage] = useState("");
  const [submittedAtCount, setSubmittedAtCount] = useState<number>();
  const saved =
    submittedAtCount !== undefined &&
    application.events.length > submittedAtCount;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const parsed = stageSchema.safeParse(stage);
    if (!parsed.success) return;
    const value = String(values.get("occurredAt"));
    const occurredAt = new Date(`${value}Z`);
    if (Number.isNaN(occurredAt.getTime())) return;
    if (isTerminal(parsed.data)) {
      event.currentTarget.closest("section")?.querySelector("h3")?.focus();
    }
    setSubmittedAtCount(application.events.length);
    dispatch({
      type: "reportStage",
      applicationId: application.id,
      stage: parsed.data,
      occurredAt: occurredAt.toISOString(),
      ...(parsed.data === "INTERVIEW"
        ? { round: Number(values.get("round")) }
        : {}),
    });
  }

  if (isTerminal(latestEvent(application).to)) {
    return (
      <>
        <p>
          This application is closed. Its recorded history is available above.
        </p>
        {saved && <p role="status">Stage update recorded.</p>}
      </>
    );
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <p>
        Record a fictional update received outside the prototype. It will be
        labeled self-reported.
      </p>
      <label>
        Recruitment stage
        <select
          required
          value={stage}
          onChange={(event) => {
            setStage(event.currentTarget.value);
            setSubmittedAtCount(undefined);
          }}
        >
          <option value="">Choose a stage</option>
          {stageSchema.options
            .filter((option) => option !== "SAVED")
            .map((option) => (
              <option key={option} value={option}>
                {stageLabels[option]}
              </option>
            ))}
        </select>
      </label>
      {stage === "INTERVIEW" && (
        <label>
          Interview round
          <input
            name="round"
            type="number"
            required
            min={1}
            step={1}
            defaultValue={
              Math.max(
                0,
                ...application.events
                  .filter((event) => event.to === "INTERVIEW")
                  .map((event) => event.round ?? 1),
              ) + 1
            }
          />
        </label>
      )}
      <label>
        Update date and time (UTC)
        <input
          required
          type="datetime-local"
          name="occurredAt"
          step={1}
          defaultValue={new Date(snapshot.demoClock).toISOString().slice(0, 19)}
        />
      </label>
      <button className={styles.button} type="submit">
        Record update
      </button>
      {submittedAtCount !== undefined &&
        (saved ? (
          <p role="status">Stage update recorded.</p>
        ) : (
          error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )
        ))}
    </form>
  );
}

export function ApplicationDrawer({
  request,
}: {
  request: { id: string; trigger: HTMLButtonElement; sequence: number };
}) {
  const { snapshot, dispatch } = useJourney();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const actionsHeading = useRef<HTMLHeadingElement>(null);
  const backdropDown = useRef(false);
  const application = snapshot.applications.find(({ id }) => id === request.id);
  const employer = snapshot.employers.find(
    ({ id }) => id === application?.employerId,
  );
  const current = application ? latestEvent(application) : undefined;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!element.open) element.showModal();
    element.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [request]);

  function trapTab(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const controls = [
      ...event.currentTarget.querySelectorAll<HTMLElement>(
        "button:not(:disabled), input:not(:disabled), select:not(:disabled)",
      ),
    ];
    const first = controls[0];
    const last = controls.at(-1);
    const active = document.activeElement;
    if (
      (event.shiftKey && (active === heading.current || active === first)) ||
      (!event.shiftKey && active === last)
    ) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  return (
    <dialog
      ref={dialog}
      className={styles.drawer}
      aria-labelledby="detail-heading"
      onKeyDown={trapTab}
      onPointerDown={(event) => {
        backdropDown.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (backdropDown.current && event.target === event.currentTarget)
          dialog.current?.close();
        backdropDown.current = false;
      }}
      onClose={() => {
        if (dialog.current?.open) return;
        const target = request.trigger.isConnected
          ? request.trigger
          : document.getElementById("applications-heading");
        target?.focus({ preventScroll: true });
      }}
    >
      <div className={styles.panel} key={request.sequence}>
        <header className={styles.header}>
          <p>
            {employer?.displayName ??
              (application ? "Unknown employer" : "Application details")}
          </p>
          <button
            className={styles.button}
            type="button"
            onClick={() => dialog.current?.close()}
          >
            Close
          </button>
          <h2 id="detail-heading" ref={heading} tabIndex={-1}>
            {application?.role ?? "Application unavailable"}
          </h2>
          {application && <p>{application.location}</p>}
          <p className={styles.disclosure}>Prototype with made-up data</p>
        </header>
        {application && current ? (
          <>
            <section className={styles.section} aria-labelledby="detail-stage">
              <h3 id="detail-stage">Current stage</h3>
              <StatusChip stage={current.to} />
              {isTerminal(current.to) && (
                <span className={styles.closed}>Closed</span>
              )}
              <p>
                {sourceLabels[current.source]} · Last updated{" "}
                <Time value={current.occurredAt} />
              </p>
            </section>
            <section
              className={styles.section}
              aria-labelledby="detail-actions"
            >
              <h3 id="detail-actions" ref={actionsHeading} tabIndex={-1}>
                Next actions
              </h3>
              <div aria-live="polite">
                {application.actions.length === 0 ? (
                  <p>No action recorded.</p>
                ) : (
                  <ul className={styles.actions}>
                    {application.actions.map((action) => (
                      <li key={action.id}>
                        <strong>{action.title}</strong>
                        {action.dueAt && (
                          <p>
                            Due <Time value={action.dueAt} />
                          </p>
                        )}
                        {action.state === "open" ? (
                          <button
                            className={styles.button}
                            type="button"
                            onClick={() => {
                              actionsHeading.current?.focus();
                              dispatch({
                                type: "completeAction",
                                applicationId: application.id,
                                actionId: action.id,
                              });
                            }}
                          >
                            Mark complete
                            <span className="visuallyHidden">
                              : {action.title}
                            </span>
                          </button>
                        ) : (
                          <p>
                            {action.state === "completed"
                              ? "Completed"
                              : "Cancelled"}
                            {action.completedAt && (
                              <>
                                {" "}
                                · <Time value={action.completedAt} />
                              </>
                            )}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
            <section
              className={styles.section}
              aria-labelledby="detail-progress"
            >
              <h3 id="detail-progress">Recruitment progress</h3>
              <ol className={styles.milestones}>
                {application.events.map((event) => (
                  <li
                    key={event.id}
                    aria-current={event.id === current.id ? "step" : undefined}
                  >
                    {milestone(event)}
                    {event.id === current.id && <span>Current</span>}
                  </li>
                ))}
              </ol>
            </section>
            <section
              className={styles.section}
              aria-labelledby="detail-history"
            >
              <h3 id="detail-history">Application history</h3>
              <ol className={styles.history}>
                {application.events.map((event) => (
                  <li key={event.id}>
                    <strong>
                      {event.from && <>{stageLabels[event.from]} → </>}
                      {milestone(event)}
                    </strong>
                    <p>
                      <Time value={event.occurredAt} /> ·{" "}
                      {sourceLabels[event.source]}
                    </p>
                    {event.note && <p>{event.note}</p>}
                  </li>
                ))}
              </ol>
            </section>
            <section className={styles.section} aria-labelledby="detail-report">
              <h3 id="detail-report" tabIndex={-1}>
                Record a stage update
              </h3>
              <ReportForm application={application} />
            </section>
          </>
        ) : (
          <p className={styles.section}>
            Close this view and choose an application from the tracker.
          </p>
        )}
      </div>
    </dialog>
  );
}
