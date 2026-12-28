import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useJourney } from "../app/store";
import { latestEvent } from "../domain/selectors";
import { isTerminal } from "../domain/transitions";
import { stageSchema } from "../domain/types";
import type { Application, Stage } from "../domain/types";
import { StatusChip } from "../tracker/Tracker";
import { stageLabels } from "../tracker/trackerView";
import { Icon } from "../ui/Icon";
import { SelectControl } from "../ui/SelectControl";
import { settle } from "../ui/motion";
import {
  ActionCards,
  ActivityFeed,
  DateLabel,
  Milestones,
  sourceLabels,
} from "./DrawerContent";
import styles from "./ApplicationDrawer.module.css";
import { FollowUpReminder } from "./FollowUpReminder";

const reportStages = stageSchema.options
  .filter((stage) => stage !== "SAVED")
  .map((stage) => ({ value: stage, label: stageLabels[stage] }));

function drawerPart(
  reduced: boolean | null,
  delay: number,
  y: number,
  preset: "standard" | "emphasized" = "standard",
) {
  return {
    initial: reduced ? (false as const) : { opacity: 0.88, y },
    animate: { opacity: 1, y: 0 },
    transition: reduced ? { duration: 0 } : settle(preset, delay),
  };
}

function ReportForm({ application }: { application: Application }) {
  const { dispatch, error, snapshot } = useJourney();
  const [expanded, setExpanded] = useState(false);
  const [stage, setStage] = useState<Stage | "">("");
  const [stageMissing, setStageMissing] = useState(false);
  const [submittedAtCount, setSubmittedAtCount] = useState<number>();
  const saved =
    submittedAtCount !== undefined &&
    application.events.length > submittedAtCount;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const parsed = stageSchema.safeParse(stage);
    if (!parsed.success) {
      setStageMissing(true);
      document.getElementById("report-stage")?.focus();
      return;
    }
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
    return saved ? <p role="status">Stage update recorded.</p> : null;
  }

  return (
    <>
      <button
        type="button"
        className={styles.disclosureButton}
        aria-expanded={expanded}
        aria-controls="detail-report-fields"
        onClick={() => setExpanded(!expanded)}
      >
        <Icon name="edit" size={17} /> <span>Record a stage update</span>{" "}
        <Icon name="chevron" size={16} />
      </button>
      <div
        id="detail-report-fields"
        className={styles.formReveal}
        data-expanded={expanded}
        inert={!expanded}
        aria-hidden={!expanded}
      >
        <div className={styles.formClip}>
          <form className={styles.form} onSubmit={submit}>
            <p>
              Record a fictional update received outside the prototype. It will
              be labeled self-reported.
            </p>
            <label htmlFor="report-stage">Recruitment stage</label>
            <SelectControl
              label="Recruitment stage"
              id="report-stage"
              options={reportStages}
              value={stage}
              placeholder="Choose a stage"
              invalid={stageMissing}
              {...(stageMissing ? { describedBy: "report-stage-error" } : {})}
              onChange={(next) => {
                setStage(next);
                setStageMissing(false);
                setSubmittedAtCount(undefined);
              }}
            />
            {stageMissing && (
              <p className={styles.error} role="alert" id="report-stage-error">
                Choose a recruitment stage.
              </p>
            )}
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
                defaultValue={new Date(snapshot.demoClock)
                  .toISOString()
                  .slice(0, 19)}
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
        </div>
      </div>
    </>
  );
}

