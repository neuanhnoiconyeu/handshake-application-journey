import { useJourney } from "./store";
import styles from "./App.module.css";

export function App() {
  const { storageStatus } = useJourney();

  return (
    <main className={styles.foundation}>
      <h1>Application Journey</h1>
      <p>Prototype with made-up data</p>
      {storageStatus === "unavailable" && (
        <p role="status">
          Storage is unavailable. Changes are kept in this tab until reload.
        </p>
      )}
      {storageStatus === "invalid" && (
        <p role="status">
          The saved demo could not be loaded. The starting data is shown.
        </p>
      )}
    </main>
  );
}
