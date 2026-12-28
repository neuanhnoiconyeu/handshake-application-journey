import type { Stage, StageEvent } from "./types";

const allowedNext: Record<Stage, readonly Stage[]> = {
  SAVED: ["APPLIED"],
  APPLIED: [
    "REVIEW",
    "ASSESSMENT",
    "INTERVIEW",
    "OFFER",
    "REJECTED",
    "WITHDRAWN",
  ],
  REVIEW: ["ASSESSMENT", "INTERVIEW", "OFFER", "REJECTED", "WITHDRAWN"],
  ASSESSMENT: ["ASSESSMENT", "INTERVIEW", "OFFER", "REJECTED", "WITHDRAWN"],
  INTERVIEW: ["INTERVIEW", "ASSESSMENT", "OFFER", "REJECTED", "WITHDRAWN"],
  OFFER: ["HIRED", "OFFER_DECLINED", "WITHDRAWN", "REJECTED"],
  HIRED: [],
  REJECTED: [],
  OFFER_DECLINED: [],
  WITHDRAWN: [],
};

export function isTerminal(stage: Stage): boolean {
  return allowedNext[stage].length === 0;
}

export function transitionProblem(
  history: readonly StageEvent[],
  event: StageEvent,
): string | undefined {
  const prior = history.at(-1);

  if (history.some(({ id }) => id === event.id))
    return "The event already exists.";
  if (
    (event.to !== "INTERVIEW" && event.round !== undefined) ||
    (event.round !== undefined &&
      (!Number.isInteger(event.round) || event.round < 1))
  ) {
    return "An interview round must be a positive integer.";
  }

  if (!prior) {
    if (
      event.from ||
      event.source !== "system" ||
      !["SAVED", "APPLIED"].includes(event.to)
    ) {
      return "History must begin with a saved or applied system event.";
    }
    return;
  }

  if (
    event.from !== prior.to ||
    Date.parse(event.occurredAt) < Date.parse(prior.occurredAt)
  ) {
    return "The update conflicts with the current application history.";
  }
  if (isTerminal(prior.to)) return "The application is closed.";

  const confirmsReport =
    event.to === prior.to &&
    prior.source === "self_reported" &&
    event.source === "simulated_employer" &&
    (event.round ?? 1) === (prior.round ?? 1);
  if (confirmsReport) return;

  if (!allowedNext[prior.to].includes(event.to)) {
    return "That stage change is not supported.";
  }
  if (event.to === "INTERVIEW") {
    const lastInterview = [...history]
      .reverse()
      .find(({ to }) => to === "INTERVIEW");
    if (lastInterview && (event.round ?? 1) <= (lastInterview.round ?? 1)) {
      return "The interview round must advance.";
    }
  }
}
