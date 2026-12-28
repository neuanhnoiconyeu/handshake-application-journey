import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { Snapshot, Stage } from "../domain/types";
import { Icon } from "../ui/Icon";
import { SelectControl } from "../ui/SelectControl";
import { settle } from "../ui/motion";
import {
  defaultFilters,
  stageFilters,
  stageLabels,
  trackerView,
} from "./trackerView";
import type { TrackerRow } from "./trackerView";
import styles from "./Tracker.module.css";

const statusTones = {
  SAVED: "neutral",
  APPLIED: "blue",
  REVIEW: "teal",
  ASSESSMENT: "amber",
  INTERVIEW: "purple",
  OFFER: "teal",
  HIRED: "green",
  REJECTED: "red",
  WITHDRAWN: "neutral",
  OFFER_DECLINED: "red",
} satisfies Record<Stage, string>;

const date = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});
const deadline = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

export function StatusChip({ stage }: { stage: Stage }) {
  return (
    <span className={styles.statusChip} data-tone={statusTones[stage]}>
      {stageLabels[stage]}
    </span>
  );
}

function NextAction({
  row,
  demoClock,
}: {
  row: TrackerRow;
  demoClock: string;
}) {
  const { application, closed, latest, nextAction } = row;
  if (!nextAction) {
    let label = "Awaiting update";
    if (closed) label = "No further action";
    else if (latest.to === "SAVED") label = "Not yet applied";
    else if (application.actions.some(({ state }) => state === "completed"))
      label = "Action completed";
    return <span className={styles.secondary}>{label}</span>;
  }

  const dueAt = nextAction.dueAt;
  const overdue = dueAt && Date.parse(dueAt) < Date.parse(demoClock);
  return (
    <>
      <span className={styles.actionTitle}>{nextAction.title}</span>
      {dueAt && (
        <span className={styles.deadline} data-overdue={Boolean(overdue)}>
          <Icon name="clock" size={14} />
          <time dateTime={dueAt}>
            {overdue ? "Overdue · " : "Due "}
            {deadline.format(new Date(dueAt))}
          </time>
        </span>
      )}
    </>
  );
}

const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
] as const;

type OpenDetails = (id: string, trigger: HTMLButtonElement) => void;

