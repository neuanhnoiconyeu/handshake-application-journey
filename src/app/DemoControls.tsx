import { useState } from "react";
import { assessmentScenario } from "../data/scenarios";
import { Icon } from "../ui/Icon";
import { useJourney } from "./store";
import styles from "./App.module.css";

const clockLabel = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function DemoControls({ onReset }: { onReset: () => void }) {
  const { snapshot, error, dispatch } = useJourney();
  const [feedback, setFeedback] = useState<
    "simulate" | "repeat" | "advance" | "reset"
  >();
  const processed = snapshot.processedScenarioKeys.includes(
    assessmentScenario.key,
  );
  const message = {
    simulate: processed ? "Simulated assessment update added." : error,
    repeat: "This assessment update has already been applied.",
    advance: `Demo date is now ${clockLabel.format(new Date(snapshot.demoClock))} UTC.`,
    reset: "Demo reset to the original fixtures.",
  };

  return (
    <section className={styles.demo} aria-labelledby="demo-heading">
      <div>
        <h3 id="demo-heading" tabIndex={-1}>
          <Icon name="activity" size={17} /> Prototype controls
        </h3>
        <p>
          Demo date ·{" "}
          <time dateTime={snapshot.demoClock}>
            {clockLabel.format(new Date(snapshot.demoClock))} UTC
          </time>
        </p>
      </div>
      <div className={styles.demoButtons}>
        <button
          type="button"
          onClick={() => {
            setFeedback(processed ? "repeat" : "simulate");
            if (!processed) dispatch({ type: "simulateAssessment" });
          }}
        >
          Simulate assessment update
        </button>
        <button
          type="button"
          onClick={() => {
            setFeedback("advance");
            dispatch({ type: "advanceDemoDay" });
          }}
        >
          Advance demo one day
        </button>
        <button
          type="button"
          onClick={() => {
            setFeedback("reset");
            onReset();
          }}
        >
          Reset demo
        </button>
      </div>
      <p aria-live="polite" className={styles.demoFeedback}>
        {feedback && message[feedback]}
      </p>
    </section>
  );
}
