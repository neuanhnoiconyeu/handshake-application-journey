import { describe, expect, it, vi } from "vitest";
import { createSeed } from "../src/data/seed";
import {
  loadSnapshot,
  persistSnapshot,
  STORAGE_KEY,
} from "../src/data/storage";
import { journeyReducer } from "../src/domain/reducer";

function makeStorage() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      items.set(key, value);
    },
    removeItem: (key: string) => {
      items.delete(key);
    },
  };
}

describe("versioned snapshot storage", () => {
  it("round-trips the simulated update and only removes the prototype key on reset", () => {
    const storage = makeStorage();
    storage.setItem("unrelated", "keep");
    const initial = loadSnapshot(storage);
    expect(initial).toEqual({ snapshot: createSeed(), status: "ready" });

    const updated = journeyReducer(
      { snapshot: initial.snapshot, error: undefined, persistence: "save" },
      { type: "simulateAssessment" },
    );
    expect(persistSnapshot(storage, updated.snapshot, "save")).toBe(true);
    expect(loadSnapshot(storage)).toEqual({
      snapshot: JSON.parse(JSON.stringify(updated.snapshot)),
      status: "ready",
    });
    expect(persistSnapshot(storage, createSeed(), "reset")).toBe(true);
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
    expect(storage.getItem("unrelated")).toBe("keep");
  });

  it.each(["{", '{"schemaVersion":2}', '{"schemaVersion":1}'])(
    "recovers from an invalid snapshot without overwriting it (%s)",
    (value) => {
      const storage = makeStorage();
      storage.setItem(STORAGE_KEY, value);
      expect(loadSnapshot(storage)).toEqual({
        snapshot: createSeed(),
        status: "invalid",
      });
      expect(storage.getItem(STORAGE_KEY)).toBe(value);
    },
  );

  it("rejects broken references and duplicate IDs", () => {
    const storage = makeStorage();
    const snapshot = createSeed();
    const first = snapshot.applications[0];
    if (!first) throw new Error("Missing seed");
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...snapshot,
        applications: [{ ...first, employerId: "missing" }],
      }),
    );
    expect(loadSnapshot(storage).status).toBe("invalid");
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...snapshot,
        applications: [...snapshot.applications, first],
      }),
    );
    expect(loadSnapshot(storage).status).toBe("invalid");
  });

  it("rejects an unsupported version even when the rest of the snapshot is valid", () => {
    const storage = makeStorage();
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...createSeed(), schemaVersion: 2 }),
    );
    expect(loadSnapshot(storage)).toEqual({
      snapshot: createSeed(),
      status: "invalid",
    });
  });

  it("rejects a persisted notice whose application is missing", () => {
    const storage = makeStorage();
    const { snapshot } = journeyReducer(
      { snapshot: createSeed(), error: undefined, persistence: "save" },
      { type: "simulateAssessment" },
    );
    snapshot.applications = snapshot.applications.filter(
      ({ id }) => id !== "A1",
    );
    storage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    expect(loadSnapshot(storage)).toEqual({
      snapshot: createSeed(),
      status: "invalid",
    });
  });

  it.each(["", "duplicate", "wrong-owner"])(
    "rejects a corrupt stage event (%s) in an otherwise valid history",
    (problem) => {
      const storage = makeStorage();
      const snapshot = createSeed();
      const first = snapshot.applications[0];
      const second = snapshot.applications[1];
      const event = first?.events[0];
      const otherEvent = second?.events[0];
      if (!event || !otherEvent || !second)
        throw new Error("Missing fixture events");
      if (problem === "wrong-owner") event.applicationId = second.id;
      else event.id = problem === "duplicate" ? otherEvent.id : "";
      storage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      expect(loadSnapshot(storage)).toEqual({
        snapshot: createSeed(),
        status: "invalid",
      });
    },
  );

  it("recovers when storage reads, writes, or removal fail", () => {
    const deny = vi.fn(() => {
      throw new Error("Storage denied");
    });
    const storage = { getItem: deny, setItem: deny, removeItem: deny };
    expect(loadSnapshot(storage)).toEqual({
      snapshot: createSeed(),
      status: "unavailable",
    });
    expect(persistSnapshot(storage, createSeed(), "save")).toBe(false);
    expect(persistSnapshot(storage, createSeed(), "reset")).toBe(false);
  });
});
