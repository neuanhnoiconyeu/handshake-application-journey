import { useState } from "react";
import { ApplicationDrawer } from "../detail/ApplicationDrawer";
import { Tracker } from "../tracker/Tracker";
import { Icon } from "../ui/Icon";
import { useJourney } from "./store";
import styles from "./App.module.css";

function AppHeader() {
  return (
    <>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brand}>
            <span className={styles.brandMark}>
              <Icon name="journey" size={23} />
            </span>
            <h1>Application Journey</h1>
          </div>
          <nav aria-label="Primary" className={styles.navigation}>
            <button
              type="button"
              disabled
              className={styles.navUnavailable}
              title="Job search is outside this prototype"
            >
              <Icon name="jobs" />
              Jobs
              <span className="visuallyHidden">
                , unavailable in this prototype
              </span>
            </button>
            <a
              className={styles.navActive}
              href="#applications-heading"
              aria-current="page"
            >
              <Icon name="tracker" />
              Tracker
            </a>
            <button
              type="button"
              disabled
              className={styles.navUnavailable}
              title="Notifications are planned for a later phase"
            >
              <Icon name="bell" />
              Notifications
              <span className="visuallyHidden">
                , unavailable in this phase
              </span>
            </button>
          </nav>
        </div>
      </header>
      <div className={styles.disclosure}>
        <p>
          <Icon name="info" size={16} />
          Prototype with made-up data
        </p>
      </div>
    </>
  );
}

export function App() {
  const { snapshot, storageStatus, dispatch } = useJourney();
  const [detail, setDetail] = useState<{
    id: string;
    trigger: HTMLButtonElement;
    sequence: number;
  }>();

  return (
    <>
      <a className={styles.skip} href="#tracker">
        Skip to tracker
      </a>
      <AppHeader />
      <main id="tracker" tabIndex={-1} className={styles.main}>
        {storageStatus === "unavailable" && (
          <p role="status" className={styles.storageNotice}>
            Storage is unavailable. Changes are kept in this tab until reload.
          </p>
        )}
        {storageStatus === "invalid" && (
          <p role="status" className={styles.storageNotice}>
            The saved demo could not be loaded. The starting data is shown.
          </p>
        )}
        <Tracker
          snapshot={snapshot}
          onReset={() => dispatch({ type: "reset" })}
          onOpenDetails={(id, trigger) =>
            setDetail((prior) => ({
              id,
              trigger,
              sequence: (prior?.sequence ?? 0) + 1,
            }))
          }
        />
      </main>
      {detail && <ApplicationDrawer request={detail} />}
    </>
  );
}
