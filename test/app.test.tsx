// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../src/app/App";
import { JourneyProvider, useJourney } from "../src/app/store";
import { STORAGE_KEY } from "../src/data/storage";
import { selectUnread } from "../src/domain/selectors";

afterEach(cleanup);

function TestControls() {
  const { dispatch, snapshot } = useJourney();
  return (
    <>
      <button onClick={() => dispatch({ type: "simulateAssessment" })}>
        Simulate
      </button>
      <button onClick={() => dispatch({ type: "reset" })}>Reset</button>
      <output aria-label="Unread updates">
        {selectUnread(snapshot).length}
      </output>
    </>
  );
}

it("mounts the foundation, persists reducer commits and resets the storage key", () => {
  const storage = {
    getItem: vi.fn(() => null),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  };
  render(
    <JourneyProvider storage={storage}>
      <App />
      <TestControls />
    </JourneyProvider>,
  );
  expect(
    screen.getByRole("heading", { name: "Application Journey" }),
  ).toBeTruthy();
  expect(screen.getByText("Prototype with made-up data")).toBeTruthy();
  expect(storage.setItem).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "Simulate" }));
  expect(
    screen.getByRole("status", { name: "Unread updates" }).textContent,
  ).toBe("1");
  expect(storage.setItem).toHaveBeenCalledWith(
    STORAGE_KEY,
    expect.stringContaining("northstar-oa"),
  );

  fireEvent.click(screen.getByRole("button", { name: /^Reset$/ }));
  expect(
    screen.getByRole("status", { name: "Unread updates" }).textContent,
  ).toBe("0");
  expect(storage.removeItem).toHaveBeenCalledWith(STORAGE_KEY);
});

it("shows the in-memory fallback when local storage cannot be read", () => {
  render(
    <JourneyProvider
      storage={{
        getItem: () => {
          throw new Error("Unavailable");
        },
        setItem: vi.fn(),
        removeItem: vi.fn(),
      }}
    >
      <App />
    </JourneyProvider>,
  );
  expect(screen.getByRole("status").textContent).toMatch(
    /Storage is unavailable/,
  );
});