function TrackerTable({
  rows,
  sort,
  demoClock,
  onOpenDetails,
  animateNew,
}: {
  rows: TrackerRow[];
  sort: "newest" | "oldest";
  demoClock: string;
  onOpenDetails: OpenDetails | undefined;
  animateNew: boolean;
}) {
  const reduced = useReducedMotion();
  const rowOrder = rows.map(({ application }) => application.id).join("|");
  return (
    <table
      className={styles.table}
      role="table"
      aria-label="Tracked applications"
    >
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col" className={styles.companyColumn}>
            Company
          </th>
          <th role="columnheader" scope="col" className={styles.roleColumn}>
            Role
          </th>
          <th role="columnheader" scope="col" className={styles.locationColumn}>
            Location
          </th>
          <th
            role="columnheader"
            scope="col"
            className={styles.updatedColumn}
            aria-sort={sort === "newest" ? "descending" : "ascending"}
          >
            Last updated
          </th>
          <th role="columnheader" scope="col" className={styles.stageColumn}>
            Stage
          </th>
          <th role="columnheader" scope="col" className={styles.nextColumn}>
            Next action
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((row) => {
          const { application, employer, latest } = row;
          return (
            <m.tr
              key={application.id}
              role="row"
              layout={reduced ? false : "position"}
              layoutDependency={rowOrder}
              initial={animateNew && !reduced ? { opacity: 0.82 } : false}
              animate={{ opacity: 1 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { ...settle("standard"), layout: settle("standard") }
              }
            >
              <th scope="row" role="rowheader" className={styles.company}>
                <span className={styles.companyWrap}>
                  <span aria-hidden="true" className={styles.companyTile}>
                    {employer?.initials ?? "—"}
                  </span>
                  <span>
                    {onOpenDetails ? (
                      <button
                        type="button"
                        className={styles.detailLink}
                        aria-haspopup="dialog"
                        aria-label={`View application for ${application.role} at ${employer?.displayName ?? "Unknown employer"}`}
                        onClick={(event) =>
                          onOpenDetails(application.id, event.currentTarget)
                        }
                      >
                        {employer?.displayName ?? "Unknown employer"}
                      </button>
                    ) : (
                      <span className={styles.companyName}>
                        {employer?.displayName ?? "Unknown employer"}
                      </span>
                    )}
                    <span className={styles.compactLocation}>
                      {application.location}
                    </span>
                  </span>
                </span>
              </th>
              <td role="cell" className={styles.role}>
                {application.role}
              </td>
              <td role="cell" className={styles.locationColumn}>
                {application.location}
              </td>
              <td role="cell" className={styles.updated}>
                <span aria-hidden="true" className={styles.cardLabel}>
                  Last updated
                </span>
                <time dateTime={latest.occurredAt}>
                  {date.format(new Date(latest.occurredAt))}
                </time>
              </td>
              <td role="cell" className={styles.stage}>
                <StatusChip stage={latest.to} />
              </td>
              <td role="cell" className={styles.next}>
                <span aria-hidden="true" className={styles.cardLabel}>
                  Next action
                </span>
                <NextAction row={row} demoClock={demoClock} />
              </td>
            </m.tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function Tracker({
  snapshot,
  onReset,
  onOpenDetails,
}: {
  snapshot: Snapshot;
  onReset: () => void;
  onOpenDetails?: OpenDetails;
}) {
  const [filters, setFilters] = useState(defaultFilters);
  const searchInput = useRef<HTMLInputElement>(null);
  const didRender = useRef(false);
  useEffect(() => {
    didRender.current = true;
  }, []);
  const { counts, rows, total } = trackerView(snapshot, filters);
  const hasFilters =
    filters.query !== "" || filters.stage !== "ALL" || filters.actionOnly;
  const summaries = [
    { label: "Total applied", count: counts.applied, icon: "documents" },
    { label: "Active", count: counts.active, icon: "activity" },
    { label: "Action needed", count: counts.actionNeeded, icon: "clock" },
  ] as const;

  function clearFilters() {
    setFilters((current) => ({ ...defaultFilters, sort: current.sort }));
    searchInput.current?.focus();
  }

  return (
    <>
      <div className={styles.intro}>
        <h2>Job tracker</h2>
        <p>See where your applications stand and what needs your attention.</p>
      </div>

      <dl className={styles.summary} aria-label="Application summary">
        {summaries.map(({ label, count, icon }) => (
          <div key={label} className={styles.summaryItem}>
            <dt>
              <span className={styles.summaryIcon}>
                <Icon name={icon} size={19} />
              </span>
              {label}
            </dt>
            <dd>{count}</dd>
          </div>
        ))}
      </dl>

      <section
        className={styles.workspace}
        aria-labelledby="applications-heading"
      >
        <div className={styles.workspaceHeading}>
          <h3 id="applications-heading" tabIndex={-1}>
            Applications
          </h3>
          <p aria-live="polite" aria-atomic="true">
            <span key={rows.length} className={styles.resultCount}>
              {rows.length} of {total} tracked
            </span>
          </p>
        </div>

        <div
          className={styles.toolbar}
          role="group"
          aria-label="Application filters and sorting"
        >
          <label className={styles.search}>
            <Icon name="search" />
            <span className="visuallyHidden">Search by company or role</span>
            <input
              ref={searchInput}
              type="search"
              placeholder="Company or role"
              value={filters.query}
              onChange={(event) =>
                setFilters({ ...filters, query: event.currentTarget.value })
              }
            />
          </label>

          <SelectControl
            label="Recruitment stage"
            className={styles.stageFilter}
            icon="filter"
            value={filters.stage}
            options={stageFilters}
            onChange={(stage) =>
              setFilters((current) => ({ ...current, stage }))
            }
          />

          <button
            type="button"
            className={styles.control}
            aria-pressed={filters.actionOnly}
            onClick={() =>
              setFilters({ ...filters, actionOnly: !filters.actionOnly })
            }
          >
            <Icon name="clock" />
            Action needed
          </button>

          <SelectControl
            label="Sort by last updated"
            icon="sort"
            className={styles.sort}
            value={filters.sort}
            options={sortOptions}
            onChange={(sort) => setFilters((current) => ({ ...current, sort }))}
          />

          {hasFilters && (
            <button
              type="button"
              className={styles.clear}
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>

        {rows.length > 0 ? (
          <TrackerTable
            onOpenDetails={onOpenDetails}
            rows={rows}
            animateNew={didRender.current}
            sort={filters.sort}
            demoClock={snapshot.demoClock}
          />
        ) : (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>
              <Icon name={total ? "search" : "documents"} size={24} />
            </span>
            <h4>
              {total ? "No matching applications" : "No tracked applications"}
            </h4>
            <p>
              {total
                ? "Try a different search or clear your filters."
                : "Reset the demo to restore the fictional applications."}
            </p>
            <button
              type="button"
              className={styles.control}
              onClick={
                total
                  ? clearFilters
                  : () => {
                      clearFilters();
                      onReset();
                    }
              }
            >
              {total ? "Clear all filters" : "Reset demo"}
            </button>
          </div>
        )}
      </section>
    </>
  );
}