export function ApplicationDrawer({
  request,
  onDismiss,
}: {
  request: { id: string; trigger: HTMLButtonElement | null; sequence: number };
  onDismiss: () => void;
}) {
  const { snapshot, dispatch } = useJourney();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeControl = useRef<HTMLButtonElement>(null);
  const actionsHeading = useRef<HTMLHeadingElement>(null);
  const backdropDown = useRef(false);
  const application = snapshot.applications.find(({ id }) => id === request.id);
  const employer = snapshot.employers.find(
    ({ id }) => id === application?.employerId,
  );
  const current = application ? latestEvent(application) : undefined;
  const reduced = useReducedMotion();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!element.open) element.showModal();
    element.scrollTop = 0;
    closeControl.current?.focus({ preventScroll: true });
  }, [request]);

  function trapTab(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const controls = [
      ...event.currentTarget.querySelectorAll<HTMLElement>(
        "button:not(:disabled), input:not(:disabled), select:not(:disabled)",
      ),
    ].filter((control) => !control.closest("[inert]"));
    const first = controls[0];
    const last = controls.at(-1);
    const active = document.activeElement;
    if (
      (event.shiftKey && active === first) ||
      (!event.shiftKey && active === last)
    ) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  return (
    <m.dialog
      ref={dialog}
      layoutScroll
      layoutRoot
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
        const target = request.trigger?.isConnected
          ? request.trigger
          : document.getElementById("applications-heading");
        target?.focus({ preventScroll: true });
        onDismiss();
      }}
    >
      <div className={styles.panel} key={request.sequence}>
        <m.header className={styles.header} {...drawerPart(reduced, 0, 0)}>
          <div className={styles.identity}>
            <span className={styles.avatar} aria-hidden="true">
              {employer?.initials ?? <Icon name="jobs" size={24} />}
            </span>
            <div className={styles.identityText}>
              <h2 id="detail-heading">
                {application?.role ?? "Application unavailable"}
              </h2>
              <p>
                {employer?.displayName ??
                  (application ? "Unknown employer" : "Application details")}
              </p>
              {application && (
                <p className={styles.location}>
                  <Icon name="pin" size={13} />
                  {application.location}
                </p>
              )}
            </div>
            <button
              ref={closeControl}
              className={styles.close}
              aria-label="Close"
              type="button"
              onClick={() => dialog.current?.close()}
            >
              <Icon name="close" size={21} />
            </button>
          </div>
          {current && (
            <section
              className={styles.stageSummary}
              aria-labelledby="detail-stage"
            >
              <h3 id="detail-stage" className="visuallyHidden">
                Current stage
              </h3>
              <div className={styles.stageLine}>
                <StatusChip stage={current.to} />
                {isTerminal(current.to) && <span>Closed</span>}
                <span>
                  Updated <DateLabel value={current.occurredAt} />
                </span>
              </div>
              <p>{sourceLabels[current.source]}</p>
            </section>
          )}
          <p className={styles.disclosure}>
            <Icon name="info" size={13} />
            Prototype with made-up data
          </p>
        </m.header>
        {application && current ? (
          <div className={styles.content}>
            <m.section
              className={styles.section}
              aria-labelledby="detail-actions"
              {...drawerPart(reduced, 0.045, 4)}
            >
              <h3 id="detail-actions" ref={actionsHeading} tabIndex={-1}>
                Next actions
              </h3>
              <div aria-live="polite">
                <ActionCards
                  actions={application.actions}
                  closed={isTerminal(current.to)}
                  onComplete={(actionId) => {
                    actionsHeading.current?.focus();
                    dispatch({
                      type: "completeAction",
                      applicationId: application.id,
                      actionId,
                    });
                  }}
                />
              </div>
            </m.section>
            <m.section
              className={styles.section}
              aria-labelledby="detail-progress"
              {...drawerPart(reduced, 0.085, 5)}
            >
              <h3 id="detail-progress">Recruitment progress</h3>
              <Milestones events={application.events} />
            </m.section>
            <m.section
              className={styles.section}
              aria-labelledby="detail-history"
              {...drawerPart(reduced, 0.085, 5, "emphasized")}
            >
              <h3 id="detail-history">Application history</h3>
              <ActivityFeed events={application.events} />
            </m.section>
            <FollowUpReminder application={application} />
            <section className={styles.section} aria-labelledby="detail-report">
              <h3 id="detail-report" tabIndex={-1} className="visuallyHidden">
                Record a stage update
              </h3>
              <ReportForm application={application} />
            </section>
          </div>
        ) : (
          <p className={styles.section}>
            Close this view and choose an application from the tracker.
          </p>
        )}
      </div>
    </m.dialog>
  );
}
