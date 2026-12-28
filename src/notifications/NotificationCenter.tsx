import { useEffect, useRef, useState } from "react";
import { LayoutGroup, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { settle } from "../ui/motion";
import { DateLabel, sourceLabels } from "../detail/DrawerContent";
import {
  selectDueReminders,
  selectNotifications,
  selectUnread,
} from "../domain/selectors";
import type { NoticeFilter } from "../domain/selectors";
import type { Snapshot } from "../domain/types";
import { Icon } from "../ui/Icon";
import styles from "./NotificationCenter.module.css";

type NoticeItem = ReturnType<typeof selectNotifications>[number];

function NotificationItem({
  item,
  arriving,
  onOpen,
}: {
  item: NoticeItem;
  arriving: boolean;
  onOpen: (id: string) => void;
}) {
  const { notice, employer, application, event, action } = item;
  const unread = notice.readAt === undefined;
  const reduced = useReducedMotion();
  return (
    <m.li
      className={styles.item}
      data-unread={unread}
      layout={reduced ? false : "position"}
      initial={arriving && !reduced ? { opacity: 0, y: 7 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : settle("standard")}
    >
      <button
        className={styles.itemButton}
        type="button"
        onClick={() => onOpen(notice.id)}
        aria-haspopup="dialog"
      >
        <span className={styles.avatar} aria-hidden="true">
          {employer?.initials ?? <Icon name="jobs" />}
        </span>
        <span className={styles.itemBody}>
          <span className={styles.itemTop}>
            <span className={styles.employer}>
              {employer?.displayName ?? "Application unavailable"}
            </span>
            <span className={styles.date}>
              <DateLabel value={notice.createdAt} />
            </span>
          </span>
          <strong className={styles.itemTitle}>{notice.title}</strong>
          {application && (
            <span className={styles.role}>{application.role}</span>
          )}
          <span className={styles.detail}>
            {action?.title ?? notice.detail}
          </span>
          {action?.state === "open" && action.dueAt && (
            <span className={styles.deadline}>
              <Icon name="clock" size={15} /> Due{" "}
              <DateLabel value={action.dueAt} deadline />
            </span>
          )}
          {action?.state === "completed" && (
            <span className={styles.completed}>Action completed</span>
          )}
          <span className={styles.itemFoot}>
            <span>
              {event ? sourceLabels[event.source] : "Source unavailable"}
            </span>
            <span className={styles.readState}>
              <span aria-hidden="true" className={styles.unreadDot} />
              {unread ? "Unread" : "Read"}
            </span>
          </span>
        </span>
        <span className={styles.openAffordance}>
          <span className={styles.openLabel}>View application</span>
          <Icon name="arrowRight" size={17} />
        </span>
      </button>
    </m.li>
  );
}

const reminderDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function NotificationCenter({
  snapshot,
  active,
  onOpenNotice,
  onOpenReminder,
  onMarkAll,
  error,
}: {
  snapshot: Snapshot;
  active: boolean;
  onOpenNotice: (noticeId: string) => void;
  onOpenReminder: (applicationId: string) => void;
  onMarkAll: () => void;
  error: string | undefined;
}) {
  const reduced = useReducedMotion();
  const [filter, setFilter] = useState<NoticeFilter>("all");
  const allFilter = useRef<HTMLButtonElement>(null);
  const seen = useRef(new Set(snapshot.notifications.map(({ id }) => id)));
  const noticeItems = selectNotifications(snapshot, filter);
  const due = filter === "all" ? selectDueReminders(snapshot) : [];
  const unread = selectUnread(snapshot).length;

  useEffect(() => {
    if (active)
      seen.current = new Set(snapshot.notifications.map(({ id }) => id));
  }, [active, snapshot.notifications]);

  const empty = noticeItems.length === 0 && due.length === 0;
  const filters = [
    { id: "all", label: "All" },
    { id: "application", label: "Applications" },
    { id: "unread", label: "Unread" },
  ] as const;

  return (
    <section className={styles.center} aria-labelledby="notifications-heading">
      <div className={styles.heading}>
        <div>
          <h2 id="notifications-heading" tabIndex={-1}>
            Notifications
          </h2>
          <p aria-live="polite" aria-atomic="true">
            {unread
              ? `${unread} unread ${unread === 1 ? "update" : "updates"}`
              : "No unread updates"}
          </p>
        </div>
        <button
          type="button"
          className={styles.secondary}
          aria-disabled={unread === 0}
          onClick={() => {
            if (unread) onMarkAll();
          }}
        >
          <Icon name="check" size={16} /> Mark all as read
        </button>
      </div>

      <div className={styles.inbox}>
        <div
          role="group"
          aria-label="Filter notifications"
          className={styles.filters}
        >
          <LayoutGroup id="inbox-category">
            {filters.map(({ id, label }) => (
              <button
                type="button"
                key={id}
                ref={id === "all" ? allFilter : undefined}
                className={styles.filter}
                aria-pressed={id === filter}
                onClick={() => setFilter(id)}
              >
                {id === filter && (
                  <m.span
                    aria-hidden="true"
                    data-filter-indicator=""
                    className={styles.indicator}
                    {...(reduced ? {} : { layoutId: "selection" })}
                    initial={false}
                    transition={reduced ? { duration: 0 } : settle("fast")}
                  />
                )}
                {label}
              </button>
            ))}
          </LayoutGroup>
        </div>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {due.length > 0 && (
          <section
            aria-labelledby="local-reminders-heading"
            className={styles.reminderGroup}
          >
            <h3 id="local-reminders-heading">Follow-up reminders</h3>
            <ul role="list" className={styles.list}>
              {due.map(({ application, employer, reminder, overdue }) => (
                <li className={styles.reminderItem} key={reminder.id}>
                  <span className={styles.avatar}>
                    <Icon name="clock" size={19} />
                  </span>
                  <div>
                    <strong>
                      Follow up with {employer?.displayName ?? application.role}
                    </strong>
                    <p>
                      {application.role} · {overdue ? "Overdue" : "Due"}{" "}
                      <time dateTime={reminder.dueAt}>
                        {reminderDate.format(new Date(reminder.dueAt))}
                      </time>{" "}
                      UTC
                    </p>
                  </div>
                  <button
                    type="button"
                    className={styles.secondary}
                    aria-haspopup="dialog"
                    onClick={() => onOpenReminder(application.id)}
                  >
                    View application
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {noticeItems.length > 0 && (
          <section
            className={styles.noticeGroup}
            aria-labelledby="notice-list-heading"
          >
            <h3 id="notice-list-heading">Application updates</h3>
            <ul className={styles.list} role="list">
              {noticeItems.map((item) => (
                <NotificationItem
                  key={item.notice.id}
                  item={item}
                  arriving={active && !seen.current.has(item.notice.id)}
                  onOpen={onOpenNotice}
                />
              ))}
            </ul>
          </section>
        )}
        {empty && (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>
              <Icon name={filter === "unread" ? "check" : "bell"} size={24} />
            </span>
            <h3>
              {filter === "unread"
                ? "No unread notifications"
                : filter === "application"
                  ? "No application updates"
                  : "You’re caught up"}
            </h3>
            <p>
              {filter === "unread"
                ? "Read updates are still in All."
                : "New updates about your applications will appear here."}
            </p>
            {filter !== "all" && (
              <button
                type="button"
                className={styles.secondary}
                onClick={() => {
                  setFilter("all");
                  allFilter.current?.focus();
                }}
              >
                View all notifications
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
