import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import type { Dispatch, ReactNode } from "react";
import {
  getBrowserStorage,
  loadSnapshot,
  persistSnapshot,
} from "../data/storage";
import type { SnapshotStorage, StorageStatus } from "../data/storage";
import { journeyReducer } from "../domain/reducer";
import type { JourneyCommand, JourneyState } from "../domain/reducer";

type JourneyContextValue = JourneyState & {
  dispatch: Dispatch<JourneyCommand>;
  storageStatus: StorageStatus;
};

const JourneyContext = createContext<JourneyContextValue | undefined>(
  undefined,
);

export function JourneyProvider({
  children,
  storage = getBrowserStorage(),
}: {
  children: ReactNode;
  storage?: SnapshotStorage;
}) {
  const [loaded] = useState(() => loadSnapshot(storage));
  const [storageStatus, setStorageStatus] = useState(loaded.status);
  const [state, dispatch] = useReducer(journeyReducer, {
    snapshot: loaded.snapshot,
    error: undefined,
    persistence: "save",
  });
  const lastHandledSnapshot = useRef(loaded.snapshot);
  const { snapshot, persistence } = state;

  useEffect(() => {
    if (lastHandledSnapshot.current === snapshot) return;

    lastHandledSnapshot.current = snapshot;
    const saved = persistSnapshot(storage, snapshot, persistence);
    setStorageStatus(saved ? "ready" : "unavailable");
  }, [snapshot, persistence, storage]);

  return (
    <JourneyContext.Provider value={{ ...state, dispatch, storageStatus }}>
      {children}
    </JourneyContext.Provider>
  );
}

export function useJourney(): JourneyContextValue {
  const context = useContext(JourneyContext);
  if (!context) throw new Error("useJourney requires a JourneyProvider.");
  return context;
}
