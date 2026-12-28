import { latestEvent, selectActionNeeded } from "../domain/selectors";
import { isTerminal } from "../domain/transitions";
import type { ApplicationAction, Snapshot, Stage } from "../domain/types";

export const stageLabels = {
  SAVED: "Saved",
  APPLIED: "Applied",
  REVIEW: "Under Review",
  ASSESSMENT: "Assessment",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  HIRED: "Hired",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
  OFFER_DECLINED: "Offer Declined",
} satisfies Record<Stage, string>;

export const stageFilters = [
  { value: "ALL", label: "All stages" },
  { value: "SAVED", label: stageLabels.SAVED },
  { value: "APPLIED", label: stageLabels.APPLIED },
  { value: "REVIEW", label: stageLabels.REVIEW },
  { value: "ASSESSMENT", label: stageLabels.ASSESSMENT },
  { value: "INTERVIEW", label: stageLabels.INTERVIEW },
  { value: "OFFER", label: "Offers" },
  { value: "CLOSED", label: "Closed" },
] as const;

export type StageFilter = (typeof stageFilters)[number]["value"];
export type DateSort = "newest" | "oldest";

export type TrackerFilters = {
  query: string;
  stage: StageFilter;
  actionOnly: boolean;
  sort: DateSort;
};

export const defaultFilters: TrackerFilters = {
  query: "",
  stage: "ALL",
  actionOnly: false,
  sort: "newest",
};

function dueOrder(action: ApplicationAction) {
  return action.dueAt ? Date.parse(action.dueAt) : Infinity;
}

export function trackerView(snapshot: Snapshot, filters: TrackerFilters) {
  const employers = new Map(
    snapshot.employers.map((employer) => [employer.id, employer]),
  );
  const needingAction = new Set(
    selectActionNeeded(snapshot).map(({ id }) => id),
  );
  const rows = snapshot.applications.map((application) => {
    const latest = latestEvent(application);
    const nextAction = application.actions
      .filter(({ state }) => state === "open")
      .sort((first, second) => dueOrder(first) - dueOrder(second))[0];
    return {
      application,
      employer: employers.get(application.employerId),
      latest,
      closed: isTerminal(latest.to),
      nextAction,
    };
  });

  const query = filters.query.trim().toLowerCase();
  const filtered = rows.filter(({ application, employer, closed, latest }) => {
    const stageMatches =
      filters.stage === "ALL" ||
      (filters.stage === "CLOSED" ? closed : latest.to === filters.stage);
    const searchMatches =
      !query ||
      application.role.toLowerCase().includes(query) ||
      Boolean(employer?.displayName.toLowerCase().includes(query));
    return (
      stageMatches &&
      searchMatches &&
      (!filters.actionOnly || needingAction.has(application.id))
    );
  });
  const direction = filters.sort === "newest" ? -1 : 1;
  filtered.sort(
    (first, second) =>
      direction *
      (Date.parse(first.latest.occurredAt) -
        Date.parse(second.latest.occurredAt)),
  );

  return {
    counts: {
      applied: rows.filter(({ latest }) => latest.to !== "SAVED").length,
      active: rows.filter(
        ({ latest, closed }) => latest.to !== "SAVED" && !closed,
      ).length,
      actionNeeded: needingAction.size,
    },
    rows: filtered,
    total: rows.length,
  };
}

export type TrackerRow = ReturnType<typeof trackerView>["rows"][number];
