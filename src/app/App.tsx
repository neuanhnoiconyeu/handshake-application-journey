import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import * as m from "motion/react-m";
import { fade, useReducedMotion } from "../ui/motion";
import { resolveApplication, selectUnread } from "../domain/selectors";
import { ApplicationDrawer } from "../detail/ApplicationDrawer";
import { NotificationCenter } from "../notifications/NotificationCenter";
import { Tracker } from "../tracker/Tracker";
import { Icon } from "../ui/Icon";
import { DemoControls } from "./DemoControls";
import { readRoute } from "./routes";
import type { Screen } from "./routes";
import { useJourney } from "./store";
import styles from "./App.module.css";

type DetailRequest = {
  id: string;
  trigger: HTMLButtonElement | null;
  sequence: number;
};

function AppHeader({
  screen,
  unread,
  onNavigate,
}: {
  screen: Screen;
  unread: number;
  onNavigate: (screen: Screen, event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const badgeCount = unread > 99 ? "99+" : unread;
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
              className={styles.navLink}
              href="#applications-heading"
              aria-current={screen === "tracker" ? "page" : undefined}
              onClick={(event) => onNavigate("tracker", event)}
            >
              <Icon name="tracker" />
              Tracker
            </a>
            <a
              className={styles.navLink}
              href="#notifications"
              aria-current={screen === "notifications" ? "page" : undefined}
              aria-label={
                unread === 0
                  ? "Notifications"
                  : `Notifications, ${badgeCount} unread`
              }
              onClick={(event) => onNavigate("notifications", event)}
            >
              Notifications{" "}
              <span className={styles.navIcon}>
                <Icon name="bell" />
                <span
                  aria-hidden="true"
                  className={styles.badge}
                  data-visible={unread > 0}
                >
                  {unread > 0 ? badgeCount : ""}
                </span>
              </span>
            </a>
          </nav>
        </div>
      </header>
      <div className={styles.disclosure}>
        <div className={styles.disclosureInner}>
          <p>
            <Icon name="info" size={16} />
            Prototype with made-up data
          </p>
          <a
            href="#demo-heading"
            onClick={(event) => {
              if (
                event.ctrlKey ||
                event.metaKey ||
                event.altKey ||
                event.shiftKey
              )
                return;
              event.preventDefault();
              const target = document.getElementById("demo-heading");
              target?.scrollIntoView({ block: "start" });
              target?.focus({ preventScroll: true });
            }}
          >
            Prototype controls
          </a>
        </div>
      </div>
    </>
  );
}

export function App() {
  const { snapshot, storageStatus, dispatch } = useJourney();
  const reduced = useReducedMotion();
  const [screen, setScreen] = useState(
    () => readRoute(window.location.hash).screen,
  );
  const [detail, setDetail] = useState<DetailRequest>();
  const [navigationError, setNavigationError] = useState<string>();
  const scroll = useRef<Record<Screen, number>>({
    tracker: 0,
    notifications: 0,
  });
  const routeScreen = useRef(screen);
  const pendingView = useRef<{ screen: Screen; focus: boolean }>(null);
  const lastHash = useRef<string | undefined>(undefined);

  useLayoutEffect(() => {
    const next = pendingView.current;
    if (next?.screen !== screen) return;
    pendingView.current = null;
    window.scrollTo(0, scroll.current[screen]);
    if (next.focus) {
      document
        .getElementById(
          screen === "tracker"
            ? "applications-heading"
            : "notifications-heading",
        )
        ?.focus({ preventScroll: true });
    }
  }, [screen]);

  function changeScreen(next: Screen, focus: boolean) {
    const current = routeScreen.current;
    if (next !== current) {
      scroll.current[current] = window.scrollY;
      pendingView.current = { screen: next, focus };
      routeScreen.current = next;
      setScreen(next);
    }
  }

  useEffect(() => {
    function syncRoute() {
      const hash = window.location.hash;
      if (hash === lastHash.current) return;
      lastHash.current = hash;
      if (hash === "#main-content" || hash === "#demo-heading") return;
      const route = readRoute(hash);
      changeScreen(route.screen, route.applicationId === undefined);
      if (route.applicationId === undefined) {
        setNavigationError(undefined);
        setDetail(undefined);
        return;
      }
      const application = resolveApplication(snapshot, route.applicationId);
      if (!application) {
        setDetail(undefined);
        setNavigationError(
          "This application link is unavailable. Choose an application from the tracker.",
        );
        return;
      }
      setNavigationError(undefined);
      setDetail((prior) => ({
        id: application.id,
        trigger: null,
        sequence: (prior?.sequence ?? 0) + 1,
      }));
    }
    syncRoute();
    window.addEventListener("hashchange", syncRoute);
    window.addEventListener("popstate", syncRoute);
    return () => {
      window.removeEventListener("hashchange", syncRoute);
      window.removeEventListener("popstate", syncRoute);
    };
  }, [snapshot]);

  function writeScreen(next: Screen) {
    const hash = next === "tracker" ? "#tracker" : "#notifications";
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    lastHash.current = hash;
  }

  function navigate(next: Screen, event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    if (next === screen && next === "tracker") return;
    event.preventDefault();
    if (next === screen) return;
    writeScreen(next);
    setNavigationError(undefined);
    setDetail(undefined);
    changeScreen(next, true);
  }

  function openDetails(
    applicationId: string,
    trigger: HTMLButtonElement | null,
  ) {
    const application = resolveApplication(snapshot, applicationId);
    if (!application) {
      setNavigationError(
        "This application link is unavailable. Choose another application or return to the tracker.",
      );
      return false;
    }

    if (screen !== "tracker") {
      writeScreen("tracker");
      changeScreen("tracker", false);
    }
    setNavigationError(undefined);
    setDetail((prior) => ({
      id: application.id,
      trigger,
      sequence: (prior?.sequence ?? 0) + 1,
    }));
    return true;
  }

  function openNotice(id: string) {
    const notice = snapshot.notifications.find((item) => item.id === id);
    if (!notice) {
      setNavigationError(
        "This notification is unavailable. Try another update or return to the tracker.",
      );
      return;
    }
    if (openDetails(notice.applicationId, null))
      dispatch({ type: "readNotice", notificationId: id });
  }

  function reset() {
    setNavigationError(undefined);
    dispatch({ type: "reset" });
  }

  return (
    <>
      <a
        className={styles.skip}
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        {screen === "tracker" ? "Skip to tracker" : "Skip to notifications"}
      </a>
      <AppHeader
        screen={screen}
        unread={selectUnread(snapshot).length}
        onNavigate={navigate}
      />
      <main
        id="main-content"
        tabIndex={-1}
        className={styles.main}
        data-screen={screen}
      >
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
        <m.div
          hidden={screen !== "tracker"}
          initial={false}
          animate={{ opacity: screen === "tracker" ? 1 : 0.93 }}
          transition={reduced || detail ? { duration: 0 } : fade}
        >
          {screen === "tracker" && navigationError && (
            <p role="alert" className={styles.storageNotice}>
              {navigationError}
            </p>
          )}
          <Tracker
            snapshot={snapshot}
            onReset={reset}
            onOpenDetails={openDetails}
          />
        </m.div>
        <m.div
          hidden={screen !== "notifications"}
          initial={false}
          animate={{ opacity: screen === "notifications" ? 1 : 0.93 }}
          transition={reduced ? { duration: 0 } : fade}
        >
          <NotificationCenter
            snapshot={snapshot}
            active={screen === "notifications"}
            onOpenNotice={openNotice}
            onMarkAll={() => dispatch({ type: "readAllNotices" })}
            onOpenReminder={(id) => openDetails(id, null)}
            error={screen === "notifications" ? navigationError : undefined}
          />
        </m.div>
        <DemoControls onReset={reset} />
      </main>
      {screen === "tracker" && detail && (
        <ApplicationDrawer
          request={detail}
          onDismiss={() => {
            if (readRoute(window.location.hash).applicationId !== undefined) {
              window.history.replaceState(null, "", "#tracker");
              lastHash.current = "#tracker";
            }
          }}
        />
      )}
    </>
  );
}
