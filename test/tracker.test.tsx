// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { createSeed, DEMO_CLOCK } from "../src/data/seed";
import { journeyReducer } from "../src/domain/reducer";
import { Tracker } from "../src/tracker/Tracker";
import { defaultFilters, trackerView } from "../src/tracker/trackerView";

afterEach(cleanup);

function tracker() {
  render(<Tracker snapshot={createSeed()} onReset={vi.fn()} />);
  return screen.getByRole("table", { name: "Tracked applications" });
}

function companyNames() {
  return screen.getAllByRole("rowheader").map((header) => header.textContent);
}

it("renders employers, roles, locations, stages, next actions and deadlines", () => {
  const table = tracker();
  expect(within(table).getAllByRole("row")).toHaveLength(9);
  const row = within(table).getByRole("row", { name: /Juniper Forge/ });
  expect(within(row).getByText("Platform Intern")).toBeTruthy();
  expect(within(row).getAllByText("Remote")).toHaveLength(2);
  expect(within(row).getByText("Assessment")).toBeTruthy();
  expect(within(row).getByText("Complete online assessment")).toBeTruthy();
  expect(
    within(row)
      .getByText(/^Due Jan 7/)
      .getAttribute("datetime"),
  ).toBe("2027-01-07T17:00:00Z");
});

it("derives counts from the snapshot and retains totals when filtering", () => {
  tracker();
  expect(trackerView(createSeed(), defaultFilters).counts).toEqual({
    applied: 7,
    active: 5,
    actionNeeded: 3,
  });
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "Northstar" },
  });
  expect(screen.getByText("1 of 8 tracked")).toBeTruthy();
  expect(
    screen.getByText("Total applied").nextElementSibling?.textContent,
  ).toBe("7");

  const seed = createSeed();
  const simulated = journeyReducer(
    { snapshot: seed, error: undefined, persistence: "save" },
    { type: "simulateAssessment" },
  );
  expect(
    trackerView(simulated.snapshot, defaultFilters).counts.actionNeeded,
  ).toBe(4);
});

it.each(["  JUNIPER  ", "platform intern"])(
  "searches by company or role (%s)",
  (query) => {
    tracker();
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: query },
    });
    expect(companyNames()).toEqual([expect.stringContaining("Juniper Forge")]);
  },
);

it("combines stage and action-needed filters and clears them with focus restoration", () => {
  tracker();
  fireEvent.click(screen.getByRole("button", { name: "Action needed" }));
  expect(companyNames()).toHaveLength(3);
  fireEvent.click(screen.getByRole("combobox", { name: "Recruitment stage" }));
  fireEvent.click(screen.getByRole("option", { name: "Interview" }));
  expect(companyNames()).toEqual([expect.stringContaining("Lumen Grove")]);
  fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(companyNames()).toHaveLength(8);
  expect(document.activeElement).toBe(screen.getByRole("searchbox"));
});

it("sorts update dates in either direction and groups all closed outcomes", () => {
  tracker();
  const sort = screen.getByRole("combobox", { name: "Sort by last updated" });
  const sortHeader = screen.getByRole("columnheader", { name: "Last updated" });
  expect(sortHeader.getAttribute("aria-sort")).toBe("descending");
  const newest = companyNames()[0];
  fireEvent.click(sort);
  fireEvent.click(screen.getByRole("option", { name: "Oldest first" }));
  expect(sortHeader.getAttribute("aria-sort")).toBe("ascending");
  expect(companyNames()[0]).not.toBe(newest);
  fireEvent.click(screen.getByRole("combobox", { name: "Recruitment stage" }));
  fireEvent.click(screen.getByRole("option", { name: "Closed" }));
  expect(companyNames()).toEqual([
    expect.stringContaining("Meadow Signal"),
    expect.stringContaining("Ember Ridge"),
  ]);

  let state = {
    snapshot: createSeed(),
    error: undefined,
    persistence: "save",
  } as ReturnType<typeof journeyReducer>;
  state = journeyReducer(state, {
    type: "reportStage",
    applicationId: "A5",
    stage: "WITHDRAWN",
    occurredAt: DEMO_CLOCK,
  });
  state = journeyReducer(state, {
    type: "reportStage",
    applicationId: "A4",
    stage: "OFFER_DECLINED",
    occurredAt: DEMO_CLOCK,
  });
  expect(
    trackerView(state.snapshot, {
      ...defaultFilters,
      stage: "CLOSED",
    }).rows.map(({ latest }) => latest.to),
  ).toEqual(expect.arrayContaining(["WITHDRAWN", "OFFER_DECLINED"]));
});

it("shows a useful empty results state and recovers via its clear button", () => {
  tracker();
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "no matching result" },
  });
  expect(
    screen.getByRole("heading", { name: "No matching applications" }),
  ).toBeTruthy();
  expect(screen.queryByRole("table")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Clear all filters" }));
  expect(companyNames()).toHaveLength(8);
});

it("offers a reset when the snapshot has no applications", () => {
  const reset = vi.fn();
  render(
    <Tracker
      snapshot={{ ...createSeed(), applications: [] }}
      onReset={reset}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Reset demo" }));
  expect(reset).toHaveBeenCalledOnce();
});
